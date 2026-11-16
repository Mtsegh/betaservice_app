import logo from "@/assets/image.svg";
import { useProfile } from "@/features/profile/hooks/useProfile";
import AuthedNavbar from "./AuthedNavbar";
import Navbar from "./Navbar";

/**
 * Shown while the session probe is in flight. It mirrors the public header so the
 * page does not jump, but it renders no auth controls, so a signed-in visitor never
 * sees Login/Signup flash before the account menu appears.
 */
function NavbarPlaceholder() {
    return (
        <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                <span className="flex shrink-0 items-center">
                    <img src={logo} alt="Betaservice" className="h-8 w-auto lg:h-9 xl:h-10" />
                </span>
                <span className="size-9 animate-pulse rounded-full bg-base-200" aria-hidden="true" />
            </div>
        </header>
    );
}

/** The header for public pages: account chrome when signed in, Login/Signup otherwise. */
export default function SiteNavbar() {
    const { user, isPending } = useProfile();

    if (isPending) return <NavbarPlaceholder />;
    return user ? <AuthedNavbar /> : <Navbar />;
}
