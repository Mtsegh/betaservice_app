import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { useGetServices } from "@/features/services/hooks/useServices";
import { useLGAs, useStates, useTowns } from "@/features/locations/hooks/useGeoLocations";
import type { SelectOption } from "@/components/component.types";

export type ProviderSearchValues = {
    service: number;
    state: string;
    lga?: string;
    town?: string;
};

type ProviderSearchFormProps = {
    initial?: { service?: string; state?: string; lga?: string; town?: string };
    onSearch: (values: ProviderSearchValues) => void;
};

/**
 * The form keeps only the chosen codes in state, so the visible label is
 * always resolved from the freshly loaded options. A code that arrives from
 * the URL (`initial`) shows up as soon as the matching list finishes loading.
 */
export default function ProviderSearchForm({ initial, onSearch }: ProviderSearchFormProps) {
    const [serviceChoice, setServiceChoice] = useState<string | null | undefined>(undefined);
    const [stateChoice, setStateChoice] = useState<string | null | undefined>(undefined);
    const [lgaChoice, setLgaChoice] = useState<string | null | undefined>(undefined);
    const [townChoice, setTownChoice] = useState<string | null | undefined>(undefined);
    const [error, setError] = useState<string | null>(null);

    const selectedService = serviceChoice === undefined ? (initial?.service ?? null) : serviceChoice;
    const selectedState = stateChoice === undefined ? (initial?.state ?? null) : stateChoice;
    const selectedLga = lgaChoice === undefined ? (initial?.lga ?? null) : lgaChoice;
    const selectedTown = townChoice === undefined ? (initial?.town ?? null) : townChoice;

    const { data: servicesData, isPending: isServicesPending, isError: isServicesError } = useGetServices();
    const serviceOptions = (servicesData ?? []).map((service) => ({
        label: service.service_name,
        value: String(service.id),
    }));
    const service = findOption(serviceOptions, selectedService);

    const { data: states, isPending: isStatesPending } = useStates();
    const stateOptions = (states ?? []).map((state) => ({ label: state.name, value: state.code }));
    const stateOption = findOption(stateOptions, selectedState);

    const { data: lgas } = useLGAs(selectedState);
    const lgaOptions = (lgas ?? []).map((lga) => ({ label: lga.name, value: lga.code }));
    const lgaOption = findOption(lgaOptions, selectedLga);

    const { data: towns } = useTowns(selectedLga);
    const townOptions = (towns ?? []).map((town) => ({ label: town.name, value: town.code }));
    const townOption = findOption(townOptions, selectedTown);

    const isPending = isServicesPending || isStatesPending;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!service || !stateOption) {
            setError("Choose a service and your state to search for providers.");
            return;
        }

        setError(null);
        onSearch({
            service: Number(service.value),
            state: String(stateOption.value),
            lga: lgaOption ? String(lgaOption.value) : undefined,
            town: townOption ? String(townOption.value) : undefined,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="mb-2 block text-sm font-medium" htmlFor="provider-service">
                    Service
                </label>
                <SearchableSelect
                    id="provider-service"
                    options={serviceOptions}
                    value={service}
                    onChange={(option) => setServiceChoice(option ? String(option.value) : null)}
                    placeholder={isServicesPending ? "Loading services..." : "Select a service"}
                    toggleLabel="Show service options"
                    style="h-12"
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium" htmlFor="provider-state">
                    State
                </label>
                <SearchableSelect
                    id="provider-state"
                    options={stateOptions}
                    value={stateOption}
                    onChange={(option) => {
                        setStateChoice(option ? String(option.value) : null);
                        setLgaChoice(null);
                        setTownChoice(null);
                    }}
                    placeholder={isStatesPending ? "Loading states..." : "Select your state"}
                    toggleLabel="Show state options"
                    style="h-12"
                />
            </div>

            {stateOption ? (
                <div>
                    <label className="mb-2 flex items-baseline justify-between gap-2 text-sm font-medium" htmlFor="provider-lga">
                        <span>Local government</span>
                        <span className="text-xs font-normal text-muted">Optional</span>
                    </label>
                    <SearchableSelect
                        id="provider-lga"
                        options={lgaOptions}
                        value={lgaOption}
                        onChange={(option) => {
                            setLgaChoice(option ? String(option.value) : null);
                            setTownChoice(null);
                        }}
                        placeholder="Select your LGA"
                        toggleLabel="Show local government options"
                        style="h-12"
                    />
                </div>
            ) : null}

            {lgaOption ? (
                <div>
                    <label className="mb-2 flex items-baseline justify-between gap-2 text-sm font-medium" htmlFor="provider-town">
                        <span>Town</span>
                        <span className="text-xs font-normal text-muted">Optional</span>
                    </label>
                    <SearchableSelect
                        id="provider-town"
                        options={townOptions}
                        value={townOption}
                        onChange={(option) => setTownChoice(option ? String(option.value) : null)}
                        placeholder="Select your town"
                        toggleLabel="Show town options"
                        style="h-12"
                    />
                </div>
            ) : null}

            {error ? (
                <p className="text-sm text-error" role="alert">
                    {error}
                </p>
            ) : null}

            {isServicesError ? (
                <p className="text-sm text-error" role="status">
                    Services could not be loaded. Refresh the page to try again.
                </p>
            ) : null}

            <button type="submit" className="btn btn-secondary h-12 w-full" disabled={isPending || isServicesError}>
                {isPending ? (
                    <>
                        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                        Searching...
                    </>
                ) : (
                    "Find providers"
                )}
            </button>
        </form>
    );
}

function findOption(options: SelectOption[], code: string | null): SelectOption | null {
    if (!code) return null;
    return options.find((option) => String(option.value) === code) ?? null;
}
