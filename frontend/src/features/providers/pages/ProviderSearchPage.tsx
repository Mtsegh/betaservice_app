import { useSearchParams } from "react-router-dom";
import { MapPin, Search } from "lucide-react";
import { useProviderSearch } from "../hooks/useProviderSearch";
import ProviderSearchForm, { type ProviderSearchValues } from "../components/ProviderSearchForm";
import ProviderList from "../components/ProviderList";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeader from "@/components/ui/SectionHeader";

export default function ProviderSearchPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    const serviceParam = searchParams.get("service");
    const stateParam = searchParams.get("state");
    const lgaParam = searchParams.get("lga");
    const townParam = searchParams.get("town");
    const pageParam = Number(searchParams.get("page") ?? 1);

    const service = serviceParam ? Number(serviceParam) : 0;
    const state = stateParam ?? "";
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

    const { data, isPending, isError, refetch } = useProviderSearch({
        service,
        state,
        lga: lgaParam ?? undefined,
        town: townParam ?? undefined,
        page,
    });

    const handleSearch = (values: ProviderSearchValues) => {
        const next = new URLSearchParams();
        next.set("service", String(values.service));
        next.set("state", values.state);
        if (values.lga) next.set("lga", values.lga);
        if (values.town) next.set("town", values.town);
        setSearchParams(next, { replace: true });
    };

    const handlePageChange = (nextPage: number) => {
        const next = new URLSearchParams();
        next.set("service", String(service));
        next.set("state", state);
        if (lgaParam) next.set("lga", lgaParam);
        if (townParam) next.set("town", townParam);
        next.set("page", String(nextPage));
        setSearchParams(next, { replace: true });
    };

    const hasQuery = service > 0 && state.length > 0;

    return (
        <div className="bg-base-100">
            <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                <SectionHeader
                    as="h1"
                    eyebrow="Find a provider"
                    title="Search local service providers"
                    description="Pick a service and where you are. Every result shows what the provider does, the area they cover and how customers rate them."
                />

                <div className="mt-12 grid gap-12 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start lg:gap-16">
                    <aside className="lg:sticky lg:top-28">
                        <div className="border-t border-base-300 pt-6">
                            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                                Search filters
                            </h2>
                            <div className="mt-6">
                                <ProviderSearchForm
                                    initial={{
                                        service: serviceParam ?? undefined,
                                        state: stateParam ?? undefined,
                                        lga: lgaParam ?? undefined,
                                        town: townParam ?? undefined,
                                    }}
                                    onSearch={handleSearch}
                                />
                            </div>
                        </div>

                        <p className="mt-4 px-1 text-xs leading-6 text-base-content/50">
                            No account needed to browse. Contact details appear on each profile.
                        </p>
                    </aside>

                    <section>
                        {!hasQuery ? (
                            <EmptyState
                                icon={<MapPin className="size-5" />}
                                title="Start with a service and a state"
                                description="Providers appear here once you choose what you need and where you are. You can narrow it down by local government or town."
                            />
                        ) : isPending ? (
                            <div role="status" aria-live="polite">
                                <span className="sr-only">Finding providers near you...</span>
                                <div className="h-8 w-28 animate-pulse rounded-full bg-base-200" />
                                <div className="mt-8 divide-y divide-base-300 border-y border-base-300">
                                    {[0, 1, 2, 3].map((key) => (
                                        <div key={key} className="flex items-start gap-4 py-6 sm:gap-6 sm:py-7">
                                            <div className="size-12 shrink-0 animate-pulse rounded-xl bg-base-200 sm:size-18 sm:rounded-2xl" />
                                            <div className="flex-1 space-y-3 pt-1">
                                                <div className="h-4 w-44 animate-pulse rounded-full bg-base-200" />
                                                <div className="h-3 w-60 animate-pulse rounded-full bg-base-200" />
                                                <div className="h-3 w-36 animate-pulse rounded-full bg-base-200" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : isError ? (
                            <ErrorState
                                title="We could not load providers"
                                description="Something went wrong while searching for providers. Please try again."
                                onRetry={() => refetch()}
                            />
                        ) : data ? (
                            data.results.length > 0 ? (
                                <>
                                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-6">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                                                Results
                                            </p>
                                            <p className="mt-2 flex items-baseline gap-2">
                                                <span className="text-4xl font-extrabold tabular-nums tracking-tight">
                                                    {data.count}
                                                </span>
                                                <span className="text-sm text-base-content/60">
                                                    {data.count === 1 ? "provider" : "providers"}
                                                </span>
                                            </p>
                                        </div>
                                        <p className="text-sm text-base-content/50">Page {page}</p>
                                    </div>

                                    <ProviderList providers={data.results} />

                                    <nav
                                        className="mt-8 flex items-center justify-between gap-4"
                                        aria-label="Search results pages"
                                    >
                                        <button
                                            type="button"
                                            className="btn btn-outline btn-sm"
                                            disabled={page <= 1}
                                            onClick={() => handlePageChange(page - 1)}
                                        >
                                            Previous
                                        </button>
                                        <span className="text-sm text-base-content/50">Page {page}</span>
                                        <button
                                            type="button"
                                            className="btn btn-outline btn-sm"
                                            disabled={!data.next}
                                            onClick={() => handlePageChange(page + 1)}
                                        >
                                            Next
                                        </button>
                                    </nav>
                                </>
                            ) : (
                                <EmptyState
                                    icon={<Search className="size-5" />}
                                    title="No providers found"
                                    description="No provider matches this service in that location yet. Change the filters to try a nearby town, a wider area or a different service."
                                />
                            )
                        ) : null}
                    </section>
                </div>
            </div>
        </div>
    );
}
