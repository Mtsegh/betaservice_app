import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <div className="mx-auto flex min-h-[60vh] w-full max-w-7xl flex-col justify-center px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                Error 404
            </p>

            <h1 className="mt-4 max-w-2xl text-[2.25rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                This page does not exist
            </h1>

            <p className="mt-4 max-w-lg text-base leading-7 text-base-content/70">
                The page you are looking for may have been moved, or the link may be out of date. Start again from the
                home page, or search for a provider near you.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link to="/" className="btn btn-secondary">
                    Back to home
                </Link>
                <Link
                    to="/providers"
                    className="text-sm font-semibold text-primary hover:underline hover:underline-offset-4"
                >
                    Browse services
                </Link>
            </div>
        </div>
    );
}
