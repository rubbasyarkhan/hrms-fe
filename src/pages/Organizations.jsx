import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Plus, Building2, Eye, Briefcase } from 'lucide-react';

const Organizations = () => {
    const [orgs, setOrgs] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ clientName: '', companyName: '' });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        fetchOrganizations();
    }, []);

    const fetchOrganizations = async () => {
        try {
            const [orgsRes, jobsRes] = await Promise.all([
                api.get('/organizations'),
                api.get('/jobs')
            ]);
            setOrgs(orgsRes.data.data || orgsRes.data);
            setJobs(jobsRes.data.data || jobsRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.clientName.trim()) {
            newErrors.clientName = 'Client name is required';
        }
        if (!formData.companyName.trim()) {
            newErrors.companyName = 'Company name is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            return;
        }
        try {
            await api.post('/organizations', formData);
            setShowModal(false);
            setFormData({ clientName: '', companyName: '' });
            setErrors({});
            fetchOrganizations();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Organizations</h1>
                    <p style={{ color: '#64748b' }}>Manage all companies and clients</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={18} /> Add Organization
                </button>
            </div>

            {loading ? (
                <p>Loading organizations...</p>
            ) : (
                <div className="grid">
                    {orgs.map(org => (
                        <div key={org._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: '#f1f5f9', p: '0.75rem', borderRadius: '10px' }}>
                                    <Building2 size={24} color="#4f46e5" />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0 }}>{org.companyName}</h3>
                                    <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Client: {org.clientName}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6366f1', fontSize: '0.875rem', fontWeight: 500 }}>
                                <Briefcase size={16} />
                                <span>{jobs.filter(job => (typeof job.organization === 'object' ? job.organization?._id : job.organization) === org._id).length} Active Jobs</span>
                            </div>
                            <Link to={`/organizations/${org._id}`} className="btn btn-outline" style={{ justifyContent: 'center', marginTop: 'auto' }}>
                                <Eye size={18} /> View Organization
                            </Link>
                        </div>
                    ))}
                    {orgs.length === 0 && <p>No organizations found. Click "Add Organization" to get started.</p>}
                </div>
            )}

            {showModal && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <h2 style={{ marginBottom: '1.5rem' }}>Add New Organization</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Client Name <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    value={formData.clientName}
                                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                                    style={errors.clientName ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.clientName && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.clientName}</p>}
                            </div>
                            <div className="form-group">
                                <label>Company Name <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    value={formData.companyName}
                                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                    style={errors.companyName ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.companyName && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.companyName}</p>}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowModal(false); setErrors({}); setFormData({ clientName: '', companyName: '' }); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Organizations;
