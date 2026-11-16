import { Link } from "react-router-dom";
import logo from "@/assets/image.svg";
import { siteConfig, socialLinks } from "@/lib/siteConfig";
import { FacebookIcon, InstagramIcon, LinkedinIcon, XIcon } from "@/components/ui/social-icons";

type FooterLink = { label: string; to: string } | { label: string; href: string };

type FooterColumnProps = {
    title: string;
    links: FooterLink[];
};

const LINK_CLASS =
    "text-sm text-base-content/60 transition-colors hover:text-base-content hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

const EXPLORE_LINKS: FooterLink[] = [
    { label: "Home", to: "/" },
    { label: "Browse services", to: "/providers" },
    { label: "How it works", to: "/how-it-works" },
    { label: "About us", to: "/about-us" },
];

const PROVIDER_LINKS: FooterLink[] = [
    { label: "Join as a provider", to: "/signup" },
    { label: "Provider dashboard", to: "/dashboard" },
    { label: "Your profile", to: "/profile" },
    { label: "Change password", to: "/change-password" },
];

const SUPPORT_LINKS: FooterLink[] = [
    { label: "Help centre", to: "/help" },
    { label: "Contact us", to: "/contact" },
    { label: "Email support", href: `mailto:${siteConfig.supportEmail}` },
    {
        label: "Report a problem",
        href: `mailto:${siteConfig.supportEmail}?subject=${encodeURIComponent("Report a problem")}`,
    },
];

const LEGAL_LINKS: { label: string; to: string }[] = [
    { label: "Privacy Policy", to: "/privacy-policy" },
    { label: "Terms of Service", to: "/terms-of-service" },
    { label: "Cookie Policy", to: "/cookie-policy" },
];

const SOCIAL_ICONS = {
    facebook: FacebookIcon,
    instagram: InstagramIcon,
    x: XIcon,
    linkedin: LinkedinIcon,
};

function hasHref(link: FooterLink): link is { label: string; href: string } {
    return "href" in link;
}

function FooterColumn({ title, links }: FooterColumnProps) {
    return (
        <nav aria-label={title}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">{title}</h2>
            <ul className="mt-4 space-y-3">
                {links.map((link) => (
                    <li key={link.label}>
                        {hasHref(link) ? (
                            <a href={link.href} className={LINK_CLASS}>
                                {link.label}
                            </a>
                        ) : (
                            <Link to={link.to} className={LINK_CLASS}>
                                {link.label}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="border-t border-base-300 bg-base-100">
            <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
                <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-5 lg:pr-10">
                        <Link to="/" className="inline-flex" aria-label={`${siteConfig.name} home`}>
                            <img src={logo} alt={siteConfig.name} className="h-8 w-auto" />
                        </Link>
                        <p className="mt-4 max-w-sm text-sm leading-7 text-base-content/60">
                            {siteConfig.description}
                        </p>

                        <ul className="mt-5 flex items-center gap-1">
                            {socialLinks.map((social) => {
                                const Icon = SOCIAL_ICONS[social.platform];

                                return (
                                    <li key={social.platform}>
                                        <a
                                            href={social.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${siteConfig.name} on ${social.label} (opens in a new tab)`}
                                            className="flex size-10 items-center justify-center text-base-content/45 transition-colors hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                                        >
                                            <Icon className="size-4" />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7 lg:gap-8">
                        <FooterColumn title="Explore" links={EXPLORE_LINKS} />
                        <FooterColumn title="For providers" links={PROVIDER_LINKS} />
                        <FooterColumn title="Support" links={SUPPORT_LINKS} />
                    </div>
                </div>

                <div className="mt-12 flex flex-col gap-4 border-t border-base-300 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-base-content/50">
                        &copy; {year} {siteConfig.name}. All rights reserved.
                    </p>
                    <nav aria-label="Legal">
                        <ul className="flex flex-wrap gap-x-6 gap-y-2">
                            {LEGAL_LINKS.map((link) => (
                                <li key={link.to}>
                                    <Link to={link.to} className={LINK_CLASS}>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
