import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { UserPlus, Edit, Trash2, ArrowLeft, Mail, Phone, Calendar, X } from 'lucide-react';

const JobDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCandidateModal, setShowCandidateModal] = useState(false);
    const [showEditJobModal, setShowEditJobModal] = useState(false);
    const [showEditCandidateModal, setShowEditCandidateModal] = useState(false);
    const [errors, setErrors] = useState({});
    const [uploadingResume, setUploadingResume] = useState(false);
    const [uploadingProfilePicture, setUploadingProfilePicture] = useState(false);
    const [uploadingEditResume, setUploadingEditResume] = useState(false);
    const [uploadingEditProfilePicture, setUploadingEditProfilePicture] = useState(false);
    const [candidateFormData, setCandidateFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        experience: '',
        skills: '',
        salaryOffered: '',
        joiningDate: '',
        status: 'Candidate',
        notes: '',
        resume: '',
        profilePicture: '',
        job: id,
        organization: ''
    });

    const [editJobFormData, setEditJobFormData] = useState({
        jobTitle: '',
        jobDescription: '',
        jobType: 'Full-Time',
        jobLocation: '',
        experienceRequired: '',
        salaryRange: '',
        jobStatus: 'Open'
    });

    const [editCandidateFormData, setEditCandidateFormData] = useState({
        fullName: '',
        email: '',
        phoneNumber: '',
        experience: '',
        skills: '',
        salaryOffered: '',
        joiningDate: '',
        status: 'Candidate',
        notes: '',
        resume: '',
        profilePicture: ''
    });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            const [jobRes, candRes] = await Promise.all([
                api.get(`/jobs/${id}`),
                api.get(`/candidates?jobId=${id}`)
            ]);
            setJob(jobRes.data);
            setCandidates(candRes.data.data || candRes.data);
            const orgId = typeof jobRes.data.organization === 'object' ? jobRes.data.organization._id : jobRes.data.organization;
            setCandidateFormData(prev => ({ ...prev, organization: orgId }));
            setEditJobFormData({
                jobTitle: jobRes.data.jobTitle,
                jobDescription: jobRes.data.jobDescription,
                jobType: jobRes.data.jobType,
                jobLocation: jobRes.data.jobLocation,
                experienceRequired: jobRes.data.experienceRequired,
                salaryRange: jobRes.data.salaryRange,
                jobStatus: jobRes.data.jobStatus
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const validateCandidateForm = (formData) => {
        const newErrors = {};
        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        }
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }
        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'Phone number is required';
        } else if (!/^\d+$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Phone number should only contain numbers';
        }
        if (!String(formData.experience).trim()) {
            newErrors.experience = 'Experience is required';
        } else if (isNaN(formData.experience) || Number(formData.experience) < 0) {
            newErrors.experience = 'Experience must be a valid number';
        }
        if (!formData.joiningDate) {
            newErrors.joiningDate = 'Joining date is required';
        }
        if (!formData.skills.trim()) {
            newErrors.skills = 'Skills are required';
        }
        if (!String(formData.salaryOffered).trim()) {
            newErrors.salaryOffered = 'Salary is required';
        } else if (isNaN(formData.salaryOffered) || Number(formData.salaryOffered) <= 0) {
            newErrors.salaryOffered = 'Salary must be a valid positive number';
        }
        if (!formData.resume) {
            newErrors.resume = 'Resume is required';
        }
        if (!formData.profilePicture) {
            newErrors.profilePicture = 'Profile picture is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateJobForm = () => {
        const newErrors = {};
        if (!editJobFormData.jobTitle.trim()) {
            newErrors.jobTitle = 'Job title is required';
        }
        if (!editJobFormData.jobDescription.trim()) {
            newErrors.jobDescription = 'Job description is required';
        }
        if (!editJobFormData.jobLocation.trim()) {
            newErrors.jobLocation = 'Location is required';
        }
        if (!editJobFormData.experienceRequired.trim()) {
            newErrors.experienceRequired = 'Experience is required';
        }
        if (!editJobFormData.salaryRange.trim()) {
            newErrors.salaryRange = 'Salary range is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleResumeUpload = async (file) => {
        const formData = new FormData();
        formData.append('resume', file);

        setUploadingResume(true);
        try {
            const { data } = await api.post('/upload/resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setCandidateFormData(prev => ({ ...prev, resume: data.url }));
        } catch (err) {
            console.error('Error uploading resume:', err);
            setErrors(prev => ({ ...prev, resume: 'Failed to upload resume' }));
        } finally {
            setUploadingResume(false);
        }
    };

    const handleProfilePictureUpload = async (file) => {
        const formData = new FormData();
        formData.append('profilePicture', file);

        setUploadingProfilePicture(true);
        try {
            const { data } = await api.post('/upload/job-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            setCandidateFormData(prev => ({ ...prev, profilePicture: data.url }));
        } catch (err) {
            console.error('Error uploading profile picture:', err);
            setErrors(prev => ({ ...prev, profilePicture: 'Failed to upload profile picture' }));
        } finally {
            setUploadingProfilePicture(false);
        }
    };

    const handleCreateCandidate = async (e) => {
        e.preventDefault();
        if (!validateCandidateForm(candidateFormData)) {
            return;
        }
        try {
            const payload = { ...candidateFormData, skills: candidateFormData.skills.split(',').map(s => s.trim()) };
            await api.post('/candidates', payload);
            setShowCandidateModal(false);
            setCandidateFormData({ ...candidateFormData, fullName: '', email: '', phoneNumber: '', experience: '', skills: '', salaryOffered: '', joiningDate: '', notes: '', resume: '', profilePicture: '' });
            setErrors({});
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateJob = async (e) => {
        e.preventDefault();
        if (!validateJobForm()) {
            return;
        }
        try {
            await api.put(`/jobs/${id}`, editJobFormData);
            setShowEditJobModal(false);
            setErrors({});
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditCandidateClick = (candidate) => {
        setEditCandidateFormData({
            fullName: candidate.fullName,
            email: candidate.email,
            phoneNumber: candidate.phoneNumber,
            experience: candidate.experience,
            skills: Array.isArray(candidate.skills) ? candidate.skills.join(', ') : candidate.skills,
            salaryOffered: candidate.salaryOffered,
            joiningDate: candidate.joiningDate?.split('T')[0] || '',
            status: candidate.status,
            notes: candidate.notes || '',
            resume: candidate.resume || '',
            profilePicture: candidate.profilePicture || ''
        });
        setShowEditCandidateModal(true);
    };

    const handleEditResumeUpload = async (file) => {
        const formData = new FormData();
        formData.append('resume', file);

        setUploadingEditResume(true);
        try {
            const { data } = await api.post('/upload/resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setEditCandidateFormData(prev => ({ ...prev, resume: data.url }));
        } catch (err) {
            console.error('Error uploading resume:', err);
            setErrors(prev => ({ ...prev, resume: 'Failed to upload resume' }));
        } finally {
            setUploadingEditResume(false);
        }
    };

    const handleEditProfilePictureUpload = async (file) => {
        const formData = new FormData();
        formData.append('profilePicture', file);

        setUploadingEditProfilePicture(true);
        try {
            const { data } = await api.post('/upload/job-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            setEditCandidateFormData(prev => ({ ...prev, profilePicture: data.url }));
        } catch (err) {
            console.error('Error uploading profile picture:', err);
            setErrors(prev => ({ ...prev, profilePicture: 'Failed to upload profile picture' }));
        } finally {
            setUploadingEditProfilePicture(false);
        }
    };

    const handleUpdateCandidate = async (e, candidateId) => {
        e.preventDefault();
        if (!validateCandidateForm(editCandidateFormData)) {
            return;
        }
        try {
            const payload = { ...editCandidateFormData, skills: editCandidateFormData.skills.split(',').map(s => s.trim()) };
            await api.put(`/candidates/${candidateId}`, payload);
            setShowEditCandidateModal(false);
            setErrors({});
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleCloseJob = async () => {
        if (window.confirm('Are you sure you want to close this job?')) {
            try {
                await api.put(`/jobs/${id}/close`);
                fetchData();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const handleDeleteJob = async () => {
        if (window.confirm('Are you sure you want to delete this job?')) {
            try {
                await api.delete(`/jobs/${id}`);
                const orgId = typeof job.organization === 'object' ? job.organization._id : job.organization;
                navigate(`/organizations/${orgId}`);
            } catch (err) {
                console.error(err);
            }
        }
    };

    if (loading) return <p>Loading...</p>;
    if (!job) return <p>Job not found</p>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <button onClick={() => {
                    const orgId = typeof job.organization === 'object' ? job.organization._id : job.organization;
                    navigate(`/organizations/${orgId}`);
                }} className="btn btn-outline" style={{ marginBottom: '1rem', padding: '0.5rem 1rem' }}>
                    <ArrowLeft size={16} /> Back to Organization
                </button>
                <div className="responsive-header">
                    <div>
                        <h1>{job.jobTitle}</h1>
                        <p style={{ color: '#64748b' }}>
                            {(typeof job.organization === 'object' ? job.organization.companyName : '')} • {(typeof job.department === 'object' ? job.department?.name : 'Department')}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {job.jobStatus === 'Open' && (
                            <button className="btn btn-primary" onClick={handleCloseJob}>Close Job</button>
                        )}
                        <button className="btn btn-outline" onClick={() => setShowEditJobModal(true)}><Edit size={18} /> Edit Job</button>
                        <button className="btn btn-danger" onClick={handleDeleteJob}><Trash2 size={18} /> Delete</button>
                    </div>
                </div>
            </div>

            <div className="grid">
                <div className="card span-2">
                    <h3 style={{ marginBottom: '1rem' }}>Job Details</h3>
                    <div className="job-details-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Type</p>
                            <p style={{ fontWeight: 500 }}>{job.jobType}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Location</p>
                            <p style={{ fontWeight: 500 }}>{job.jobLocation}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Salary Range</p>
                            <p style={{ fontWeight: 500 }}>{job.salaryRange}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Experience Required</p>
                            <p style={{ fontWeight: 500 }}>{job.experienceRequired}</p>
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem' }}>
                        <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Description</p>
                        <p style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{job.jobDescription}</p>
                    </div>
                </div>

                <div className="card">
                    <div className="responsive-header" style={{ alignItems: 'center' }}>
                        <h3 style={{ margin: 0 }}>Candidates</h3>
                        <button className="btn btn-primary" style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }} onClick={() => setShowCandidateModal(true)}>
                            <UserPlus size={16} /> Add
                        </button>
                    </div>
                    <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {candidates.map(cand => (
                            <div key={cand._id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                        {cand.profilePicture ? (
                                            <img src={cand.profilePicture} alt="" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#64748b' }}>
                                                {cand.fullName ? cand.fullName[0] : 'U'}
                                            </div>
                                        )}
                                        <div>
                                            <p style={{ fontWeight: 600 }}>{cand.fullName}</p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        <span className={`badge badge-${cand.status.toLowerCase()}`}>{cand.status}</span>
                                        <button
                                            onClick={() => handleEditCandidateClick(cand)}
                                            style={{ background: 'none', border: 'none', color: '#4f46e5', padding: '0.25rem', cursor: 'pointer' }}
                                            title="Edit candidate"
                                        >
                                            <Edit size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mail size={14} /> {cand.email}</p>
                                    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}><Phone size={14} /> {cand.phoneNumber}</p>
                                </div>
                            </div>
                        ))}
                        {candidates.length === 0 && <p style={{ color: '#64748b', textAlign: 'center' }}>No candidates yet.</p>}
                    </div>
                </div>
            </div>

            {showCandidateModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>Add Candidate / Employee</h2>
                            <button
                                type="button"
                                onClick={() => { setShowCandidateModal(false); setErrors({}); }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.25rem', color: '#64748b' }}
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateCandidate}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Full Name <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={candidateFormData.fullName}
                                        onChange={e => setCandidateFormData({ ...candidateFormData, fullName: e.target.value })}
                                        style={errors.fullName ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.fullName && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.fullName}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Email <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="email"
                                        value={candidateFormData.email}
                                        onChange={e => setCandidateFormData({ ...candidateFormData, email: e.target.value })}
                                        style={errors.email ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.email && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.email}</p>}
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Phone Number <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={candidateFormData.phoneNumber}
                                        placeholder="Enter numbers only"
                                        onChange={e => setCandidateFormData({ ...candidateFormData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                                        style={errors.phoneNumber ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.phoneNumber && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.phoneNumber}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Status <span style={{ color: '#ef4444' }}>*</span></label>
                                    <select
                                        value={candidateFormData.status}
                                        onChange={e => setCandidateFormData({ ...candidateFormData, status: e.target.value })}
                                    >
                                        <option value="Candidate">Candidate</option>
                                        <option value="Employee">Employee</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Experience (years) <span style={{ color: '#ef4444' }}>*</span>
                                        {job?.experienceRequired && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', marginLeft: '0.5rem' }}>(Required: {job.experienceRequired})</span>}
                                    </label>
                                    <input
                                        type="number"
                                        value={candidateFormData.experience}
                                        placeholder="e.g. 3"
                                        min="0"
                                        onChange={e => setCandidateFormData({ ...candidateFormData, experience: e.target.value })}
                                        style={errors.experience ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.experience && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.experience}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Joining Date <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="date"
                                        value={candidateFormData.joiningDate}
                                        onChange={e => setCandidateFormData({ ...candidateFormData, joiningDate: e.target.value })}
                                        style={errors.joiningDate ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.joiningDate && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.joiningDate}</p>}
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Skills (comma separated) <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    placeholder="React, Node, MongoDB"
                                    value={candidateFormData.skills}
                                    onChange={e => setCandidateFormData({ ...candidateFormData, skills: e.target.value })}
                                    style={errors.skills ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.skills && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.skills}</p>}
                            </div>
                            <div className="form-group">
                                <label>Salary Offered <span style={{ color: '#ef4444' }}>*</span>
                                    {job?.salaryRange && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', marginLeft: '0.5rem' }}>(Range: {job.salaryRange})</span>}
                                </label>
                                <input
                                    type="number"
                                    value={candidateFormData.salaryOffered}
                                    onChange={e => setCandidateFormData({ ...candidateFormData, salaryOffered: e.target.value })}
                                    style={errors.salaryOffered ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.salaryOffered && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.salaryOffered}</p>}
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    rows="3"
                                    value={candidateFormData.notes}
                                    onChange={e => setCandidateFormData({ ...candidateFormData, notes: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="form-group">
                                <label>Profile Picture <span style={{ color: '#ef4444' }}>*</span></label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={e => e.target.files[0] && handleProfilePictureUpload(e.target.files[0])}
                                        style={{ flex: 1 }}
                                    />
                                    {uploadingProfilePicture && <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Uploading...</span>}
                                </div>
                                {candidateFormData.profilePicture && (
                                    <div style={{ marginTop: '0.5rem' }}>
                                        <img src={candidateFormData.profilePicture} alt="Profile" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} />
                                    </div>
                                )}
                                {errors.profilePicture && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.profilePicture}</p>}
                            </div>
                            <div className="form-group">
                                <label>Resume <span style={{ color: '#ef4444' }}>*</span></label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={e => e.target.files[0] && handleResumeUpload(e.target.files[0])}
                                        style={{ flex: 1 }}
                                    />
                                    {uploadingResume && <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Uploading...</span>}
                                </div>
                                {candidateFormData.resume && (
                                    <a href={candidateFormData.resume} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.875rem', color: '#4f46e5', marginTop: '0.5rem', display: 'inline-block' }}>View uploaded resume</a>
                                )}
                                {errors.resume && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.resume}</p>}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add Candidate</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowCandidateModal(false); setErrors({}); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEditJobModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '600px' }}>
                        <h2>Edit Job</h2>
                        <form onSubmit={handleUpdateJob}>
                            <div className="form-group">
                                <label>Job Title <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    value={editJobFormData.jobTitle}
                                    onChange={e => setEditJobFormData({ ...editJobFormData, jobTitle: e.target.value })}
                                    style={errors.jobTitle ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.jobTitle && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.jobTitle}</p>}
                            </div>
                            <div className="form-group">
                                <label>Job Description <span style={{ color: '#ef4444' }}>*</span></label>
                                <textarea
                                    rows="4"
                                    value={editJobFormData.jobDescription}
                                    onChange={e => setEditJobFormData({ ...editJobFormData, jobDescription: e.target.value })}
                                    style={errors.jobDescription ? { borderColor: '#ef4444' } : {}}
                                ></textarea>
                                {errors.jobDescription && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.jobDescription}</p>}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Job Type <span style={{ color: '#ef4444' }}>*</span></label>
                                    <select
                                        value={editJobFormData.jobType}
                                        onChange={e => setEditJobFormData({ ...editJobFormData, jobType: e.target.value })}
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
                                        value={editJobFormData.jobLocation}
                                        onChange={e => setEditJobFormData({ ...editJobFormData, jobLocation: e.target.value })}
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
                                        value={editJobFormData.experienceRequired}
                                        placeholder="e.g. 2-3 years"
                                        onChange={e => setEditJobFormData({ ...editJobFormData, experienceRequired: e.target.value })}
                                        style={errors.experienceRequired ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.experienceRequired && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.experienceRequired}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Salary Range <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="number"
                                        value={editJobFormData.salaryRange}
                                        placeholder="e.g. 50000"
                                        onChange={e => setEditJobFormData({ ...editJobFormData, salaryRange: e.target.value })}
                                        style={errors.salaryRange ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.salaryRange && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.salaryRange}</p>}
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Job Status <span style={{ color: '#ef4444' }}>*</span></label>
                                <select
                                    value={editJobFormData.jobStatus}
                                    onChange={e => setEditJobFormData({ ...editJobFormData, jobStatus: e.target.value })}
                                >
                                    <option value="Open">Open</option>
                                    <option value="Closed">Closed</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update Job</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowEditJobModal(false); setErrors({}); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEditCandidateModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '600px' }}>
                        <h2>Edit Candidate / Employee</h2>
                        <form onSubmit={(e) => {
                            const candidateId = candidates.find(c => c.email === editCandidateFormData.email)?._id;
                            handleUpdateCandidate(e, candidateId);
                        }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Full Name <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={editCandidateFormData.fullName}
                                        onChange={e => setEditCandidateFormData({ ...editCandidateFormData, fullName: e.target.value })}
                                        style={errors.fullName ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.fullName && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.fullName}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Email <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="email"
                                        value={editCandidateFormData.email}
                                        onChange={e => setEditCandidateFormData({ ...editCandidateFormData, email: e.target.value })}
                                        style={errors.email ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.email && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.email}</p>}
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Phone Number <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        value={editCandidateFormData.phoneNumber}
                                        placeholder="Enter numbers only"
                                        onChange={e => setEditCandidateFormData({ ...editCandidateFormData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                                        style={errors.phoneNumber ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.phoneNumber && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.phoneNumber}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Status <span style={{ color: '#ef4444' }}>*</span></label>
                                    <select
                                        value={editCandidateFormData.status}
                                        onChange={e => setEditCandidateFormData({ ...editCandidateFormData, status: e.target.value })}
                                    >
                                        <option value="Candidate">Candidate</option>
                                        <option value="Employee">Employee</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label>Experience (years) <span style={{ color: '#ef4444' }}>*</span>
                                        {job?.experienceRequired && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', marginLeft: '0.5rem' }}>(Required: {job.experienceRequired})</span>}
                                    </label>
                                    <input
                                        type="number"
                                        value={editCandidateFormData.experience}
                                        placeholder="e.g. 3"
                                        min="0"
                                        onChange={e => setEditCandidateFormData({ ...editCandidateFormData, experience: e.target.value })}
                                        style={errors.experience ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.experience && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.experience}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Joining Date <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="date"
                                        value={editCandidateFormData.joiningDate}
                                        onChange={e => setEditCandidateFormData({ ...editCandidateFormData, joiningDate: e.target.value })}
                                        style={errors.joiningDate ? { borderColor: '#ef4444' } : {}}
                                    />
                                    {errors.joiningDate && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.joiningDate}</p>}
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Skills (comma separated) <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    placeholder="React, Node, MongoDB"
                                    value={editCandidateFormData.skills}
                                    onChange={e => setEditCandidateFormData({ ...editCandidateFormData, skills: e.target.value })}
                                    style={errors.skills ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.skills && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.skills}</p>}
                            </div>
                            <div className="form-group">
                                <label>Salary Offered <span style={{ color: '#ef4444' }}>*</span>
                                    {job?.salaryRange && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'normal', marginLeft: '0.5rem' }}>(Range: {job.salaryRange})</span>}
                                </label>
                                <input
                                    type="number"
                                    value={editCandidateFormData.salaryOffered}
                                    onChange={e => setEditCandidateFormData({ ...editCandidateFormData, salaryOffered: e.target.value })}
                                    style={errors.salaryOffered ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.salaryOffered && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.salaryOffered}</p>}
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    rows="3"
                                    value={editCandidateFormData.notes}
                                    onChange={e => setEditCandidateFormData({ ...editCandidateFormData, notes: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="form-group">
                                <label>Profile Picture <span style={{ color: '#ef4444' }}>*</span></label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={e => e.target.files[0] && handleEditProfilePictureUpload(e.target.files[0])}
                                        style={{ flex: 1 }}
                                    />
                                    {uploadingEditProfilePicture && <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Uploading...</span>}
                                </div>
                                {editCandidateFormData.profilePicture && (
                                    <div style={{ marginTop: '0.5rem' }}>
                                        <img src={editCandidateFormData.profilePicture} alt="Profile" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} />
                                    </div>
                                )}
                                {errors.profilePicture && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.profilePicture}</p>}
                            </div>
                            <div className="form-group">
                                <label>Resume <span style={{ color: '#ef4444' }}>*</span></label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={e => e.target.files[0] && handleEditResumeUpload(e.target.files[0])}
                                        style={{ flex: 1 }}
                                    />
                                    {uploadingEditResume && <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Uploading...</span>}
                                </div>
                                {editCandidateFormData.resume && (
                                    <a href={editCandidateFormData.resume} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.875rem', color: '#4f46e5', marginTop: '0.5rem', display: 'inline-block' }}>View uploaded resume</a>
                                )}
                                {errors.resume && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.resume}</p>}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update Candidate</button>
                                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowEditCandidateModal(false); setErrors({}); }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobDetail;
