import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Building2, Users, Briefcase, UserCheck } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [orgStatsRes, jobStatsRes, candStatsRes, empRes] = await Promise.all([
                api.get('/organizations/stats'),
                api.get('/jobs/stats'),
                api.get('/candidates/stats'),
                api.get('/employees?limit=4') // Get some recent employees
            ]);
            setStats({
                organizations: orgStatsRes.data.data,
                jobs: jobStatsRes.data.data,
                candidates: candStatsRes.data.data,
                recentEmployees: empRes.data.data?.slice(0, 4) || []
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <p>Loading dashboard...</p>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Dashboard</h1>
                <p style={{ color: '#64748b' }}>Overview of your HRMS system</p>
            </div>

            {/* Statistics Cards */}
            {stats && (
                <div className="grid" style={{ marginBottom: '3rem' }}>
                    <div className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ background: '#eff6ff', padding: '0.75rem', borderRadius: '10px' }}>
                                <Building2 size={24} color="#3b82f6" />
                            </div>
                            <div>
                                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>Organizations</p>
                                <h2 style={{ margin: '0.25rem 0 0 0' }}>{stats.organizations.total}</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ background: '#f0fdf4', padding: '0.75rem', borderRadius: '10px' }}>
                                <Briefcase size={24} color="#10b981" />
                            </div>
                            <div>
                                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>Total Jobs</p>
                                <h2 style={{ margin: '0.25rem 0 0 0' }}>{stats.jobs.total}</h2>
                                <p style={{ fontSize: '0.75rem', color: '#10b981', margin: '0.25rem 0 0 0' }}>{stats.jobs.open} Open</p>
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ background: '#fef3c7', padding: '0.75rem', borderRadius: '10px' }}>
                                <Users size={24} color="#f59e0b" />
                            </div>
                            <div>
                                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>Candidates</p>
                                <h2 style={{ margin: '0.25rem 0 0 0' }}>{stats.candidates.byStatus.candidates}</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ background: '#fae8ff', padding: '0.75rem', borderRadius: '10px' }}>
                                <UserCheck size={24} color="#a855f7" />
                            </div>
                            <div>
                                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>Employees</p>
                                <h2 style={{ margin: '0.25rem 0 0 0' }}>{stats.candidates.byStatus.employees}</h2>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Employees */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Recent Recruits</h2>
                    <button className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} onClick={() => navigate('/employees')}>View All</button>
                </div>
                {stats?.recentEmployees && stats.recentEmployees.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '2rem' }}>
                        {stats.recentEmployees.map(emp => (
                            <div
                                key={emp._id}
                                onClick={() => navigate(`/employees/${emp._id}`)}
                                style={{
                                    padding: '1.5rem',
                                    background: '#f8fafc',
                                    borderRadius: '16px',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    border: '1px solid var(--border)',
                                    transition: 'all 0.2s'
                                }}
                                className="row-hover"
                            >
                                <div style={{
                                    width: '80px', height: '80px', borderRadius: '50%',
                                    margin: '0 auto 1rem', overflow: 'hidden',
                                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#fff', fontWeight: 700, fontSize: '1.5rem',
                                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                                }}>
                                    {emp.profilePicture ? (
                                        <img src={emp.profilePicture} alt={emp.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : emp.name[0].toUpperCase()}
                                </div>
                                <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-main)' }}>{emp.name}</h4>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>{emp.department?.name || 'General Staff'}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No recent employees found.</p>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
