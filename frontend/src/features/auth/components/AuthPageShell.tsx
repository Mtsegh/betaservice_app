import type { ReactNode } from "react";
import { BadgeCheck, MapPin, MessageCircle } from "lucide-react";

type AuthPageShellProps = {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
};

const TRUST_POINTS = [
  { icon: BadgeCheck, text: "Verification is shown on every provider profile" },
  { icon: MapPin, text: "Search by state, local government or town" },
  { icon: MessageCircle, text: "Contact providers directly, no middleman" },
];

/**
 * Every account screen shares one frame: the form in a single narrow column
 * on the left, and an ink panel carrying the promise on the right. The panel
 * repeats the site's own trust points, so signing in never feels like leaving
 * the product.
 */
export default function AuthPageShell({
  eyebrow = "Your account",
  title,
  description,
  children,
  footer,
}: AuthPageShellProps) {
  return (
    <div className="bg-base-100">
      <div className="mx-auto grid w-full max-w-7xl lg:min-h-[42rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
        <div className="flex items-start justify-center px-5 py-14 sm:px-8 lg:items-center lg:py-20 lg:pr-16">
          <div className="w-full max-w-md">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
              <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
              {eyebrow}
            </p>

            <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.1] tracking-tight sm:text-4xl">
              {title}
            </h1>

            <p className="mt-3 text-base leading-7 text-base-content/70">{description}</p>

            <div className="mt-8">{children}</div>

            {footer ? (
              <div className="mt-8 border-t border-base-300 pt-6 text-sm text-base-content/60">{footer}</div>
            ) : null}
          </div>
        </div>

        <aside className="hidden bg-neutral p-12 text-neutral-content lg:flex lg:flex-col lg:justify-between xl:p-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Betaservice</p>
            <p className="mt-6 text-3xl font-bold leading-[1.15] tracking-tight xl:text-[2.5rem]">
              Local help, without the guesswork.
            </p>
            <p className="mt-4 max-w-xs text-sm leading-7 text-white/70">
              Search by service and location, see who is verified, and contact the provider directly.
            </p>
          </div>

          <ul className="mt-12 space-y-4 border-t border-white/15 pt-8">
            {TRUST_POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm leading-6 text-white/80">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
