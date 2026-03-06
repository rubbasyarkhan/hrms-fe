import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { UserPlus, Search, Building2, Calendar, Mail, Trash2, Eye, Pencil } from 'lucide-react';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [deptFilter, setDeptFilter] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [empRes, deptRes] = await Promise.all([
                    api.get('/employees'),
                    api.get('/departments'),
                ]);
                setEmployees(empRes.data.data || []);
                setDepartments(deptRes.data.data || []);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this employee?')) return;
        try {
            await api.delete(`/employees/${id}`);
            setEmployees(prev => prev.filter(emp => emp._id !== id));
        } catch (err) {
            console.error(err);
            alert('Failed to delete employee.');
        }
    };

    const filtered = employees.filter(emp => {
        const q = searchTerm.toLowerCase();
        const matchSearch = !searchTerm || emp.name.toLowerCase().includes(q) || emp.email.toLowerCase().includes(q) || (emp.cnic || '').includes(q);
        const matchDept = !deptFilter || emp.department?._id === deptFilter;
        return matchSearch && matchDept;
    });

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Loading employees…</p>
            </div>
        </div>
    );

    return (
        <div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>Employees</h1>
                    <p style={{ color: 'var(--text-muted)' }}>{employees.length} total employee{employees.length !== 1 ? 's' : ''} registered</p>
                </div>
                <button
                    id="add-employee-btn"
                    className="btn btn-primary"
                    onClick={() => navigate('/employees/new')}
                    style={{ fontSize: '0.9rem' }}
                >
                    <UserPlus size={18} /> Add Employee
                </button>
            </div>

            {/* Filters */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '1rem', background: '#fff', padding: '1.25rem 1.5rem', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: '1.5rem', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input
                        id="employee-search"
                        type="text"
                        placeholder="Search by name, email or CNIC…"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        style={{ paddingLeft: '2.5rem', marginTop: 0 }}
                    />
                </div>
                <select
                    id="employee-dept-filter"
                    value={deptFilter}
                    onChange={e => setDeptFilter(e.target.value)}
                    style={{ marginTop: 0, minWidth: '200px' }}
                >
                    <option value="">Department: All</option>
                    {departments.map(d => (
                        <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                </select>
                {(searchTerm || deptFilter) && (
                    <button className="btn btn-outline" onClick={() => { setSearchTerm(''); setDeptFilter(''); }} style={{ padding: '0.6rem 1rem' }}>
                        Clear
                    </button>
                )}
            </div>

            {/* Table */}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Contact</th>
                            <th>Org & Dept</th>
                            <th>Joining Date</th>
                            <th>CNIC</th>
                            <th style={{ textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(emp => (
                            <tr
                                key={emp._id}
                                className="row-hover"
                                style={{ cursor: 'pointer' }}
                                onClick={() => navigate(`/employees/${emp._id}`)}
                            >
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{
                                            width: '38px', height: '38px', borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: '#fff', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0,
                                            overflow: 'hidden'
                                        }}>
                                            {emp && (emp.profilePicture || emp.name) ? (
                                                emp.profilePicture ? (
                                                    <img src={emp.profilePicture} alt={emp.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : emp.name[0].toUpperCase()
                                            ) : 'U'}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 600 }}>{emp.name}</p>
                                            {emp.fatherName && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>S/O {emp.fatherName}</p>}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem' }}>
                                        <Mail size={13} style={{ color: 'var(--text-muted)' }} /> {emp.email}
                                    </p>
                                    {emp.homePhone && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{emp.homePhone}</p>}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        {emp.organization && (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#f1f5f9', color: '#475569', padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>
                                                <Building2 size={11} /> {emp.organization.companyName}
                                            </span>
                                        )}
                                        {emp.department ? (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#ede9fe', color: '#5b21b6', padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>
                                                {emp.department.name}
                                            </span>
                                        ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No Dept</span>}
                                    </div>
                                </td>
                                <td>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem' }}>
                                        <Calendar size={13} style={{ color: 'var(--text-muted)' }} /> {formatDate(emp.joiningDate)}
                                    </span>
                                </td>
                                <td style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{emp.cnic || '—'}</td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                        <button
                                            title="View"
                                            onClick={e => { e.stopPropagation(); navigate(`/employees/${emp._id}`); }}
                                            style={{ background: '#ede9fe', border: 'none', borderRadius: '8px', padding: '0.45rem', color: '#5b21b6', display: 'flex', cursor: 'pointer' }}
                                        >
                                            <Eye size={15} />
                                        </button>
                                        <button
                                            title="Edit"
                                            onClick={e => { e.stopPropagation(); navigate(`/employees/${emp._id}/edit`); }}
                                            style={{ background: '#fef3c7', border: 'none', borderRadius: '8px', padding: '0.45rem', color: '#d97706', display: 'flex', cursor: 'pointer' }}
                                        >
                                            <Pencil size={15} />
                                        </button>
                                        <button
                                            title="Delete"
                                            onClick={e => handleDelete(emp._id, e)}
                                            style={{ background: '#fee2e2', border: 'none', borderRadius: '8px', padding: '0.45rem', color: '#dc2626', display: 'flex', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                    {employees.length === 0 ? 'No employees yet. Click "Add Employee" to get started.' : 'No employees match your filters.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EmployeeList;
