import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Check,
    MapPin,
    MessageCircle,
    ShieldCheck,
    type LucideIcon,
} from "lucide-react";
import { useGetServices } from "@/features/services/hooks/useServices";
import { useStates } from "@/features/locations/hooks/useGeoLocations";
import SearchableSelect from "@/components/ui/SearchableSelect";
import ErrorState from "@/components/ui/ErrorState";
import Section from "@/components/layout/Section";
import SectionHeader from "@/components/ui/SectionHeader";
import MediaFrame from "@/components/ui/MediaFrame";
import { convertServiceToSelectOptionType } from "@/utils/formatNames";
import type { SelectOption } from "@/components/component.types";

/* -------------------------------------------------------------------------- */
/* Images                                                                      */
/* Files live in public/images/home/ and ship as ~1600px JPEGs.                */
/* -------------------------------------------------------------------------- */

const IMAGES = {
    hero: "/images/home/hero.jpg",
    provider: "/images/home/provider.jpg",
    craft: "/images/home/craft.jpg",
};

/* -------------------------------------------------------------------------- */
/* Static content                                                              */
/* -------------------------------------------------------------------------- */

const TRUST_POINTS: { icon: LucideIcon; label: string }[] = [
    { icon: ShieldCheck, label: "Reviews from real customers" },
    { icon: MapPin, label: "Search by state, LGA or town" },
    { icon: MessageCircle, label: "Contact providers directly" },
];

const STEPS = [
    {
        title: "Choose a service",
        text: "Pick what you need done and the state you are in.",
    },
    {
        title: "Compare providers",
        text: "Check services, area and reviews side by side.",
    },
    {
        title: "Get in touch",
        text: "Call, email or message the provider directly.",
    },
];

const PROVIDER_PERKS = [
    "Create a profile that shows what you do and where",
    "Get found by customers in your area",
    "Share your phone, email or WhatsApp for direct enquiries",
];

/* -------------------------------------------------------------------------- */
/* Page                                                                        */
/* -------------------------------------------------------------------------- */

