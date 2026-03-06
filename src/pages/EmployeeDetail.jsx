import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
    ArrowLeft, User, Mail, Phone, MapPin, Calendar, CreditCard,
    Building2, AlertTriangle, Trash2, Pencil, Download
} from 'lucide-react';

const InfoRow = (props) => {
    const IconComp = props.icon;
    return (
        <div style={{ display: 'flex', gap: '0.75rem', padding: '0.85rem 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
            <div style={{ color: 'var(--primary)', marginTop: '0.1rem', flexShrink: 0 }}><IconComp size={16} /></div>
            <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{props.label}</p>
                <p style={{ fontWeight: 500, marginTop: '0.1rem', wordBreak: 'break-all' }}>{props.value || '—'}</p>
            </div>
        </div>
    );
};

const EmployeeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        api.get(`/employees/${id}`)
            .then(res => setEmployee(res.data.data || res.data))
            .catch(() => navigate('/employees'))
            .finally(() => setLoading(false));
    }, [id, navigate]);

    const handleDelete = async () => {
        if (!window.confirm(`Delete employee "${employee?.name}"? This action cannot be undone.`)) return;
        setDeleting(true);
        try {
            await api.delete(`/employees/${id}`);
            navigate('/employees');
        } catch {
            alert('Failed to delete employee.');
            setDeleting(false);
        }
    };

    const fmt = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : null;

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
            <div style={{ width: '48px', height: '48px', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    );

    if (!employee) return null;

    return (
        <div style={{ maxWidth: '900px' }}>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

            {/* Top bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
                <button className="btn btn-outline" onClick={() => navigate('/employees')} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                    <ArrowLeft size={16} /> Back
                </button>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                        className="btn btn-outline"
                        onClick={() => navigate(`/employees/${id}/edit`)}
                        style={{ fontSize: '0.875rem', borderColor: '#d97706', color: '#d97706' }}
                    >
                        <Pencil size={16} /> Edit Info
                    </button>
                    <button
                        className="btn btn-danger"
                        onClick={handleDelete}
                        disabled={deleting}
                        style={{ fontSize: '0.875rem' }}
                    >
                        <Trash2 size={16} /> {deleting ? 'Deleting…' : 'Delete Employee'}
                    </button>
                </div>
            </div>

            {/* Hero card */}
            <div style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                borderRadius: '16px',
                padding: '2rem',
                marginBottom: '1.5rem',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: '1.5rem',
                flexWrap: 'wrap'
            }}>
                <div style={{
                    width: '100px', height: '100px', borderRadius: '50%',
                    background: 'rgba(255,255,255,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2.5rem', fontWeight: 800, flexShrink: 0,
                    overflow: 'hidden', border: '4px solid rgba(255,255,255,0.3)'
                }}>
                    {employee?.profilePicture ? (
                        <img src={employee.profilePicture} alt={employee.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (employee?.name ? employee.name[0].toUpperCase() : 'U')}
                </div>
                <div style={{ flex: 1 }}>
                    <h1 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 800 }}>{employee.name}</h1>
                    {employee.fatherName && <p style={{ opacity: 0.85, fontSize: '0.9rem' }}>S/O {employee.fatherName}</p>}
                    {employee.department && (
                        <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.2rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', marginTop: '0.5rem', display: 'inline-block' }}>
                            {employee.department.name}
                        </span>
                    )}
                </div>
                <div style={{ textAlign: 'right', opacity: 0.9 }}>
                    <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Joined</p>
                    <p style={{ fontWeight: 700 }}>{fmt(employee.joiningDate)}</p>
                </div>
            </div>

            {/* Details grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>

                {/* Personal */}
                <div className="card">
                    <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <User size={18} style={{ color: 'var(--primary)' }} /> Personal Details
                    </h3>
                    <InfoRow icon={Mail} label="Email" value={employee.email} />
                    <InfoRow icon={Phone} label="Home Phone" value={employee.homePhone} />
                    <InfoRow icon={Calendar} label="Date of Birth" value={fmt(employee.dateOfBirth)} />
                    <InfoRow icon={CreditCard} label="CNIC" value={employee.cnic} />
                    <InfoRow icon={MapPin} label="Address" value={[employee.address, employee.postCode].filter(Boolean).join(', ')} />
                    <InfoRow icon={Building2} label="Department" value={employee.department?.name} />
                    {employee.resume && (
                        <div style={{ marginTop: '1rem' }}>
                            <a href={employee.resume} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: '0.85rem', width: '100%', justifyContent: 'center' }}>
                                <Download size={16} /> View Resume
                            </a>
                        </div>
                    )}
                </div>

                {/* Emergency Contacts */}
                <div className="card">
                    <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertTriangle size={18} style={{ color: '#f59e0b' }} /> Emergency Contacts
                    </h3>
                    {employee.emergencyContacts && employee.emergencyContacts.length > 0 ? (
                        employee.emergencyContacts.map((ec, idx) => (
                            <div key={idx} style={{ padding: '1rem', background: '#fafafa', borderRadius: '10px', marginBottom: '0.75rem', border: '1px solid var(--border)' }}>
                                <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{ec.contactName || `Contact ${idx + 1}`}</p>
                                {ec.relationship && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{ec.relationship}</p>}
                                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.875rem' }}>
                                    {ec.phone1 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={13} /> {ec.phone1}</span>}
                                    {ec.phone2 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Phone size={13} /> {ec.phone2}</span>}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p style={{ color: 'var(--text-muted)', padding: '1rem 0' }}>No emergency contacts on file.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployeeDetail;
