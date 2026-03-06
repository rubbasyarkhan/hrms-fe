import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Building2, LogOut, Users, Menu, X, UserCheck } from 'lucide-react';

const Layout = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const closeSidebar = () => setIsSidebarOpen(false);
    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

    return (
        <div className="app-container">
            <header className="mobile-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src="/src/assets/logo/logo.png" alt="Logo" style={{ height: '2.5rem' }} />
                    <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary)' }}>HRMS</span>
                </div>
                <button onClick={toggleSidebar} style={{ background: 'none', border: 'none', color: 'var(--text-main)', padding: '0.5rem' }}>
                    {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </header>

            {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>}

            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div style={{ padding: '0 1rem', marginBottom: '1rem' }} className="sidebar-logo">
                    <img src="/src/assets/logo/logo.png" alt="SimpleHRMS" style={{ height: '8rem', display: 'block', margin: '0 auto' }} />
                </div>

                <nav style={{ flex: 1 }} onClick={closeSidebar}>
                    <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                        <LayoutDashboard size={20} /> Dashboard
                    </NavLink>
                    <NavLink to="/organizations" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                        <Building2 size={20} /> Organizations
                    </NavLink>
                    <NavLink to="/candidates" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                        <Users size={20} /> All Candidates
                    </NavLink>
                    <NavLink to="/employees" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                        <UserCheck size={20} /> Employees
                    </NavLink>
                </nav>

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', padding: '0 1rem' }}>
                        <div style={{ background: '#e2e8f0', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#64748b' }}>
                            {user?.email[0].toUpperCase()}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <p style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0, textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.email}</p>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>Administrator</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="nav-link" style={{ width: '100%', border: 'none', background: 'none' }}>
                        <LogOut size={20} /> Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
