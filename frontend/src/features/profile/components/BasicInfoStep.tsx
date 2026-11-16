import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Calendar1, Camera, Loader2 } from "lucide-react";
import ProfileAvatar from "./ProfileAvatar";
import type { AccountType, BasicProfileForm } from "../types/profile.types";
import { toDateInputValue } from "../utils/profile.utils";
import { notInFuture } from "@/utils/validators";

type BasicInfoStepProps = {
    accountType: AccountType;
    defaultValues?: {
        bio?: string;
        birth_date?: string | null;
        photo?: string | null;
    };
    isSaving: boolean;
    onSubmit: (data: BasicProfileForm) => void;
    onCancel?: () => void;
    submitLabel?: string;
};

const BIO_MAX_LENGTH = 200;
const PHOTO_MAX_SIZE_MB = 5;
const PHOTO_MAX_SIZE_BYTES = PHOTO_MAX_SIZE_MB * 1024 * 1024;

export default function BasicInfoStep({
    accountType,
    defaultValues,
    isSaving,
    onSubmit,
    onCancel,
    submitLabel = "Continue",
}: BasicInfoStepProps) {
    const [bio, setBio] = useState(defaultValues?.bio ?? "");
    const [birthDate, setBirthDate] = useState(toDateInputValue(defaultValues?.birth_date));
    const [birthDateTouched, setBirthDateTouched] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoError, setPhotoError] = useState<string | null>(null);

    const birthDateIssue = notInFuture(birthDate, "Date of birth cannot be in the future");
    const birthDateError = birthDateTouched ? birthDateIssue : undefined;

    // New upload wins; otherwise fall back to the saved photo from the server.
    const localPreview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
    const previewUrl = localPreview ?? defaultValues?.photo ?? null;

    // Revoke the generated preview URL when the file changes or on unmount.
    useEffect(() => {
        if (!localPreview) return;
        return () => URL.revokeObjectURL(localPreview);
    }, [localPreview]);

    const handleProfileImage = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        // Reset so picking the same file again still triggers onChange.
        event.target.value = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setPhotoError("Please choose an image file.");
            return;
        }

        if (file.size > PHOTO_MAX_SIZE_BYTES) {
            setPhotoError(`Image must be ${PHOTO_MAX_SIZE_MB}MB or smaller.`);
            return;
        }

        setPhotoError(null);
        setPhoto(file); // keep the raw File; the parent uploads it (e.g. via FormData)
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setBirthDateTouched(true);
        if (birthDateIssue) return;

        const data: BasicProfileForm = {
            account_type: accountType,
            bio: bio.trim(),
            birth_date: birthDate,
            ...(photo && { profile_photo: photo })
        }
        onSubmit(data);
    };

    const todayLocal = () => new Date().toLocaleDateString("en-CA");

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <div className="flex items-center gap-4">
                    <ProfileAvatar photo={previewUrl} size="lg" />
                    <label className="btn btn-outline btn-sm cursor-pointer">
                        <Camera className="size-4" />
                        {previewUrl ? "Change photo" : "Add photo"}
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleProfileImage}
                        />
                    </label>
                </div>
                {photoError && (
                    <p role="alert" className="mt-2 text-sm text-error">
                        {photoError}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="bio" className="flex items-baseline justify-between gap-3 text-sm font-medium">
                    <span>Short bio</span>
                    <span className="text-xs font-normal tabular-nums text-base-content/45">
                        {bio.length}/{BIO_MAX_LENGTH}
                    </span>
                </label>
                <textarea
                    id="bio"
                    className="textarea textarea-bordered mt-2 min-h-28 w-full leading-6 focus:outline-none"
                    placeholder="Tell people a little about yourself"
                    maxLength={BIO_MAX_LENGTH}
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                />
            </div>

            <div>
                <label htmlFor="birth_date" className="flex items-baseline justify-between gap-3 text-sm font-medium">
                    <span>Date of birth</span>
                    <span className="text-xs font-normal text-base-content/45">Optional</span>
                </label>
                <div className="relative mt-2">
                    <input
                        id="birth_date"
                        type="date"
                        autoComplete="bday"
                        className={`input input-bordered h-12 w-full focus:outline-offset-2 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 ${birthDateError ? "input-error" : ""}`}
                        value={birthDate}
                        min="1900-01-01"
                        max={todayLocal()}
                        aria-invalid={Boolean(birthDateError)}
                        aria-describedby={birthDateError ? "birth_date-error" : undefined}
                        onChange={(event) => setBirthDate(event.target.value)}
                        onBlur={() => setBirthDateTouched(true)}
                    />
                    <div className="absolute inset-y-0 right-0 z-20 pr-3 flex items-center pointer-events-none">
                        <Calendar1 aria-hidden="true" className="size-5 text-base-content/60" />
                    </div>
                </div>
                {birthDateError && (
                    <p id="birth_date-error" className="mt-1 text-sm text-error" role="alert">
                        {birthDateError}
                    </p>
                )}
            </div>

            <div className="flex gap-3">
                {onCancel && (
                    <button type="button" className="btn btn-ghost btn-lg flex-1" onClick={onCancel} disabled={isSaving}>
                        Cancel
                    </button>
                )}
                <button type="submit" className="btn btn-secondary btn-lg flex-1" disabled={isSaving}>
                    {isSaving ? (
                        <>
                            <Loader2 className="size-5 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        submitLabel
                    )}
                </button>
            </div>
        </form>
    );
}