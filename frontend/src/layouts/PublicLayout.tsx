import Footer from '@/components/layout/footer'
import SiteNavbar from '@/components/layout/SiteNavbar'
import { Outlet } from 'react-router-dom'


export default function PublicLayout() {
    return (
        <div className="flex min-h-dvh flex-col">
            <SiteNavbar />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}
