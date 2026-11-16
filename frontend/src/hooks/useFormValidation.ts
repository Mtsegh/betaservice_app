import { useCallback, useMemo, useRef, useState, type FormEvent } from "react";
import type { ValidationError } from "@/utils/validators";

export type FormErrors<T> = Partial<Record<keyof T, string>>;

export type FormValidators<T> = {
    [K in keyof T]?: (value: T[K], values: T) => ValidationError;
};

type UseFormValidationOptions<T extends object> = {
    initialValues: T;
    validators?: FormValidators<T>;
};

type SetValueOptions = {
    /** Mark the field as touched. Turn off for cascading resets (e.g. clearing an LGA). */
    touch?: boolean;
};

function hasContent(value: unknown): boolean {
    if (typeof value === "string") return value.trim() !== "";
    if (Array.isArray(value)) return value.length > 0;
    return value !== null && value !== undefined && value !== "";
}

/**
 * Keeps values, live errors and server errors for one form.
 *
 * Client rules run on every value change, but a message stays hidden until the
 * field has been touched or has content. That gives live feedback while typing
 * without turning an untouched form red. Server errors always show, and clear
 * as soon as the field they belong to is edited.
 */
export function useFormValidation<T extends object>({
    initialValues,
    validators,
}: UseFormValidationOptions<T>) {
    const [values, setValues] = useState<T>(initialValues);
    const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
    const [serverErrors, setServerErrorsState] = useState<FormErrors<T>>({});
    const initialValuesRef = useRef(initialValues);

    const clientErrors = useMemo<FormErrors<T>>(() => {
        if (!validators) return {};

        const next: FormErrors<T> = {};
        (Object.keys(validators) as Array<keyof T>).forEach((field) => {
            const validate = validators[field];
            if (!validate) return;

            const message = validate(values[field], values);
            if (message) next[field] = message;
        });
        return next;
    }, [values, validators]);

    const errors = useMemo<FormErrors<T>>(() => {
        const next: FormErrors<T> = {};
        const fields = new Set<keyof T>([
            ...(Object.keys(validators ?? {}) as Array<keyof T>),
            ...(Object.keys(serverErrors) as Array<keyof T>),
        ]);

        fields.forEach((field) => {
            if (serverErrors[field]) {
                next[field] = serverErrors[field];
                return;
            }

            if (!touched[field] && !hasContent(values[field])) return;

            const message = clientErrors[field];
            if (message) next[field] = message;
        });

        return next;
    }, [clientErrors, serverErrors, touched, validators, values]);

    const setValue = useCallback(
        <K extends keyof T>(field: K, value: T[K], options: SetValueOptions = {}) => {
            setValues((current) => ({ ...current, [field]: value }));
            if (options.touch !== false) {
                setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
            }
            setServerErrorsState((current) => {
                if (!current[field]) return current;

                const next = { ...current };
                delete next[field];
                return next;
            });
        },
        [],
    );

    const touchField = useCallback((field: keyof T) => {
        setTouched((current) => (current[field] ? current : { ...current, [field]: true }));
    }, []);

    const setServerErrors = useCallback((next: FormErrors<T>) => {
        setServerErrorsState(next);
    }, []);

    const reset = useCallback((nextValues: T = initialValuesRef.current) => {
        setValues(nextValues);
        setTouched({});
        setServerErrorsState({});
    }, []);

    const handleSubmit = useCallback(
        (onValid: (values: T) => void) => (event?: FormEvent<HTMLFormElement>) => {
            event?.preventDefault();

            // Keep a reference now; React clears currentTarget after dispatch.
            const form = event?.currentTarget ?? null;
            setTouched(
                Object.keys(values).reduce<Partial<Record<keyof T, boolean>>>((all, key) => {
                    all[key as keyof T] = true;
                    return all;
                }, {}),
            );

            if (Object.keys(clientErrors).length > 0) {
                requestAnimationFrame(() => {
                    form?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
                });
                return;
            }

            onValid(values);
        },
        [clientErrors, values],
    );

    return {
        values,
        errors,
        isValid: Object.keys(clientErrors).length === 0,
        setValue,
        touchField,
        setServerErrors,
        reset,
        handleSubmit,
    };
}
