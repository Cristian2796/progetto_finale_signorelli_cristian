import { Outlet, useLocation } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Sidebar from "../components/Sidebar";

export default function Layout() {
    const location = useLocation();
    const hideSidebar = location.pathname === '/register' || location.pathname === '/login';

    return (
        <div className="min-h-screen overflow-x-hidden bg-gray-900 text-white flex flex-col">
            <Header />
            <div className="flex flex-1 layout-content">
                {!hideSidebar && (
                    <div className="style-sidebar-filters">
                        <Sidebar />
                    </div>
                )}
                <div className={`style-main-content flex-1 ${hideSidebar ? 'full-width' : 'with-sidebar'}`}>
                    <Outlet />
                </div>
            </div>
            <Footer />
        </div>
    );

}