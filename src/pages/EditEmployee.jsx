import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { Save, ArrowLeft, UserCheck, AlertCircle, PlusCircle, Trash2, Upload, FileText } from 'lucide-react';

const emptyContact = () => ({ contactName: '', relationship: '', phone1: '', phone2: '' });

const EditEmployee = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [organizations, setOrganizations] = useState([]);
    const [filteredDepartments, setFilteredDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingResume, setUploadingResume] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        joiningDate: '',
        name: '',
        fatherName: '',
        address: '',
        postCode: '',
        homePhone: '',
        email: '',
        dateOfBirth: '',
        cnic: '',
        organization: '',
        department: '',
        profilePicture: '',
        resume: '',
        emergencyContacts: [],
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [orgsRes, deptsRes, empRes] = await Promise.all([
                    api.get('/organizations'),
                    api.get('/departments'),
                    api.get(`/employees/${id}`)
                ]);

                setOrganizations(orgsRes.data.data || []);
                setDepartments(deptsRes.data.data || []);

                const emp = empRes.data.data;
                setForm({
                    joiningDate: emp.joiningDate ? new Date(emp.joiningDate).toISOString().split('T')[0] : '',
                    name: emp.name || '',
                    fatherName: emp.fatherName || '',
                    address: emp.address || '',
                    postCode: emp.postCode || '',
                    homePhone: emp.homePhone || '',
                    email: emp.email || '',
                    dateOfBirth: emp.dateOfBirth ? new Date(emp.dateOfBirth).toISOString().split('T')[0] : '',
                    cnic: emp.cnic || '',
                    organization: emp.organization?._id || emp.organization || '',
                    department: emp.department?._id || emp.department || '',
                    profilePicture: emp.profilePicture || '',
                    resume: emp.resume || '',
                    emergencyContacts: emp.emergencyContacts?.length ? emp.emergencyContacts : [emptyContact()],
                });
            } catch (err) {
                console.error(err);
                setError('Failed to load employee data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    useEffect(() => {
        if (form.organization) {
            setFilteredDepartments(departments.filter(d =>
                (d.organization?._id === form.organization || d.organization === form.organization)
            ));
        } else {
            setFilteredDepartments([]);
        }
    }, [form.organization, departments]);

    const set = (field, value) => {
        setForm(prev => {
            const newState = { ...prev, [field]: value };
            if (field === 'organization') newState.department = '';
            return newState;
        });
    };

    const setContact = (idx, field, value) => {
        setForm(prev => {
            const ec = [...prev.emergencyContacts];
            ec[idx] = { ...(ec[idx] || emptyContact()), [field]: value };
            return { ...prev, emergencyContacts: ec };
        });
    };

    const addContact = () => setForm(prev => ({ ...prev, emergencyContacts: [...prev.emergencyContacts, emptyContact()] }));
    const removeContact = (idx) => setForm(prev => ({ ...prev, emergencyContacts: prev.emergencyContacts.filter((_, i) => i !== idx) }));

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        const isImage = type === 'profilePicture';
        formData.append(isImage ? 'profilePicture' : 'resume', file);

        if (isImage) setUploadingImage(true);
        else setUploadingResume(true);

        try {
            const endpoint = isImage ? '/upload/job-image' : '/upload/resume';
            const { data } = await api.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            set(type, data.url);
        } catch (err) {
            console.error('Upload error:', err);
            setError(`Failed to upload ${isImage ? 'image' : 'resume'}.`);
        } finally {
            if (isImage) setUploadingImage(false);
            else setUploadingResume(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const payload = {
                ...form,
                department: form.department || undefined,
                emergencyContacts: form.emergencyContacts.filter(ec => ec.contactName.trim()),
            };
            await api.put(`/employees/${id}`, payload);
            navigate(`/employees/${id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update employee. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const sectionTitle = (title) => (
        <div style={{ marginBottom: '1.25rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--border)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)' }}>{title}</h3>
        </div>
    );

    const field = (label, id, children) => (
        <div className="form-group" key={id}>
            <label htmlFor={id} style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                {label}
            </label>
            {children}
        </div>
    );

    const inp = (id, label, type = 'text', required = false) => field(label + (required ? ' *' : ''), id,
        <input
            id={id}
            type={type}
            value={form[id]}
            onChange={e => set(id, e.target.value)}
            required={required}
        />
    );

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading employee data...</div>;

    return (
        <div style={{ maxWidth: '900px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <button className="btn btn-outline" onClick={() => navigate(-1)} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                    <ArrowLeft size={16} /> Back
                </button>
                <div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <UserCheck size={24} style={{ color: 'var(--primary)' }} /> Edit Employee Info
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Update details for {form.name}</p>
                </div>
            </div>

            {error && (
                <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '10px', padding: '0.85rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#dc2626' }}>
                    <AlertCircle size={18} /> {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    {sectionTitle('Personal Information')}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0 1.5rem' }}>
                        {inp('name', 'Full Name', 'text', true)}
                        {inp('fatherName', 'Father Name')}
                        {inp('dateOfBirth', 'Date of Birth', 'date')}
                        {inp('cnic', 'CNIC')}
                        {inp('email', 'Email', 'email', true)}
                        {inp('homePhone', 'Home Phone')}
                        {inp('joiningDate', 'Joining Date', 'date', true)}
                        {field('Organization *', 'organization',
                            <select id="organization" value={form.organization} onChange={e => set('organization', e.target.value)} required>
                                <option value="">— Select Organization —</option>
                                {organizations.map(org => <option key={org._id} value={org._id}>{org.companyName}</option>)}
                            </select>
                        )}
                        {field('Department', 'department',
                            <select
                                id="department"
                                value={form.department}
                                onChange={e => set('department', e.target.value)}
                                disabled={!form.organization}
                            >
                                <option value="">{form.organization ? '— Select Department —' : 'Select organization first'}</option>
                                {filteredDepartments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                            </select>
                        )}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'start', marginTop: '1rem' }}>
                        {field('Address', 'address', <textarea id="address" rows={2} value={form.address} onChange={e => set('address', e.target.value)} style={{ resize: 'vertical' }} />)}
                        {inp('postCode', 'Post Code')}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Profile Picture</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                    {form.profilePicture ? <img src={form.profilePicture} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Upload size={20} color="#94a3b8" />}
                                </div>
                                <label className="btn btn-outline" style={{ fontSize: '0.8rem', cursor: 'pointer', margin: 0 }}>
                                    {uploadingImage ? 'Uploading...' : 'Change Image'}
                                    <input type="file" accept="image/*" hidden onChange={e => handleFileUpload(e, 'profilePicture')} disabled={uploadingImage} />
                                </label>
                            </div>
                        </div>

                        <div className="form-group">
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Resume / CV</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                                <div style={{ width: '60px', height: '60px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                    {form.resume ? <FileText size={24} color="var(--primary)" /> : <Upload size={20} color="#94a3b8" />}
                                </div>
                                <label className="btn btn-outline" style={{ fontSize: '0.8rem', cursor: 'pointer', margin: 0 }}>
                                    {uploadingResume ? 'Uploading...' : 'Update Resume'}
                                    <input type="file" accept=".pdf,.doc,.docx" hidden onChange={e => handleFileUpload(e, 'resume')} disabled={uploadingResume} />
                                </label>
                            </div>
                            {form.resume && (
                                <a href={form.resume} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.25rem', textDecoration: 'none' }}>
                                    View Current Resume
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    {sectionTitle('In Case of Emergency')}
                    {form.emergencyContacts.map((ec, idx) => (
                        <div key={idx} style={{ background: '#f8fafc', borderRadius: '10px', padding: '1.25rem', marginBottom: '1rem', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary)' }}>Contact {idx + 1}</p>
                                {form.emergencyContacts.length > 1 && (
                                    <button type="button" onClick={() => removeContact(idx)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem' }}>
                                        <Trash2 size={13} /> Remove
                                    </button>
                                )}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0 1.5rem' }}>
                                <div className="form-group">
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Contact Name</label>
                                    <input type="text" value={ec.contactName} onChange={e => setContact(idx, 'contactName', e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Relationship</label>
                                    <input type="text" value={ec.relationship} onChange={e => setContact(idx, 'relationship', e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Phone 1</label>
                                    <input type="text" value={ec.phone1} onChange={e => setContact(idx, 'phone1', e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Phone 2</label>
                                    <input type="text" value={ec.phone2} onChange={e => setContact(idx, 'phone2', e.target.value)} />
                                </div>
                            </div>
                        </div>
                    ))}
                    <button type="button" onClick={addContact} className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                        <PlusCircle size={16} /> Add Another Contact
                    </button>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        <Save size={18} /> {saving ? 'Updating…' : 'Update Employee'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditEmployee;
