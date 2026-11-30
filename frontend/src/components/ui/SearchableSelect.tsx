import { useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { type SelectOption } from "@/components/component.types";

type SearchableSelectProps = {
    options: SelectOption[] | null;
    value: SelectOption | null;
    onChange?: (value: SelectOption | null) => void;
    placeholder?: string;
    /** Accessible name for the dropdown toggle button. */
    toggleLabel?: string;
    style?: string;
    id?: string;
    errorMessage?: string;
};

export default function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = "Select an option",
    toggleLabel = "Show options",
    style = "",
    id,
    errorMessage,
}: SearchableSelectProps) {
    const [query, setQuery] = useState("");

    const safeOptions = options ?? [];
    const hasOptions = safeOptions.length > 0;
    const emptyOptionsMessage = options === null ? "No options loaded." : "No options available.";

    const filteredOptions =
        query === ""
            ? safeOptions
            : safeOptions.filter((option) =>
                  option.label.toLowerCase().includes(query.toLowerCase())
              );

    return (
        <div>
            <Combobox value={value} onChange={onChange}>
                <div className="relative">
                    <Search
                        size={20}
                        className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted"
                    />
                    <ComboboxInput
                        id={id}
                        className={`input input-bordered w-full bg-base-100 pl-10 pr-10 focus:outline-none ${errorMessage ? "input-error" : ""} ${style}`}
                        placeholder={hasOptions ? placeholder : emptyOptionsMessage}
                        displayValue={(option: SelectOption | null) => option?.label ?? ""}
                        onChange={(event) => setQuery(event.target.value)}
                        title={hasOptions ? undefined : emptyOptionsMessage}
                        aria-invalid={Boolean(errorMessage)}
                        aria-describedby={errorMessage && id ? `${id}-error` : undefined}
                    />

                    <ComboboxButton
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted"
                        aria-label={hasOptions ? toggleLabel : emptyOptionsMessage}
                        title={hasOptions ? undefined : emptyOptionsMessage}
                    >
                        <ChevronDown size={18} />
                    </ComboboxButton>

                    <ComboboxOptions className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-base-300 bg-base-100 py-1 text-sm shadow-xl focus:outline-none">
                        {filteredOptions.length === 0 && query !== "" ? (
                            <div className="px-4 py-2.5 text-muted">No results found.</div>
                        ) : hasOptions ? (
                            filteredOptions.map((option) => (
                                <ComboboxOption
                                    key={option.value}
                                    value={option}
                                    className="cursor-default select-none px-4 py-2.5 text-base-content transition-colors data-[focus]:bg-primary/10"
                                >
                                    {({ selected }) => (
                                        <div className="flex items-center">
                                            <Check
                                                size={16}
                                                className={`mr-2 ${selected ? "text-primary" : "text-transparent"}`}
                                            />
                                            <span>{option.label}</span>
                                        </div>
                                    )}
                                </ComboboxOption>
                            ))
                        ) : (
                            <div className="px-4 py-2.5 text-muted">{emptyOptionsMessage}</div>
                        )}
                    </ComboboxOptions>
                </div>
            </Combobox>
            {errorMessage && (
                <p id={id ? `${id}-error` : undefined} className="mt-1 text-sm text-error" role="alert">
                    {errorMessage}
                </p>
            )}
        </div>
    );
}
