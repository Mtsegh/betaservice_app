import { NavLink } from "react-router-dom";
import type { NavigationItem } from "@/components/layout/navigation.types";

type NavLinksProps = {
    items: NavigationItem[];
    className?: string;
};

export default function NavLinks({ items, className = "" }: NavLinksProps) {
    return (
        <nav className={className} aria-label="Main navigation">
            {items.map((item) => (
                <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                        `border-b-2 border-transparent whitespace-nowrap hover:border-secondary ${isActive ? "border-secondary" : ""}`
                    }
                >
                    {item.label}
                </NavLink>
            ))}
        </nav>
    );
}
