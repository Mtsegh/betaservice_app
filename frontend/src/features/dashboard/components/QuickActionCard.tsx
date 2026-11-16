import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

type QuickActionCardProps = {
    to: string;
    title: string;
    description: string;
};

export default function QuickActionCard({ to, title, description }: QuickActionCardProps) {
    return (
        <Link
            to={to}
            className="group flex items-center justify-between gap-6 border-b border-base-300 py-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
            <span className="min-w-0">
                <span className="block font-semibold">{title}</span>
                <span className="mt-1 block text-sm leading-6 text-base-content/60">{description}</span>
            </span>
            <ArrowUpRight
                className="size-4 shrink-0 text-base-content/30 transition-colors group-hover:text-secondary"
                aria-hidden="true"
            />
        </Link>
    );
}
