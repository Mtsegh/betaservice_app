/**
 * Identity verification flow flag.
 *
 * Reads VITE_VERIFICATION_ENABLED from the environment. Defaults to false so
 * the KYC flow stays off until it is ready. When disabled, providers see a
 * "coming soon" page instead of the verification journey.
 *
 * This flag does not hide the real verified/unverified status on public
 * profiles and search results: that is the product's main trust signal and is
 * always shown from the API data.
 */
export const VERIFICATION_ENABLED =
    import.meta.env.VITE_VERIFICATION_ENABLED === "true";
