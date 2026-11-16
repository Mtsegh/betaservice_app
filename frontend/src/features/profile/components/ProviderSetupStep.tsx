import { Loader2 } from "lucide-react";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { useServiceOptions } from "../hooks/useGeoLocations";
import type { ProviderSetupPayload } from "../api/provider.api";

type ProviderSetupStepProps = {
    defaultValues?: {
        services: number[];
        is_available: boolean;
    };
    isSaving: boolean;
    onSubmit: (data: ProviderSetupPayload) => void;
    submitLabel?: string;
};

type ProviderSetupFields = {
    services: number[];
    is_available: boolean;
};

const providerSetupValidators: FormValidators<ProviderSetupFields> = {
    services: (value) => (value.length === 0 ? "Choose at least one service you offer." : undefined),
};

export default function ProviderSetupStep({
    defaultValues,
    isSaving,
    onSubmit,
    submitLabel = "Finish setup",
}: ProviderSetupStepProps) {
    const form = useFormValidation({
        initialValues: {
            services: defaultValues?.services ?? [],
            is_available: defaultValues?.is_available ?? true,
        },
        validators: providerSetupValidators,
    });

    const { services, isPending, isError } = useServiceOptions();

    const toggleService = (id: number) => {
        form.setValue(
            "services",
            form.values.services.includes(id)
                ? form.values.services.filter((serviceId) => serviceId !== id)
                : [...form.values.services, id],
        );
    };

    const handleSubmit = form.handleSubmit((values) => {
        onSubmit({ services: values.services, is_available: values.is_available });
    });

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
                <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm font-medium">Services you offer</p>
                    <p className="text-xs tabular-nums text-base-content/45">{form.values.services.length} selected</p>
                </div>

                {isPending ? (
                    <p className="mt-3 text-sm text-base-content/60">Loading services...</p>
                ) : isError ? (
                    <p className="mt-3 text-sm text-error">Could not load services. Please refresh and try again.</p>
                ) : (
                    <div
                        className="mt-3 max-h-72 overflow-y-auto border-t border-base-300"
                        role="group"
                        aria-label="Services you offer"
                        aria-invalid={Boolean(form.errors.services)}
                        aria-describedby={form.errors.services ? "services-error" : undefined}
                    >
                        {services.map((service) => {
                            const checked = form.values.services.includes(service.id);

                            return (
                                <label
                                    key={service.id}
                                    className={`flex cursor-pointer items-start gap-3 border-b border-base-300 py-3 pr-2 transition-colors ${
                                        checked ? "bg-secondary/[0.04]" : "hover:bg-base-200/60"
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        className="checkbox checkbox-secondary checkbox-sm mt-0.5"
                                        checked={checked}
                                        onChange={() => toggleService(service.id)}
                                    />
                                    <span className="flex flex-col">
                                        <span className={`text-sm ${checked ? "font-semibold" : "font-medium"}`}>
                                            {service.service_name}
                                        </span>
                                        {service.description && (
                                            <span className="mt-0.5 text-xs leading-5 text-base-content/55">
                                                {service.description}
                                            </span>
                                        )}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                )}
                {form.errors.services && (
                    <p id="services-error" className="mt-2 text-sm text-error" role="alert">
                        {form.errors.services}
                    </p>
                )}
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-base-300 pt-5">
                <span className="flex flex-col">
                    <span className="text-sm font-medium">Available for work</span>
                    <span className="mt-0.5 text-xs leading-5 text-base-content/55">
                        Turn this off to pause new requests without removing your services.
                    </span>
                </span>
                <input
                    type="checkbox"
                    className="toggle toggle-primary"
                    checked={form.values.is_available}
                    onChange={(event) => form.setValue("is_available", event.target.checked)}
                />
            </label>

            <p className="mt-4 text-xs text-base-content/50 border-t border-base-300 pt-3">
                Identity verification is coming soon. Check back later.
            </p>

            <button type="submit" className="btn btn-secondary btn-lg w-full" disabled={isSaving}>
                {isSaving ? (
                    <>
                        <Loader2 className="size-5 animate-spin" />
                        Saving...
                    </>
                ) : (
                    submitLabel
                )}
            </button>
        </form>
    );
}
