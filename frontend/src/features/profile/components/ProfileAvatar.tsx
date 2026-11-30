import { initialsFor } from "../utils/profile.utils";

type ProfileAvatarProps = {
    photo?: string | null;
    firstName?: string;
    lastName?: string;
    size?: "sm" | "md" | "lg" | "xl";
};

const SIZE_CLASSES: Record<NonNullable<ProfileAvatarProps["size"]>, string> = {
    sm: "size-10 text-sm",
    md: "size-14 text-lg",
    lg: "size-20 text-2xl",
    xl: "size-28 text-4xl",
};

export default function ProfileAvatar({ photo, firstName, lastName, size = "md" }: ProfileAvatarProps) {
    const sizeClass = SIZE_CLASSES[size];

    if (photo) {
        return (
            <img
                src={photo}
                alt={`${firstName ?? ""} ${lastName ?? ""}`.trim() || "Profile photo"}
                className={`${sizeClass} rounded-full object-cover ring-2 ring-base-300`}
            />
        );
    }

    return (
        <div
            className={`${sizeClass} flex items-center justify-center rounded-full bg-primary/10 font-semibold text-primary-text ring-2 ring-base-300`}
            aria-hidden="true"
        >
            {initialsFor(firstName, lastName)}
        </div>
    );
}