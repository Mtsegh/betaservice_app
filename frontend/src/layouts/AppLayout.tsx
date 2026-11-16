import { Outlet } from "react-router-dom";
import AuthedNavbar from "@/components/layout/AuthedNavbar";
import Footer from "@/components/layout/footer";

export default function AppLayout() {
    return (
        <div className="flex min-h-dvh flex-col">
            <AuthedNavbar />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
