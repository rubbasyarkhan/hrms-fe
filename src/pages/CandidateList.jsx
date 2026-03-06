import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Mail, Phone, Building2, Briefcase } from 'lucide-react';

const CandidateList = () => {
    const [candidates, setCandidates] = useState([]);
    const navigate = useNavigate();
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [orgFilter, setOrgFilter] = useState('');
    const [jobFilter, setJobFilter] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [candRes, orgsRes] = await Promise.all([
                    api.get('/candidates'),
                    api.get('/organizations')
                ]);
                setCandidates(candRes.data.data || candRes.data);
                setOrganizations(orgsRes.data.data || orgsRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete this candidate?')) {
            try {
                await api.delete(`/candidates/${id}`);
                setCandidates(candidates.filter(c => c._id !== id));
            } catch (err) {
                console.error(err);
            }
        }
    };

    const filteredCandidates = candidates.filter(cand => {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = cand.fullName.toLowerCase().includes(searchLower) ||
            cand.email.toLowerCase().includes(searchLower) ||
            (cand.job?.jobTitle || '').toLowerCase().includes(searchLower);
        const matchesStatus = statusFilter === '' || cand.status === statusFilter;
        const matchesOrg = orgFilter === '' || cand.organization?._id === orgFilter;
        const matchesJob = jobFilter === '' || (cand.job?.jobTitle === jobFilter);
        return matchesSearch && matchesStatus && matchesOrg && matchesJob;
    });

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('');
        setOrgFilter('');
        setJobFilter('');
    };

    if (loading) return <p>Loading...</p>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>All Candidates / Employees</h1>
                <p style={{ color: '#64748b' }}>A complete list of all personnel across all companies</p>
            </div>

            <div className="filter-container" style={{
                display: 'grid',
                gap: '1rem',
                marginBottom: '2rem',
                background: '#fff',
                padding: '1.5rem',
                borderRadius: '12px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                    <input
                        type="text"
                        placeholder="Search by name, email or job title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="form-group" style={{ marginBottom: 0, minWidth: '160px' }}>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="">Status: All</option>
                        <option value="Candidate">Candidate</option>
                        <option value="Employee">Employee</option>
                    </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0, minWidth: '200px' }}>
                    <select value={orgFilter} onChange={(e) => setOrgFilter(e.target.value)}>
                        <option value="">Organization: All</option>
                        {organizations.map(org => (
                            <option key={org._id} value={org._id}>{org.companyName}</option>
                        ))}
                    </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0, minWidth: '180px' }}>
                    <select value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
                        <option value="">Job: All</option>
                        {[...new Set(candidates.map(c => c.job?.jobTitle).filter(Boolean))].sort().map(title => (
                            <option key={title} value={title}>{title}</option>
                        ))}
                    </select>
                </div>
                {(searchTerm || statusFilter || orgFilter || jobFilter) && (
                    <button
                        onClick={clearFilters}
                        className="btn btn-outline"
                        style={{ height: 'fit-content', padding: '0.6rem 1rem' }}
                    >
                        Clear
                    </button>
                )}
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Contact</th>
                            <th>Job & Company</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredCandidates.map(cand => (
                            <tr
                                key={cand._id}
                                onClick={() => navigate(`/candidates/${cand._id}`)}
                                style={{ cursor: 'pointer' }}
                                className="row-hover"
                            >
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        {cand.profilePicture ? (
                                            <img src={cand.profilePicture} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                {cand.fullName ? cand.fullName[0] : 'U'}
                                            </div>
                                        )}
                                        <div>
                                            <p style={{ fontWeight: 600 }}>{cand.fullName}</p>
                                            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Exp: {cand.experience}</p>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem' }}><Mail size={14} /> {cand.email}</p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', marginTop: '0.25rem' }}><Phone size={14} /> {cand.phoneNumber}</p>
                                </td>
                                <td>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 500 }}><Briefcase size={14} /> {cand.job?.jobTitle}</p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}><Building2 size={14} /> {cand.organization?.companyName}</p>
                                </td>
                                <td>
                                    <span className={`badge badge-${cand.status.toLowerCase()}`}>{cand.status}</span>
                                </td>
                                <td>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(cand._id);
                                        }}
                                        style={{ background: 'none', border: 'none', color: '#ef4444', padding: '0.5rem' }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredCandidates.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>No records match your filters.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CandidateList;
