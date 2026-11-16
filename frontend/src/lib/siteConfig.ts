/**
 * Site-wide content and contact details.
 *
 * TODO: The support email, phone number, address, and social URLs below are
 * placeholders for the MVP. Replace them with the real values before launch.
 * The footer, contact page, and legal pages all read from this file.
 */

export type SocialPlatform = "facebook" | "instagram" | "x" | "linkedin";

export type SocialLink = {
    label: string;
    platform: SocialPlatform;
    href: string;
};

export const siteConfig = {
    name: "Betaservice",
    tagline: "Find trusted service providers near you.",
    description:
        "Betaservice connects customers with local service providers, from home repairs to cleaning and beauty. Search by service and location, compare profiles and reviews, then contact the provider directly.",
    supportEmail: "support@betaservice.ng",
    supportPhone: "+234 800 000 0000",
    address: "Lagos, Nigeria",
    lastUpdated: "30 October 2026",
};

export const socialLinks: SocialLink[] = [
    { label: "Facebook", platform: "facebook", href: "https://www.facebook.com/betaservice" },
    { label: "Instagram", platform: "instagram", href: "https://www.instagram.com/betaservice" },
    { label: "X", platform: "x", href: "https://x.com/betaservice" },
    { label: "LinkedIn", platform: "linkedin", href: "https://www.linkedin.com/company/betaservice" },
];
