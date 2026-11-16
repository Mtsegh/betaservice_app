import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import SectionHeader from "@/components/ui/SectionHeader";
import MediaFrame from "@/components/ui/MediaFrame";

const VALUES = [
    {
        title: "Profiles you can check",
        text: "Provider profiles show the services offered, the area covered, verification status, and reviews, so you can judge before you reach out.",
    },
    {
        title: "Local by default",
        text: "Search starts with your state and can be narrowed to an LGA or town, so the providers you see actually work where you live.",
    },
    {
        title: "Reviews from real customers",
        text: "Reviews are stored against the provider they describe and shown on the profile, giving you honest signals from past jobs.",
    },
];

const AUDIENCES = [
    {
        title: "Customers",
        text: "Anyone who needs a service done and wants to compare local providers before making contact.",
    },
    {
        title: "Service providers",
        text: "Skilled professionals who want a clear listing, a way to show their work through reviews, and direct enquiries from nearby customers.",
    },
];

export default function AboutUsPage() {
    return (
        <PageShell
            eyebrow="About us"
            title="A simpler way to find trusted local help"
            description="Betaservice is a service marketplace for customers who need a job done and for providers who want to be found by the people nearby who need them."
        >
            <div className="space-y-16 lg:space-y-24">
                <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    <div className="lg:col-span-6">
                        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                            <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                            Our mission
                        </p>

                        <h2 className="mt-4 max-w-lg text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
                            Local help should not depend on who you happen to know.
                        </h2>

                        <p className="mt-5 max-w-lg text-base leading-7 text-base-content/70">
                            Finding a reliable plumber, electrician, cleaner, or mason usually depends on word of mouth.
                            That works until you move, or until the person you know is fully booked. Betaservice gives
                            customers a clear place to search, compare, and contact local professionals without
                            guesswork.
                        </p>

                        <p className="mt-4 max-w-lg text-sm leading-7 text-base-content/70">
                            For providers, the goal is just as simple: a profile that shows what you do, where you work,
                            and how customers can reach you, without paying for advertising to get discovered.
                        </p>
                    </div>

                    <div className="lg:col-span-5 lg:col-start-8">
                        <MediaFrame
                            src="/images/home/craft.jpg"
                            alt="A craftsperson drilling a hinge into a window frame"
                            aspect="3/2"
                            offset="bl"
                        />
                    </div>
                </section>

                <section>
                    <SectionHeader eyebrow="What we focus on" title="Three things we get right" />
                    <ul className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-3">
                        {VALUES.map((value) => (
                            <li key={value.title} className="border-t border-base-300 pt-5">
                                <h3 className="text-lg font-semibold tracking-tight">{value.title}</h3>
                                <p className="mt-2 text-sm leading-7 text-base-content/70">{value.text}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <SectionHeader eyebrow="Who it is for" title="Two sides of the same street" />
                    <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2">
                        {AUDIENCES.map((audience) => (
                            <article key={audience.title} className="border-t border-base-300 pt-5">
                                <h3 className="text-lg font-semibold tracking-tight">{audience.title}</h3>
                                <p className="mt-2 text-sm leading-7 text-base-content/70">{audience.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="flex flex-col gap-6 border-t border-base-300 pt-8 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight">Join Betaservice</h2>
                        <p className="mt-2 max-w-md text-sm leading-6 text-base-content/70">
                            Find the right provider for your next job, or put your services in front of local
                            customers.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-5">
                        <Link to="/providers" className="btn btn-secondary">
                            Browse providers
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                        <Link
                            to="/signup"
                            className="text-sm font-semibold text-primary hover:underline hover:underline-offset-4"
                        >
                            Become a provider
                        </Link>
                    </div>
                </section>
            </div>
        </PageShell>
    );
}
