export default function LoadingState({ label = "Loading your dashboard..." }: { label?: string }) {
    return (
        <div className="space-y-8" role="status" aria-live="polite">
            <span className="sr-only">{label}</span>

            <div className="flex items-center gap-4">
                <div className="size-20 animate-pulse rounded-full bg-base-200" />
                <div className="flex flex-1 flex-col gap-3">
                    <div className="h-3 w-32 animate-pulse rounded-full bg-base-200" />
                    <div className="h-7 w-56 max-w-full animate-pulse rounded-full bg-base-200" />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-base-300 pt-8 sm:grid-cols-4">
                {[0, 1, 2, 3].map((key) => (
                    <div key={key} className="space-y-3">
                        <div className="h-3 w-16 animate-pulse rounded-full bg-base-200" />
                        <div className="h-8 w-12 animate-pulse rounded-full bg-base-200" />
                    </div>
                ))}
            </div>

            <div className="max-w-md space-y-3 border-t border-base-300 pt-8">
                <div className="h-3 w-24 animate-pulse rounded-full bg-base-200" />
                <div className="h-3 w-full animate-pulse rounded-full bg-base-200" />
                <div className="h-3 w-4/5 animate-pulse rounded-full bg-base-200" />
            </div>
        </div>
    );
}
