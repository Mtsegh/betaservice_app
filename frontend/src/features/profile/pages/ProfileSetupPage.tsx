import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import RoleStep from "../components/RoleStep";
import BasicInfoStep from "../components/BasicInfoStep";
import LocationStep from "../components/LocationStep";
import ProviderSetupStep from "../components/ProviderSetupStep";
import SetupProgress from "../components/SetupProgress";
import { useProfile } from "../hooks/useProfile";
import { useSaveLivingAddress, useSaveProfile, useSaveProviderSetup } from "../hooks/useProfileActions";
import { SETUP_STEPS, describeApiError, firstIncompleteStep } from "../utils/profile.utils";
import type { AccountType, BasicProfileForm, ShippingAddressForm } from "../types/profile.types";
import type { ProviderSetupPayload } from "../api/provider.api";
import { fromPath } from "@/features/auth/utils/redirect";

const STEP_COPY = [
    { title: "How will you use Betaservice?", description: "Pick the account type that fits you. This cannot change later." },
    { title: "Tell us about you", description: "Add a photo and a short bio so people know who they are dealing with." },
    { title: "Where do you live?", description: "We use your living address to match you with nearby services." },
    { title: "What do you offer?", description: "Select the services you provide and set your availability." },
];

export default function ProfileSetupPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { isPending, profile, addresses, livingAddress } = useProfile();

    const [accountType, setAccountType] = useState<AccountType | null>(profile?.account_type ?? null);
    const [stepIndex, setStepIndex] = useState(() => {
        const initialStep = firstIncompleteStep({ profile, addresses });
        return initialStep < 0 ? 0 : initialStep;
    });

    const saveProfile = useSaveProfile();
    const saveAddress = useSaveLivingAddress();
    const saveProvider = useSaveProviderSetup();

    if (isPending) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-base-content/60" role="status">
                <LoaderCircle className="size-5 animate-spin" />
                <span>Preparing your setup...</span>
            </div>
        );
    }

    const effectiveAccountType = accountType ?? profile?.account_type ?? "customer";
    const steps = effectiveAccountType === "provider" ? SETUP_STEPS : SETUP_STEPS.slice(0, 3);
    const currentStep = Math.min(stepIndex, steps.length - 1);
    const copy = STEP_COPY[currentStep];

    const finishSetup = () => {
        navigate(fromPath(location.state) ?? "/dashboard", { replace: true });
    };

    const handleRoleNext = () => {
        if (!accountType) {
            toast.error("Choose an account type to continue.");
            return;
        }
        setStepIndex(1);
    };

    const handleBasicInfo = (data: BasicProfileForm) => {
        saveProfile.mutate(
            { id: profile?.id, data },
            {
                onSuccess: () => {
                    setAccountType(data.account_type);
                    setStepIndex(2);
                    toast.success("Profile saved");
                },
                onError: (error) => toast.error(describeApiError(error)),
            },
        );
    };

    const handleLocation = (data: ShippingAddressForm) => {
        saveAddress.mutate(
            { id: livingAddress?.id, data },
            {
                onSuccess: () => {
                    toast.success("Address saved");
                    if (effectiveAccountType === "provider") setStepIndex(3);
                    else finishSetup();
                },
                onError: (error) => toast.error(describeApiError(error)),
            },
        );
    };

    const handleProvider = (data: ProviderSetupPayload) => {
        saveProvider.mutate(
            { exists: Boolean(profile?.provider_profile), data },
            {
                onSuccess: () => {
                    toast.success("You are all set");
                    finishSetup();
                },
                onError: (error) => toast.error(describeApiError(error)),
            },
        );
    };

    return (
        <div className="mx-auto w-full max-w-2xl px-5 py-12 sm:px-8 lg:py-16">
            <SetupProgress steps={steps} current={currentStep} onStepClick={(index) => setStepIndex(index)} />

            <header className="mt-10 border-b border-base-300 pb-8">
                <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                    <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                    Step {String(currentStep + 1).padStart(2, "0")} of {String(steps.length).padStart(2, "0")}
                </p>

                <h1 className="mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-[2.5rem]">
                    {copy.title}
                </h1>

                <p className="mt-3 max-w-lg text-base leading-7 text-base-content/70">{copy.description}</p>
            </header>

            <div className="mt-8">
                {currentStep === 0 && (
                    <div className="space-y-6">
                        <RoleStep value={accountType} onChange={setAccountType} />
                        <button type="button" className="btn btn-secondary btn-lg w-full" onClick={handleRoleNext}>
                            Continue
                        </button>
                    </div>
                )}

                {currentStep === 1 && (
                    <BasicInfoStep
                        accountType={effectiveAccountType}
                        defaultValues={{
                            bio: profile?.bio,
                            birth_date: profile?.birth_date,
                            photo: profile?.profile_photo,
                        }}
                        isSaving={saveProfile.isPending}
                        onSubmit={handleBasicInfo}
                    />
                )}

                {currentStep === 2 && (
                    <LocationStep
                        defaultValues={livingAddress}
                        isSaving={saveAddress.isPending}
                        onSubmit={handleLocation}
                        submitLabel={effectiveAccountType === "provider" ? "Continue" : "Finish setup"}
                    />
                )}

                {currentStep === 3 && (
                    <ProviderSetupStep
                        defaultValues={
                            profile?.provider_profile
                                ? {
                                      services: profile.provider_profile.services,
                                      is_available: profile.provider_profile.is_available,
                                  }
                                : undefined
                        }
                        isSaving={saveProvider.isPending}
                        onSubmit={handleProvider}
                    />
                )}
            </div>
        </div>
    );
}