import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Plus, ArrowLeft } from 'lucide-react';

const DepartmentJobs = () => {
    const { orgId, deptId } = useParams();
    const navigate = useNavigate();
    const [org, setOrg] = useState(null);
    const [department, setDepartment] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [allDepartments, setAllDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showJobModal, setShowJobModal] = useState(false);
    const [errors, setErrors] = useState({});
    const [jobFormData, setJobFormData] = useState({
        jobTitle: '',
        department: deptId,
        jobDescription: '',
        jobType: 'Full-Time',
        jobLocation: '',
        experienceRequired: '',
        salaryRange: '',
        organization: orgId
    });

    useEffect(() => {
        fetchData();
    }, [orgId, deptId]);

    const fetchData = async () => {
        try {
            const [orgRes, deptsRes, jobsRes] = await Promise.all([
                api.get(`/organizations/${orgId}`),
                api.get(`/departments?organizationId=${orgId}`),
                api.get(`/jobs?organizationId=${orgId}`)
            ]);
            setOrg(orgRes.data);
            setAllDepartments(deptsRes.data.data || deptsRes.data);
            const currentDept = (deptsRes.data.data || deptsRes.data).find(d => d._id === deptId);
            setDepartment(currentDept);
            // Filter jobs by department
            const jobsData = jobsRes.data.data || jobsRes.data;
            const deptJobs = jobsData.filter(job => {
                const jobDeptId = typeof job.department === 'object' ? job.department?._id : job.department;
                return jobDeptId === deptId;
            });
            setJobs(deptJobs);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const validateJobForm = () => {
        const newErrors = {};
        if (!jobFormData.jobTitle.trim()) {
            newErrors.jobTitle = 'Job title is required';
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
            setJobFormData({ ...jobFormData, jobTitle: '', jobDescription: '', jobLocation: '', experienceRequired: '', salaryRange: '' });
            setErrors({});
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <p>Loading...</p>;
    if (!org || !department) return <p>Department not found</p>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <button onClick={() => navigate(`/organizations/${orgId}/departments`)} className="btn btn-outline" style={{ marginBottom: '1rem', padding: '0.5rem 1rem' }}>
                    <ArrowLeft size={16} /> Back to Departments
                </button>
                <div>
                    <h1>{department.name} Department</h1>
                    <p style={{ color: '#64748b' }}>{org.companyName}</p>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>Jobs</h2>
                <button className="btn btn-primary" onClick={() => setShowJobModal(true)}>
                    <Plus size={18} /> Create Job
                </button>
            </div>

            <div className="grid">
                {jobs.map(job => (
                    <div key={job._id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0 }}>{job.jobTitle}</h3>
                            <span className={`badge badge-${job.jobStatus.toLowerCase()}`}>{job.jobStatus}</span>
                        </div>
                        <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '0.5rem' }}>{job.jobType} • {job.jobLocation}</p>
                        <Link to={`/jobs/${job._id}`} className="btn btn-outline" style={{ width: '100%', marginTop: '1.5rem', justifyContent: 'center' }}>
                            View Details
                        </Link>
                    </div>
                ))}
                {jobs.length === 0 && (
                    <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                        No jobs created yet. Click "Create Job" to get started.
                    </p>
                )}
            </div>

            {showJobModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '600px' }}>
                        <h2>Create New Job</h2>
                        <form onSubmit={handleCreateJob}>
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
                                <label>Job Description <span style={{ color: '#ef4444' }}>*</span></label>
                                <textarea
                                    rows="4"
                                    value={jobFormData.jobDescription}
                                    onChange={e => setJobFormData({ ...jobFormData, jobDescription: e.target.value })}
                                    style={errors.jobDescription ? { borderColor: '#ef4444' } : {}}
                                ></textarea>
                                {errors.jobDescription && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.jobDescription}</p>}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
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
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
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
        </div>
    );
};

export default DepartmentJobs;
