import { useState, useEffect, useRef } from 'react';
import logo from '@/assets/image.svg'
import { NavLink } from 'react-router-dom';
import NavLinks from './NavLinks';
import type { NavigationItem } from './navigation.types';
import MobileNav from './MobileNav';


export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [isNavbarVisible, setIsNavbarVisible] = useState(true);
    const lastScrollY = useRef(0);

    useEffect(() => {
        function handleScroll() {
            const currentScrollY = window.scrollY;
            const delta = currentScrollY - lastScrollY.current;

            if (Math.abs(delta) < 4) return;

            const isScrollingUp = delta < 0;
            const isNearTop = currentScrollY < 80;
            const shouldShowNavbar = isNearTop || isScrollingUp;

            setIsNavbarVisible((previous) =>
                previous === shouldShowNavbar ? previous : shouldShowNavbar,
            );

            if (!shouldShowNavbar && menuOpen) {
                setMenuOpen(false);
            }

            lastScrollY.current = currentScrollY;
        }

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [menuOpen]);

    const nav_links: NavigationItem[] = [
        {'label': 'Home', 'to': '/'},
        {'label': 'How It Works', 'to': '/how-it-works'},
        {'label': 'Services', 'to': '/providers'},
        {'label': 'For Providers', 'to': '/signup'},
        {'label': 'About us', 'to': '/about-us'},
        {'label': 'Contact', 'to': '/contact'},
    ]


    return (
        <header className={`sticky top-0 z-50 border-b border-base-300 bg-base-100 transition-transform ${isNavbarVisible ? 'translate-y-0' : '-translate-y-full'}`}>
            <div className="mx-auto grid h-20 w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-5 sm:px-8 lg:gap-6 lg:px-12">
                <div className="flex items-center justify-self-start">
                    <img src={logo} alt="Betaservice" className="h-8 w-auto lg:h-9 xl:h-10"/>
                </div>
                {/* large screen navigation */}
                <div className='flex justify-self-center'>
                    <NavLinks
                        className='hidden items-center gap-3 whitespace-nowrap text-[13px] font-semibold text-base-content md:flex lg:gap-5 lg:text-sm xl:gap-6 xl:text-[15px]'
                        items={nav_links}
                    />
                </div>
                <div className='flex items-center justify-end gap-2 justify-self-end'>
                    <div className='hidden items-center gap-2 md:flex'>
                        <NavLink to={"/login"} className='btn btn-ghost btn-sm shrink-0 whitespace-nowrap lg:btn-md'>Login</NavLink>
                        <NavLink to={"/signup"} className='btn btn-secondary btn-sm shrink-0 whitespace-nowrap lg:btn-md'>Signup</NavLink>
                    </div>
                    {/* small screen navigation */}
                    <MobileNav items={nav_links} isOpen={menuOpen} onToggle={() => setMenuOpen((prev) => !prev)} onClose={() => setMenuOpen(false)}/>

                </div>

            </div>
        </header>
    )
}


