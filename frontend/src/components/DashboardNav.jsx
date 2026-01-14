import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/header.css';

const DashboardNav = () => {
    const location = useLocation();
    const isAuthPage = ['/auth', '/'].includes(location.pathname);

    return (
        <header className="header">
            <div className="container header-content">
                <Link to="/dashboard" className="logo">
                    <span>🌿</span> CalmPath
                </Link>

                <nav className="nav-links">
                    {!isAuthPage && (
                        <>
                            <Link
                                to="/dashboard"
                                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                to="/routine"
                                className={`nav-link ${location.pathname === '/routine' ? 'active' : ''}`}
                            >
                                Routine
                            </Link>
                            <Link
                                to="/calm"
                                className={`nav-link ${location.pathname === '/calm' ? 'active' : ''}`}
                            >
                                Calm Zone
                            </Link>
                            <Link
                                to="/places"
                                className={`nav-link ${location.pathname === '/places' ? 'active' : ''}`}
                            >
                                Safe Places
                            </Link>
                        </>
                    )}

                    {!isAuthPage ? (
                        <Link to="/auth" className="nav-link">Logout</Link>
                    ) : (
                        <Link to="/auth" className="nav-link">Login / Sign Up</Link>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default DashboardNav;
