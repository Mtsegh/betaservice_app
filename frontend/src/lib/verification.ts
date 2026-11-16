/**
 * Identity verification feature flag.
 *
 * Reads VITE_VERIFICATION_ENABLED from the environment. Defaults to false so
 * verification is off until the app is ready for it. When disabled, providers
 * see a "coming soon" page instead of the KYC flow, and no verification
 * badges are shown on public profiles.
 */
export const VERIFICATION_ENABLED =
    import.meta.env.VITE_VERIFICATION_ENABLED === "true";
