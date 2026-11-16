export function mapAuthFieldErrors<T extends string>(error: unknown, fieldNames: readonly T[]) {
  const apiError = error as {
    fieldErrors?: Record<string, string[] | string>;
    message?: string;
  };
  const fieldErrors: Partial<Record<T, string>> = {};
  const otherErrors: string[] = [];

  Object.entries(apiError.fieldErrors ?? {}).forEach(([field, messages]) => {
    const message = Array.isArray(messages) ? messages.join(" ") : String(messages);
    if (fieldNames.includes(field as T)) fieldErrors[field as T] = message;
    else otherErrors.push(message);
  });

  return {
    fieldErrors,
    message: otherErrors.join(" ") || (Object.keys(fieldErrors).length === 0 ? apiError.message : undefined),
  };
}