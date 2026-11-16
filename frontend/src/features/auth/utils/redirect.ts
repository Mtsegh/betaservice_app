type RedirectFrom = {
    pathname?: string;
    search?: string;
};

type RedirectState = {
    from?: RedirectFrom;
} | null | undefined;

/** Reads the intended destination captured by route guards from React Router location state. */
export function fromPath(state: unknown): string | undefined {
    const from = (state as RedirectState)?.from;
    if (!from?.pathname) return undefined;
    return `${from.pathname}${from.search ?? ""}`;
}

type LandingContext = {
    authenticated: boolean;
    complete: boolean;
};

/** Single source of truth for where an account should land. */
export function resolveLanding(context: LandingContext, from?: string): string {
    if (!context.authenticated) return "/login";
    if (!context.complete) return "/setup";
    return from ?? "/dashboard";
}
