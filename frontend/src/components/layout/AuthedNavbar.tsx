import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDown, BadgeCheck, KeyRound, LayoutDashboard, LogOut, MapPin, Menu as MenuIcon, UserRound, X } from "lucide-react";
import logo from "@/assets/image.svg";
import ProfileAvatar from "@/features/profile/components/ProfileAvatar";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useLogout } from "@/features/auth/hooks/useAccountActions";
import { useClickOutside } from "@/hooks/useClickOutside";
import type { NavigationItem } from "./navigation.types";
import NavLinks from "./NavLinks";

const NAV_ITEMS: NavigationItem[] = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Your profile", to: "/profile" },
];

const customerItems = [...NAV_ITEMS, { label: "Nearby", to: "/nearby" }];

export default function AuthedNavbar() {
    const { user, profile } = useProfile();
    const isProvider = profile?.account_type === "provider";
    const logout = useLogout();

    const navItems = isProvider
        ? [...NAV_ITEMS, { label: "Verification", to: "/verification" }]
        : customerItems;

    const [menuOpen, setMenuOpen] = useState(false);
    const mobileNavRef = useClickOutside<HTMLDivElement>(() => setMenuOpen(false), menuOpen);

    const firstName = user?.first_name ?? "";
    const lastName = user?.last_name ?? "";
    const fullName = [firstName, lastName].filter(Boolean).join(" ") || user?.email || "Account";
    const roleLabel = profile?.account_type === "provider" ? "Provider" : "Customer";

    const handleLogout = () => logout.mutate();

    return (
        <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                <Link to="/dashboard" className="flex shrink-0 items-center" aria-label="Betaservice dashboard">
                    <img src={logo} alt="Betaservice" className="h-8 w-auto lg:h-9" />
                </Link>

                <NavLinks items={navItems} className="hidden items-center gap-6 font-semibold md:flex" />

                <div className="hidden items-center gap-2 md:flex">
                    <Menu as="div" className="relative">
                        <MenuButton className="btn btn-ghost gap-2 px-2">
                            <ProfileAvatar photo={profile?.profile_photo} firstName={firstName} lastName={lastName} size="sm" />
                            <span className="flex flex-col items-start leading-tight">
                                <span className="text-sm font-medium">{fullName}</span>
                                <span className="text-xs text-base-content/50">{roleLabel}</span>
                            </span>
                            <ChevronDown className="size-4 text-base-content/50" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor="bottom end"
                            className="z-50 mt-2 w-56 origin-top-right rounded-xl border border-base-300 bg-base-100 p-1 shadow-lg transition focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
                        >
                            <MenuItem>
                                <Link
                                    to="/dashboard"
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm data-[focus]:bg-base-200"
                                >
                                    <LayoutDashboard className="size-4" />
                                    Dashboard
                                </Link>
                            </MenuItem>
                            <MenuItem>
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm data-[focus]:bg-base-200"
                                >
                                    <UserRound className="size-4" />
                                    Your profile
                                </Link>
                            </MenuItem>
                            {!isProvider && (
                                <MenuItem>
                                    <Link
                                        to="/nearby"
                                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm data-[focus]:bg-base-200"
                                    >
                                        <MapPin className="size-4" />
                                        Nearby
                                    </Link>
                                </MenuItem>
                            )}
                            <MenuItem>
                                <Link
                                    to="/verification"
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm data-[focus]:bg-base-200"
                                >
                                    <BadgeCheck className="size-4" />
                                    Verification
                                </Link>
                            </MenuItem>
                            <MenuItem>
                                <Link
                                    to="/change-password"
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm data-[focus]:bg-base-200"
                                >
                                    <KeyRound className="size-4" />
                                    Change password
                                </Link>
                            </MenuItem>
                            <div className="my-1 h-px bg-base-300" />
                            <MenuItem>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={logout.isPending}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-error data-[focus]:bg-base-200"
                                >
                                    <LogOut className="size-4" />
                                    {logout.isPending ? "Signing out..." : "Sign out"}
                                </button>
                            </MenuItem>
                        </MenuItems>
                    </Menu>
                </div>

                <div className="flex md:hidden" ref={mobileNavRef}>
                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={menuOpen}
                        aria-controls="authed-mobile-navigation"
                    >
                        {menuOpen ? <X size={24} /> : <MenuIcon size={24} />}
                    </button>

                    {menuOpen && (
                        <nav
                            id="authed-mobile-navigation"
                            aria-label="Dashboard navigation"
                            className="absolute left-0 top-20 flex w-full flex-col gap-5 border-b border-base-300 bg-base-100 px-5 py-6 sm:px-8 rounded-b-xl shadow-2xl"
                        >
                            <div className="flex items-center gap-3">
                                <ProfileAvatar photo={profile?.profile_photo} firstName={firstName} lastName={lastName} size="sm" />
                                <span className="flex flex-col leading-tight">
                                    <span className="font-medium">{fullName}</span>
                                    <span className="text-xs text-base-content/50">{roleLabel}</span>
                                </span>
                            </div>
                            <div className="flex flex-col gap-4">
                                {navItems.map((item) => (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        onClick={() => setMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `w-fit border-b-2 pb-1 font-semibold ${
                                                isActive ? "border-secondary" : "border-transparent"
                                            }`
                                        }
                                    >
                                        {item.label}
                                    </NavLink>
                                ))}
                                <NavLink
                                    to="/change-password"
                                    onClick={() => setMenuOpen(false)}
                                    className="w-fit border-b-2 border-transparent pb-1 font-semibold"
                                >
                                    Change password
                                </NavLink>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                disabled={logout.isPending}
                                className="btn btn-outline w-full"
                            >
                                <LogOut className="size-4" />
                                {logout.isPending ? "Signing out..." : "Sign out"}
                            </button>
                        </nav>
                    )}
                </div>
            </div>
        </header>
    );
}