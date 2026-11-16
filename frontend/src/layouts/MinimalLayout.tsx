import { Outlet } from "react-router-dom";

export default function MinimalLayout() {
    return (
        <main id="main-content" tabIndex={-1} className="min-h-dvh focus:outline-none">
            <Outlet />
        </main>
    );
}