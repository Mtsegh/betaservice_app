/**
 * Small validation rules shared by the app's forms. Each rule returns an error
 * message, or `undefined` when the value is acceptable. Rules never throw and
 * never depend on component state, so they can run on every keystroke.
 */

export type ValidationError = string | undefined;

/** Returns the first message that is actually present. */
export function firstError(...errors: ValidationError[]): ValidationError {
    return errors.find((error) => error !== undefined);
}

export function required(value: string | null | undefined, message: string): ValidationError {
    return value && value.trim() !== "" ? undefined : message;
}

export function email(value: string, message = "Enter a valid email address"): ValidationError {
    // Empty values are the job of `required`, so leave them alone here.
    if (!value.trim()) return undefined;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : message;
}

export function minLength(value: string, length: number, message?: string): ValidationError {
    if (value.length >= length) return undefined;
    return message ?? `Use at least ${length} characters`;
}

export function maxLength(value: string, length: number, message?: string): ValidationError {
    if (value.length <= length) return undefined;
    return message ?? `Use ${length} characters or fewer`;
}

export function sameAs(value: string, expected: string, message = "Passwords do not match"): ValidationError {
    return value === expected ? undefined : message;
}

/** Date inputs use `YYYY-MM-DD`, which also compares correctly as a string. */
export function notInFuture(value: string, message = "Choose a date that is not in the future"): ValidationError {
    if (!value) return undefined;
    return value > new Date().toLocaleDateString("en-CA") ? message : undefined;
}
