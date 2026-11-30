import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import SectionHeader from "@/components/ui/SectionHeader";

type Step = {
    title: string;
    text: string;
};

const CUSTOMER_STEPS: Step[] = [
    {
        title: "Search for a service",
        text: "Choose the service you need and your state, then narrow the results by LGA or town to see providers who work near you.",
    },
    {
        title: "Compare providers",
        text: "Open provider profiles to see the services they offer, the area they cover, their verification status, and reviews from other customers.",
    },
    {
        title: "Get in touch",
        text: "Contact the provider directly with the email, phone, or WhatsApp details on their profile and agree on the job.",
    },
];

const PROVIDER_STEPS: Step[] = [
    {
        title: "Create your account",
        text: "Sign up with your email, choose the provider account type, and complete your profile with your name, photo, and location.",
    },
    {
        title: "List your services",
        text: "Add the services you offer, set the area you cover, and share the contact details customers should use.",
    },
    {
        title: "Manage enquiries",
        text: "Keep your availability and contact details up to date, and respond to the customers who reach out to you.",
    },
];

function StepIndex({ steps }: { steps: Step[] }) {
    return (
        <ol className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-3">
            {steps.map((step, index) => (
                <li key={step.title} className="border-t border-base-300 pt-5">
                    <span className="text-sm font-semibold tabular-nums text-secondary-text">
                        {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold tracking-tight">{step.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-base-content/70">{step.text}</p>
                </li>
            ))}
        </ol>
    );
}

export default function HowItWorksPage() {
    return (
        <PageShell
            eyebrow="How it works"
            title="From search to service in three steps"
            description="Betaservice helps you find local professionals, compare them, and reach out directly. Providers can list their services and be found by customers nearby."
        >
            <div className="space-y-16 lg:space-y-24">
                <section>
                    <SectionHeader
                        eyebrow="For customers"
                        title="Compare before you call"
                        description="Browsing providers is open to everyone. You only need an account to manage your profile and write reviews."
                    />
                    <StepIndex steps={CUSTOMER_STEPS} />
                </section>

                <section>
                    <SectionHeader
                        eyebrow="For providers"
                        title="Be found by people nearby"
                        description="A complete profile with clear services, location, and contact details helps customers choose you with confidence."
                    />
                    <StepIndex steps={PROVIDER_STEPS} />
                </section>

                <p className="max-w-2xl border-l-2 border-primary py-1 pl-5 text-sm leading-7 text-base-content/70">
                    Betaservice does not take a fee or handle payment. You agree the work, the price, and the timing
                    directly with the provider.
                </p>

                <section className="flex flex-col gap-6 border-t border-base-300 pt-8 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Ready to get started?</h2>
                        <p className="mt-2 max-w-md text-sm leading-6 text-base-content/70">
                            Search for a provider near you, or create a provider profile and start receiving enquiries.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                        <Link to="/providers" className="btn btn-secondary">
                            Browse services
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                        <Link
                            to="/signup"
                            className="text-sm font-semibold text-primary-text hover:underline hover:underline-offset-4"
                        >
                            Join as a provider
                        </Link>
                    </div>
                </section>
            </div>
        </PageShell>
    );
}
