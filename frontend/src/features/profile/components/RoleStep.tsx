import { Briefcase, User } from "lucide-react";
import type { AccountType } from "../types/profile.types";

type RoleStepProps = {
    value: AccountType | null;
    onChange: (value: AccountType) => void;
};

const OPTIONS: {
    value: AccountType;
    title: string;
    description: string;
    Icon: typeof User;
    note: string;
}[] = [
    {
        value: "customer",
        title: "I need a service",
        description: "Find and book trusted local professionals.",
        Icon: User,
        note: "Customers can also book. They cannot offer services.",
    },
    {
        value: "provider",
        title: "I offer a service",
        description: "List your services and reach new customers.",
        Icon: Briefcase,
        note: "Providers can also hire other professionals.",
    },
];

/**
 * The account type is chosen once, so the choice is presented as two rows in
 * the same hairline index used everywhere else. The selected row takes the
 * orange rule and the orange control, and nothing else moves.
 */
export default function RoleStep({ value, onChange }: RoleStepProps) {
    return (
        <fieldset>
            <legend className="sr-only">Choose your account type</legend>

            <div className="border-t border-base-300">
                {OPTIONS.map(({ value: optionValue, title, description, Icon, note }) => {
                    const selected = value === optionValue;

                    return (
                        <label
                            key={optionValue}
                            className={`flex cursor-pointer items-start gap-4 border-b border-l-2 border-base-300 py-5 pl-4 pr-2 transition-colors ${
                                selected
                                    ? "border-l-secondary bg-secondary/[0.04]"
                                    : "border-l-transparent hover:bg-base-200/60"
                            }`}
                        >
                            <input
                                type="radio"
                                name="account_type"
                                value={optionValue}
                                checked={selected}
                                onChange={() => onChange(optionValue)}
                                className="radio radio-secondary radio-sm mt-1"
                            />
                            <span className="flex flex-col">
                                <span className="flex items-center gap-2 font-semibold">
                                    <Icon
                                        className={`size-4 ${selected ? "text-secondary" : "text-base-content/40"}`}
                                        aria-hidden="true"
                                    />
                                    {title}
                                </span>
                                <span className="mt-1 text-sm leading-6 text-base-content/65">{description}</span>
                                <span className="mt-1 text-xs leading-5 text-base-content/45">{note}</span>
                            </span>
                        </label>
                    );
                })}
            </div>

            <p className="mt-4 text-xs leading-5 text-base-content/50">
                Your account type is chosen once and cannot be changed later.
            </p>
        </fieldset>
    );
}
