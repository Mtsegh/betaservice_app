import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { siteConfig } from "@/lib/siteConfig";

type Faq = {
    question: string;
    answer: string;
};

const FAQS: Faq[] = [
    {
        question: "How do I find a provider?",
        answer:
            "Start with the search on the home page or open Browse services. Pick the service you need and your state, then narrow the results by LGA or town if you want providers closer to you. Open a profile to see services, location, reviews, and contact details before you make contact.",
    },
    {
        question: "Do I need an account to browse providers?",
        answer:
            "No. Provider search and provider profiles are open to everyone. You need an account to manage your profile, use your dashboard, and write reviews.",
    },
    {
        question: "How are providers verified?",
        answer:
            "Identity verification is coming soon. For now, check reviews and confirm the details that matter to you, such as experience, price, and availability, before you agree to a job.",
    },
    {
        question: "How do reviews work?",
        answer:
            "Reviews are stored against the provider they describe and appear on that provider's profile. You need to be signed in to write one. Reviews help other customers judge a provider before reaching out.",
    },
    {
        question: "How do I contact a provider?",
        answer:
            "Open the provider's profile. If they have shared contact details, you will find their email, phone, or WhatsApp there. Contact details are shown on the profile page and are not listed in search results.",
    },
    {
        question: "How do I join as a service provider?",
        answer:
            "Create an account with your email and name, choose the provider account type during profile setup, then add your services, the area you cover, and the contact details customers should use. A complete profile gives customers more reason to get in touch.",
    },
    {
        question: "How do I change my password?",
        answer:
            "When you are signed in, open the account menu in the top navigation and choose Change password. You will need your current password to set a new one.",
    },
    {
        question: "Something is wrong with my account. What should I do?",
        answer: `Email ${siteConfig.supportEmail} with the email address on your account and a short description of the problem. If it is about a specific page, include the page address so we can find it quickly.`,
    },
];

export default function HelpPage() {
    return (
        <PageShell
            eyebrow="Help centre"
            title="Answers to common questions"
            description="Quick answers about searching for providers, reviews, verification, and managing your Betaservice account."
        >
            <div className="max-w-3xl">
                <div className="border-t border-base-300">
                    {FAQS.map((faq) => (
                        <details key={faq.question} className="group border-b border-base-300">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                                <span className="font-semibold">{faq.question}</span>
                                <Plus
                                    className="size-4 shrink-0 text-base-content/40 transition-transform group-open:rotate-45"
                                    aria-hidden="true"
                                />
                            </summary>
                            <p className="max-w-2xl pb-6 text-sm leading-7 text-base-content/70">{faq.answer}</p>
                        </details>
                    ))}
                </div>

                <section className="mt-14 flex flex-col gap-6 border-t border-base-300 pt-8 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Still need help?</h2>
                        <p className="mt-2 max-w-sm text-sm leading-6 text-base-content/70">
                            Send us the details and we will take a look. Include the email on your account.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                        <Link to="/contact" className="btn btn-secondary">
                            Contact support
                        </Link>
                        <a
                            href={`mailto:${siteConfig.supportEmail}`}
                            className="text-sm font-semibold text-primary hover:underline hover:underline-offset-4"
                        >
                            Email us
                        </a>
                    </div>
                </section>
            </div>
        </PageShell>
    );
}
