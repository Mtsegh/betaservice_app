import { useMemo } from "react";
import { Loader2, MapPin } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";
import type { SelectOption } from "@/components/component.types";
import { useLGAs, useStates, useTowns } from "@/features/locations/hooks/useGeoLocations";
import { useFormValidation, type FormValidators } from "@/hooks/useFormValidation";
import { required } from "@/utils/validators";
import type { LivingAddress, ShippingAddressForm } from "../types/profile.types";

type LocationStepProps = {
    defaultValues?: LivingAddress | null;
    isSaving: boolean;
    onSubmit: (data: ShippingAddressForm) => void;
    submitLabel?: string;
};

type LocationFields = {
    state: string;
    lga: string;
    town: string;
    street_address: string;
    apartment_address: string;
};

const locationValidators: FormValidators<LocationFields> = {
    state: (value) => required(value, "Select your state"),
    lga: (value) => required(value, "Select your local government"),
    town: (value) => required(value, "Select your town"),
    street_address: (value) => required(value, "Enter your street address"),
};

function toOptions(entries: { name: string; code: string }[] | undefined): SelectOption[] | null {
    if (!entries) return null;
    return entries.map((entry) => ({ label: entry.name, value: entry.code }));
}

function optionFor(options: SelectOption[] | null, code: string): SelectOption | null {
    if (!options || !code) return null;
    return options.find((option) => option.value === code) ?? null;
}

export default function LocationStep({
    defaultValues,
    isSaving,
    onSubmit,
    submitLabel = "Continue",
}: LocationStepProps) {
    const form = useFormValidation({
        initialValues: {
            state: defaultValues?.state ?? "",
            lga: defaultValues?.lga ?? "",
            town: defaultValues?.town ?? "",
            street_address: defaultValues?.street_address ?? "",
            apartment_address: defaultValues?.apartment_address ?? "",
        },
        validators: locationValidators,
    });

    const { data: states } = useStates();
    const { data: lgas } = useLGAs(form.values.state || null);
    const { data: towns } = useTowns(form.values.lga || null);

    const stateOptions = useMemo(() => toOptions(states), [states]);
    const lgaOptions = useMemo(() => toOptions(lgas), [lgas]);
    const townOptions = useMemo(() => toOptions(towns), [towns]);

    const handleSubmit = form.handleSubmit((values) => {
        onSubmit({
            state: values.state,
            lga: values.lga,
            town: values.town,
            street_address: values.street_address.trim(),
            apartment_address: values.apartment_address.trim(),
        });
    });

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <p className="flex items-center gap-2 border-l-2 border-base-300 py-1 pl-4 text-sm leading-6 text-base-content/60">
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                This is your living address. Providers use it to find work near you.
            </p>

            <div>
                <label htmlFor="state" className="text-sm font-medium">State</label>
                <div className="mt-2">
                    <SearchableSelect
                        id="state"
                        options={stateOptions}
                        value={optionFor(stateOptions, form.values.state)}
                        placeholder="Select your state"
                        style="h-12"
                        errorMessage={form.errors.state}
                        onChange={(option) => {
                            form.setValue("state", String(option?.value ?? ""));
                            form.setValue("lga", "", { touch: false });
                            form.setValue("town", "", { touch: false });
                        }}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="lga" className="text-sm font-medium">Local government</label>
                <div className="mt-2">
                    <SearchableSelect
                        id="lga"
                        options={lgaOptions}
                        value={optionFor(lgaOptions, form.values.lga)}
                        placeholder={form.values.state ? "Select your LGA" : "Select a state first"}
                        style="h-12"
                        errorMessage={form.errors.lga}
                        onChange={(option) => {
                            form.setValue("lga", String(option?.value ?? ""));
                            form.setValue("town", "", { touch: false });
                        }}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="town" className="text-sm font-medium">Town</label>
                <div className="mt-2">
                    <SearchableSelect
                        id="town"
                        options={townOptions}
                        value={optionFor(townOptions, form.values.town)}
                        placeholder={form.values.lga ? "Select your town" : "Select an LGA first"}
                        style="h-12"
                        errorMessage={form.errors.town}
                        onChange={(option) => form.setValue("town", String(option?.value ?? ""))}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="street_address" className="text-sm font-medium">
                    Street address
                </label>
                <input
                    id="street_address"
                    type="text"
                    className={`input input-bordered mt-2 h-12 w-full focus:outline-none ${form.errors.street_address ? "input-error" : ""}`}
                    placeholder="12 Sample Street"
                    aria-invalid={Boolean(form.errors.street_address)}
                    aria-describedby={form.errors.street_address ? "street_address-error" : undefined}
                    value={form.values.street_address}
                    onChange={(event) => form.setValue("street_address", event.target.value)}
                    onBlur={() => form.touchField("street_address")}
                />
                {form.errors.street_address && (
                    <p id="street_address-error" className="mt-1 text-sm text-error" role="alert">
                        {form.errors.street_address}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="apartment_address" className="flex items-baseline justify-between gap-3 text-sm font-medium">
                    <span>Apartment / suite</span>
                    <span className="text-xs font-normal text-base-content/45">Optional</span>
                </label>
                <input
                    id="apartment_address"
                    type="text"
                    className="input input-bordered mt-2 h-12 w-full focus:outline-none"
                    placeholder="Flat 3B"
                    value={form.values.apartment_address}
                    onChange={(event) => form.setValue("apartment_address", event.target.value)}
                />
            </div>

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
