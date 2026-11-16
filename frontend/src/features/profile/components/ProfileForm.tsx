import BasicInfoStep from "./BasicInfoStep";
import type { AccountType, BasicProfileForm, Profile } from "../types/profile.types";

type ProfileFormProps = {
    accountType: AccountType;
    profile: Profile;
    isSaving: boolean;
    onSubmit: (data: BasicProfileForm) => void;
    onCancel: () => void;
};

export default function ProfileForm({ accountType, profile, isSaving, onSubmit, onCancel }: ProfileFormProps) {
    return (
        <div className="space-y-4">
            <BasicInfoStep
                accountType={accountType}
                defaultValues={{
                    bio: profile.bio,
                    birth_date: profile.birth_date,
                    photo: profile.profile_photo,
                }}
                isSaving={isSaving}
                onSubmit={onSubmit}
                onCancel={onCancel}
                submitLabel="Save changes"
            />
        </div>
    );
}