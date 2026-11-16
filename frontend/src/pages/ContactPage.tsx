import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { siteConfig } from "@/lib/siteConfig";

type ContactChannel = {
    label: string;
    value: string;
    href: string;
    description: string;
};

const CHANNELS: ContactChannel[] = [
    {
        label: "Email support",
        value: siteConfig.supportEmail,
        href: `mailto:${siteConfig.supportEmail}`,
        description: "For account problems, reviews, or general questions about using Betaservice.",
    },
    {
        label: "Call the support line",
        value: siteConfig.supportPhone,
        href: `tel:${siteConfig.supportPhone.replace(/\s+/g, "")}`,
        description: "For urgent account issues during business hours. Our team will ask for the email on your account.",
    },
    {
        label: "Report a problem",
        value: "Send a report",
        href: `mailto:${siteConfig.supportEmail}?subject=${encodeURIComponent("Report a problem")}`,
        description: "Tell us what went wrong, including the page you were on and the email on your account.",
    },
];

export default function ContactPage() {
    return (
        <PageShell
            eyebrow="Contact"
            title="Talk to the Betaservice team"
            description="Questions about your account, a review, or a provider listing? Reach us through one of the channels below and we will help you sort it out."
        >
            <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
                <div>
                    <ul className="border-t border-base-300">
                        {CHANNELS.map((channel) => (
                            <li key={channel.label} className="border-b border-base-300 py-6">
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                                    {channel.label}
                                </p>
                                <a
                                    href={channel.href}
                                    className="group mt-3 inline-flex items-center gap-2 text-xl font-semibold tracking-tight hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                                >
                                    {channel.value}
                                    <ArrowUpRight
                                        className="size-4 shrink-0 text-base-content/30 transition-colors group-hover:text-secondary"
                                        aria-hidden="true"
                                    />
                                </a>
                                <p className="mt-2 max-w-md text-sm leading-6 text-base-content/60">
                                    {channel.description}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <section className="mt-14">
                        <h2 className="text-xl font-semibold tracking-tight">Before you write to us</h2>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-base-content/70">
                            Many questions about searching for providers, reviews, verification, and provider accounts
                            are already answered in the help centre. It is the fastest way to get unstuck.
                        </p>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-base-content/70">
                            When you report a problem, include the email address on your account and, if possible, the
                            page you were using. That helps us find the issue without going back and forth.
                        </p>
                        <Link
                            to="/help"
                            className="mt-5 inline-block text-sm font-semibold text-primary hover:underline hover:underline-offset-4"
                        >
                            Read the help centre
                        </Link>
                    </section>
                </div>

                <aside className="h-fit rounded-4xl bg-neutral p-8 text-neutral-content lg:sticky lg:top-28">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">Where we are</p>
                    <p className="mt-4 text-2xl font-bold leading-snug tracking-tight">{siteConfig.address}</p>
                    <p className="mt-3 text-sm leading-7 text-white/70">
                        Betaservice is built for the Nigerian market. Provider search works by state, LGA, and town,
                        starting with yours.
                    </p>

                    <div className="mt-8 border-t border-white/15 pt-6">
                        <p className="text-sm leading-7 text-white/70">
                            For the fastest answer, email us with the address on your account. We reply to account and
                            listing questions from there.
                        </p>
                        <a href={`mailto:${siteConfig.supportEmail}`} className="btn btn-secondary mt-6 w-full">
                            Email support
                        </a>
                    </div>
                </aside>
            </div>
        </PageShell>
    );
}
