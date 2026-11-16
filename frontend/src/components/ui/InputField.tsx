
import { Eye, EyeOff } from "lucide-react";

type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
    id?: string;
    label: string;
    showLabel?: boolean;
    Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    style?: string;
    showPasswordToggle?: boolean;
    onTogglePassword?: () => void;
    errorMessage?: string;
};


export default function InputField({
    id,
    label,
    showLabel = true,
    Icon,
    style,
    showPasswordToggle = false,
    onTogglePassword,
    errorMessage,
    required = true,
    ...props
}: InputFieldProps) {
    return (
        <div className={`form-control ${style}`}>
            {showLabel && (
                <label htmlFor={id} className="label">
                    <span className="label-text text-base-content/80 font-medium">{label}</span>
                </label>
            )}
            <div className="relative">
                <input
                    className={`input input-bordered h-12 w-full pl-10 focus:outline-none ${showPasswordToggle ? "pr-10" : ""} ${errorMessage ? "input-error" : ""}`}
                    {...props}
                    id={id}
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={errorMessage && id ? `${id}-error` : undefined}
                    required={required}
                />
                <div className="absolute inset-y-0 left-0 z-20 pl-3 flex items-center pointer-events-none">
                    <Icon className="size-5 text-base-content/40" />
                </div>
                {showPasswordToggle && onTogglePassword && (
                    <button
                        type="button"
                        onClick={onTogglePassword}
                        className="absolute inset-y-0 right-0 z-20 flex items-center pr-3 text-base-content/40 hover:text-base-content"
                        aria-label={props.type === "password" ? "Show password" : "Hide password"}
                    >
                        {props.type === "password" ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                    </button>
                )}
            </div>
            {errorMessage && (
                <p id={id ? `${id}-error` : undefined} className="mt-1 text-sm text-error" role="alert">
                    {errorMessage}
                </p>
            )}
        </div>
    )
}
