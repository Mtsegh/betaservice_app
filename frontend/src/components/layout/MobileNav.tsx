import { Menu, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useClickOutside } from "@/hooks/useClickOutside";
import type { NavigationItem } from "@/components/layout/navigation.types";

type MobileNavProps = {
    items: NavigationItem[];
    isOpen: boolean;
    onToggle: () => void;
    onClose: () => void;
};

export default function MobileNav({ items, isOpen, onToggle, onClose }: MobileNavProps) {
    const mobileNavRef = useClickOutside<HTMLDivElement>(onClose, isOpen);

    return (
        <div className="flex md:hidden" ref={mobileNavRef}>
            <button
                type="button"
                onClick={onToggle}
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {isOpen && (
                <nav
                    id="mobile-navigation"
                    className="md:hidden flex flex-col gap-5 absolute top-20 left-0 w-full bg-base-100 h-fit border-b border-base-300 rounded-b-xl shadow-2xl px-5 py-6 z-100 sm:px-8"
                    aria-label="Mobile navigation"
                >
                    <div className="flex flex-col gap-5">
                        {items.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                onClick={onClose}
                                className={({ isActive }) =>
                                    `border-b-2 w-fit border-transparent pb-1 font-semibold ${isActive ? "border-secondary" : "hover:border-secondary"}`
                                }
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </div>
                    <div className='flex flex-col flex-1 gap-2 justify-end'>
                        <NavLink to={"/login"} onClick={onClose} className='btn w-full'>Login</NavLink>
                        <NavLink to={"/signup"} onClick={onClose} className='btn btn-secondary w-full'>Signup</NavLink>
                    </div>
                </nav>
            )}
        </div>
    );
}