export default function HomePage() {
    const navigate = useNavigate();
    const [service, setService] = useState<SelectOption | null>(null);
    const [stateOption, setStateOption] = useState<SelectOption | null>(null);
    const [error, setError] = useState<string | null>(null);

    const {
        data: services,
        isPending: servicesPending,
        isError: servicesError,
        refetch: refetchServices,
    } = useGetServices();
    const { data: states, isPending: statesPending, isError: statesError } = useStates();

    const serviceOptions = services ? convertServiceToSelectOptionType(services) : [];
    const stateOptions = (states ?? []).map((state) => ({ label: state.name, value: state.code }));

    const popularServices = (services ?? []).slice(0, 8);

    const handleFindProviders = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!service || !stateOption) {
            setError("Choose a service and your state to search for providers.");
            return;
        }

        setError(null);
        const params = new URLSearchParams({
            service: String(service.value),
            state: String(stateOption.value),
        });
        navigate(`/providers?${params.toString()}`);
    };

    return (
        <>
            {/* ------------------------------ Hero ------------------------------ */}
            <section className="bg-base-100">
                <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:pb-24 lg:pt-16">
                    <div className="lg:col-span-7 lg:pr-6">
                        <h1 className="text-[2.25rem] font-extrabold leading-[1.05] tracking-tight text-base-content sm:text-[3.25rem] xl:text-[3.75rem]">
                            Find <span className="text-secondary-text">trusted</span> service providers near you
                        </h1>

                        <p className="mt-6 max-w-lg text-lg leading-8 text-base-content/70">
                            Search by service and location, compare real profiles, then contact the right
                            professional directly.
                        </p>

                        <form
                            onSubmit={handleFindProviders}
                            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end"
                        >
                            <div className="sm:flex-[1.1]">
                                <label
                                    htmlFor="home-service"
                                    className="mb-1.5 block text-sm font-medium text-base-content"
                                >
                                    Service
                                </label>
                                <SearchableSelect
                                    id="home-service"
                                    options={serviceOptions}
                                    value={service}
                                    onChange={(option) => {
                                        setService(option);
                                        setError(null);
                                    }}
                                    placeholder={servicesPending ? "Loading services..." : "What do you need?"}
                                    toggleLabel="Show service options"
                                    style="h-12"
                                />
                            </div>

                            <div className="sm:flex-[0.9]">
                                <label
                                    htmlFor="home-state"
                                    className="mb-1.5 block text-sm font-medium text-base-content"
                                >
                                    State
                                </label>
                                <SearchableSelect
                                    id="home-state"
                                    options={stateOptions}
                                    value={stateOption}
                                    onChange={(option) => {
                                        setStateOption(option);
                                        setError(null);
                                    }}
                                    placeholder={statesPending ? "Loading states..." : "Your state"}
                                    toggleLabel="Show state options"
                                    style="h-12"
                                />
                            </div>

                            <button type="submit" className="btn btn-secondary h-12 px-6" aria-label="Find providers">
                                Find providers
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </button>
                        </form>

                        {error ? (
                            <p className="mt-3 text-sm text-error" role="alert">
                                {error}
                            </p>
                        ) : null}

                        {servicesError || statesError ? (
                            <p className="mt-3 text-sm text-warning" role="status">
                                Some search options could not be loaded. Refresh the page or try again shortly.
                            </p>
                        ) : null}

                        <ul className="mt-8 flex flex-col gap-x-6 gap-y-3 text-sm text-base-content/70 sm:flex-row sm:flex-wrap">
                            {TRUST_POINTS.map(({ icon: Icon, label }) => (
                                <li key={label} className="flex items-center gap-2">
                                    <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="mx-auto w-full max-w-md lg:col-span-5 lg:mt-16 lg:max-w-none">
                        <MediaFrame
                            eager
                            src={IMAGES.hero}
                            alt="A handyman in work clothes and a tool belt, repairing on site"
                            aspect="4/3"
                            offset="br"
                            badge={
                                <div className="flex items-center gap-3 rounded-2xl border border-base-300 bg-base-100 px-4 py-3 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.45)]">
                                    <BadgeCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />
                                    <div className="leading-tight">
                                        <p className="text-sm font-semibold">Contact providers</p>
                                        <p className="mt-0.5 text-xs text-base-content/70">
                                            Direct contact details on every profile
                                        </p>
                                    </div>
                                </div>
                            }
                        />
                    </div>
                </div>
            </section>

            {/* --------------------------- Popular services --------------------------- */}
            <Section>
                <SectionHeader
                    eyebrow="Services"
                    title="Popular services"
                    action={
                        <Link
                            to="/providers"
                            className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-primary-text hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                        >
                            View all services
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    }
                />

                {servicesError ? (
                    <div className="mt-10">
                        <ErrorState
                            title="We could not load services"
                            description="Something went wrong while loading the service categories. Please try again."
                            onRetry={() => refetchServices()}
                        />
                    </div>
                ) : servicesPending ? (
                    <div className="mt-10 grid gap-x-16 sm:grid-cols-2" role="status" aria-live="polite">
                        <span className="sr-only">Loading services...</span>
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-16 animate-pulse border-b border-base-300 bg-base-200/60"
                            />
                        ))}
                    </div>
                ) : popularServices.length === 0 ? (
                    <p className="mt-10 border-t border-base-300 pt-6 text-sm text-base-content/70">
                        No services are listed yet. Please check back soon.
                    </p>
                ) : (
                    <ul className="mt-10 grid gap-x-16 border-t border-base-300 sm:grid-cols-2">
                        {popularServices.map((item, index) => (
                            <li key={item.id} className="border-b border-base-300">
                                <Link
                                    to={`/providers?service=${item.id}`}
                                    className="group flex items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                                >
                                    <span className="w-6 shrink-0 text-xs font-semibold tabular-nums text-muted">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <span className="flex-1 text-lg font-semibold">{item.service_name}</span>
                                    <ArrowUpRight
                                        className="size-4 shrink-0 text-base-content/25 transition-colors group-hover:text-secondary"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Section>

            {/* ----------------------------- How it works ----------------------------- */}
            <Section tone="muted">
                <SectionHeader
                    eyebrow="How it works"
                    title="From search to service in three steps"
                    description="No account needed to browse."
                />

                <ol className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-10">
                    {STEPS.map((step, index) => (
                        <li key={step.title} className="border-t border-base-300 pt-6">
                            <span className="text-sm font-semibold tabular-nums text-secondary-text">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                            <p className="mt-2 text-sm leading-7 text-base-content/70">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </Section>

            {/* ------------------------------ Why Betaservice ------------------------------ */}
            <Section>
                <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
                    <div className="lg:col-span-6">
                        <MediaFrame
                            src={IMAGES.craft}
                            alt="A craftsperson drilling a hinge into a window frame"
                            aspect="3/2"
                            offset="bl"
                        />
                    </div>

                    <div className="lg:col-span-5 lg:col-start-8">
                        <SectionHeader
                            eyebrow="Why Betaservice"
                            title="A simpler way to find trusted local help"
                            description="Finding a reliable professional should not depend on who you happen to know. Every profile shows the services offered, the area covered and the reviews left by real customers."
                        />
                        <Link
                            to="/about-us"
                            className="mt-6 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-primary-text hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                        >
                            More about Betaservice
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </Section>

            {/* ------------------------------ Provider CTA ------------------------------ */}
            <section className="bg-base-100 pb-20 lg:pb-28">
                <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
                    <div className="overflow-hidden rounded-4xl bg-neutral text-neutral-content">
                        <div className="grid lg:grid-cols-2">
                            <div className="p-8 sm:p-12 lg:p-16">
                                <SectionHeader
                                    inverse
                                    eyebrow="For service providers"
                                    title="Are you a service provider?"
                                    description="Put your skills in front of people nearby who are looking for exactly what you do."
                                />

                                <ul className="mt-8 space-y-3">
                                    {PROVIDER_PERKS.map((perk) => (
                                        <li key={perk} className="flex items-start gap-3 text-sm">
                                            <Check
                                                className="mt-0.5 size-4 shrink-0 text-primary"
                                                aria-hidden="true"
                                            />
                                            {perk}
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-8 flex flex-wrap gap-3">
                                    <Link to="/signup" className="btn btn-secondary">
                                        Join Betaservice
                                        <ArrowRight className="size-4" aria-hidden="true" />
                                    </Link>
                                    <Link
                                        to="/how-it-works"
                                        className="btn btn-ghost text-white hover:bg-white/10"
                                    >
                                        How it works
                                    </Link>
                                </div>
                            </div>

                            <div className="relative h-64 lg:h-auto">
                                <img
                                    src={IMAGES.provider}
                                    alt="An electrician working on wiring indoors"
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 size-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
