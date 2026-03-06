import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, Plus, Edit, Trash2, ArrowLeft, Filter } from 'lucide-react';

const OrganizationDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [org, setOrg] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [departments, setDepartments] = useState([]);
    const [filterDepartment, setFilterDepartment] = useState('');
    const [showJobModal, setShowJobModal] = useState(false);
    const [showEditOrgModal, setShowEditOrgModal] = useState(false);
    const [errors, setErrors] = useState({});
    const [jobFormData, setJobFormData] = useState({
        jobTitle: '',
        department: '',
        jobDescription: '',
        jobType: 'Full-Time',
        jobLocation: '',
        experienceRequired: '',
        salaryRange: '',
        organization: id
    });

    const [editOrgFormData, setEditOrgFormData] = useState({
        clientName: '',
        companyName: ''
    });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [orgRes, jobsRes, deptsRes] = await Promise.all([
                api.get(`/organizations/${id}`),
                api.get(`/jobs?organizationId=${id}`),
                api.get(`/departments?organizationId=${id}`)
            ]);
            setOrg(orgRes.data);
            setJobs(jobsRes.data.data || jobsRes.data);
            setDepartments(deptsRes.data.data || deptsRes.data);
            setEditOrgFormData({
                clientName: orgRes.data.clientName,
                companyName: orgRes.data.companyName
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteOrg = async () => {
        if (window.confirm('Are you sure you want to delete this organization? All linked jobs and candidates will be affected.')) {
            try {
                await api.delete(`/organizations/${id}`);
                navigate('/');
            } catch (err) {
                console.error(err);
            }
        }
    };

    const validateOrgForm = () => {
        const newErrors = {};
        if (!editOrgFormData.clientName.trim()) {
            newErrors.clientName = 'Client name is required';
        }
        if (!editOrgFormData.companyName.trim()) {
            newErrors.companyName = 'Company name is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleUpdateOrg = async (e) => {
        e.preventDefault();
        if (!validateOrgForm()) {
            return;
        }
        try {
            await api.put(`/organizations/${id}`, editOrgFormData);
            setShowEditOrgModal(false);
            setErrors({});
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const validateJobForm = () => {
        const newErrors = {};
        if (!jobFormData.jobTitle.trim()) {
            newErrors.jobTitle = 'Job title is required';
        }
        if (!jobFormData.department) {
            newErrors.department = 'Department is required';
        }
        if (!jobFormData.jobDescription.trim()) {
            newErrors.jobDescription = 'Job description is required';
        }
        if (!jobFormData.jobLocation.trim()) {
            newErrors.jobLocation = 'Location is required';
        }
        if (!jobFormData.experienceRequired.trim()) {
            newErrors.experienceRequired = 'Experience is required';
        }
        if (!jobFormData.salaryRange.trim()) {
            newErrors.salaryRange = 'Salary range is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleCreateJob = async (e) => {
        e.preventDefault();
        if (!validateJobForm()) {
            return;
        }
        try {
            await api.post('/jobs', jobFormData);
            setShowJobModal(false);
            setJobFormData({ ...jobFormData, jobTitle: '', department: '', jobDescription: '', jobLocation: '', experienceRequired: '', salaryRange: '' });
            setErrors({});
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <p>Loading...</p>;
    if (!org) return <p>Organization not found</p>;

    // Filter jobs based on selected department
    const filteredJobs = filterDepartment
        ? jobs.filter(job => {
            const jobDeptId = typeof job.department === 'object' ? job.department?._id : job.department;
            return jobDeptId === filterDepartment;
        })
        : jobs;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <button onClick={() => navigate('/')} className="btn btn-outline" style={{ marginBottom: '1rem', padding: '0.5rem 1rem' }}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </button>
                <div className="responsive-header">
                    <div>
                        <h1>{org.companyName}</h1>
                        <p style={{ color: '#64748b' }}>Client: {org.clientName}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" onClick={() => navigate(`/organizations/${id}/departments`, { state: { org } })}>Departments</button>
                        <button className="btn btn-outline" onClick={() => setShowEditOrgModal(true)}>
                            <Edit size={18} /> Edit
                        </button>
                        <button className="btn btn-danger" onClick={handleDeleteOrg}>
                            <Trash2 size={18} /> Delete
                        </button>
                    </div>
                </div>
            </div>

            <div className="responsive-header" style={{ marginTop: '3rem' }}>
                <h2 style={{ margin: 0 }}>Available Jobs</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', width: '100%', justifyContent: 'flex-start', maxWidth: '600px' }}>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
                        <select
                            value={filterDepartment}
                            onChange={(e) => setFilterDepartment(e.target.value)}
                            style={{ padding: '0.5rem' }}
                        >
                            <option value="">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept._id} value={dept._id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowJobModal(true)} style={{ whiteSpace: 'nowrap' }}>
                        <Plus size={18} /> Create Job
                    </button>
                </div>
            </div>

            <div className="grid" style={{ marginTop: '1.5rem' }}>
                {filteredJobs.map(job => (
                    <div key={job._id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', mb: '1rem' }}>
                            <h3 style={{ margin: 0 }}>{job.jobTitle}</h3>
                            <span className={`badge badge-${job.jobStatus.toLowerCase()}`}>{job.jobStatus}</span>
                        </div>
                        <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                            {(typeof job.department === 'object' ? job.department?.name : departments.find(d => d._id === job.department)?.name) || 'Unknown Dept'} • {job.jobType}
                        </p>
                        <p style={{ fontSize: '0.875rem', marginTop: '1rem', color: '#1e293b' }}>Loc: {job.jobLocation}</p>
                        <Link to={`/jobs/${job._id}`} className="btn btn-outline" style={{ width: '100%', marginTop: '1.5rem', justifyContent: 'center' }}>
                            View Details
                        </Link>
                    </div>
                ))}
                {filteredJobs.length === 0 && <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>No jobs found.</p>}
            </div>

            {showJobModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '600px' }}>
                        <h2>Create New Job</h2>
                        <form onSubmit={handleCreateJob}>
                            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Job Title <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={jobFormData.jobTitle}
                                        onChange={e => setJobFormData({ ...jobFormData, jobTitle: e.target.value })}
                                        style={errors.jobTitle ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.jobTitle && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.jobTitle}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Department <span style={{ color: '#ef4444' }}>*</span></label>
                                    <select
                                        value={jobFormData.department}
                                        onChange={e => setJobFormData({ ...jobFormData, department: e.target.value })}
                                        style={errors.department ? { borderColor: '#ef4444' } : {}}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(dept => (
                                            <option key={dept._id} value={dept._id}>{dept.name}</option>
                                        ))}
                                    </select>
                                    {errors.department && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.department}</p>}
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Job Description <span style={{ color: '#ef4444' }}>*</span></label>
                                <textarea
                                    rows="4"
                                    value={jobFormData.jobDescription}
                                    onChange={e => setJobFormData({ ...jobFormData, jobDescription: e.target.value })}
                                    style={errors.jobDescription ? { borderColor: '#ef4444' } : {}}
                                ></textarea>
                                {errors.jobDescription && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.jobDescription}</p>}
                            </div>
                            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Job Type <span style={{ color: '#ef4444' }}>*</span></label>
                                    <select
                                        value={jobFormData.jobType}
                                        onChange={e => setJobFormData({ ...jobFormData, jobType: e.target.value })}
                                    >
                                        <option value="Full-Time">Full-Time</option>
                                        <option value="Part-Time">Part-Time</option>
                                        <option value="Contract">Contract</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Location <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={jobFormData.jobLocation}
                                        onChange={e => setJobFormData({ ...jobFormData, jobLocation: e.target.value })}
                                        style={errors.jobLocation ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.jobLocation && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.jobLocation}</p>}
                                </div>
                            </div>
                            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Experience Required <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={jobFormData.experienceRequired}
                                        placeholder="e.g. 2-3 years"
                                        onChange={e => setJobFormData({ ...jobFormData, experienceRequired: e.target.value })}
                                        style={errors.experienceRequired ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.experienceRequired && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.experienceRequired}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Salary Range <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="number"
                                        value={jobFormData.salaryRange}
                                        placeholder="e.g. 50000"
                                        onChange={e => setJobFormData({ ...jobFormData, salaryRange: e.target.value })}
                                        style={errors.salaryRange ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.salaryRange && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.salaryRange}</p>}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Job</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowJobModal(false); setErrors({}); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEditOrgModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '500px' }}>
                        <h2>Edit Organization</h2>
                        <form onSubmit={handleUpdateOrg}>
                            <div className="form-group">
                                <label>Client Name <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    value={editOrgFormData.clientName}
                                    onChange={e => setEditOrgFormData({ ...editOrgFormData, clientName: e.target.value })}
                                    style={errors.clientName ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.clientName && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.clientName}</p>}
                            </div>
                            <div className="form-group">
                                <label>Company Name <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    value={editOrgFormData.companyName}
                                    onChange={e => setEditOrgFormData({ ...editOrgFormData, companyName: e.target.value })}
                                    style={errors.companyName ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.companyName && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.companyName}</p>}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update Organization</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowEditOrgModal(false); setErrors({}); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrganizationDetail;
