import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Mail, Phone, Building2, Briefcase, ArrowLeft, Download, Calendar, Award, DollarSign, FileText } from 'lucide-react';

const CandidateDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [candidate, setCandidate] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCandidate = async () => {
            try {
                const { data } = await api.get(`/candidates/${id}`);
                setCandidate(data.data || data);
            } catch (err) {
                console.error('Error fetching candidate:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchCandidate();
    }, [id]);

    if (loading) return <p>Loading personnel details...</p>;
    if (!candidate) return <p>Personnel not found</p>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <button
                onClick={() => navigate(-1)}
                className="btn btn-outline"
                style={{ marginBottom: '2rem', padding: '0.5rem 1rem' }}
            >
                <ArrowLeft size={16} /> Back
            </button>

            <div className="card" style={{ padding: '2.5rem' }}>
                <div className="responsive-header" style={{ alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                        {candidate.profilePicture ? (
                            <img
                                src={candidate.profilePicture}
                                alt={candidate.fullName}
                                style={{ width: '120px', height: '120px', borderRadius: '15px', objectFit: 'cover', border: '4px solid var(--bg-main)' }}
                            />
                        ) : (
                            <div style={{ width: '120px', height: '120px', borderRadius: '15px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                {candidate.fullName[0]}
                            </div>
                        )}
                        <div>
                            <h1 style={{ marginBottom: '0.25rem' }}>{candidate.fullName}</h1>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <span className={`badge badge-${candidate.status.toLowerCase()}`}>{candidate.status}</span>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Personnel ID: {candidate._id.slice(-6).toUpperCase()}</p>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <select
                            value={candidate.status}
                            onChange={async (e) => {
                                const newStatus = e.target.value;
                                if (window.confirm(`Change status to ${newStatus}?`)) {
                                    try {
                                        const res = await api.put(`/candidates/${id}`, { status: newStatus });
                                        if (res.data.isPromoted) {
                                            alert('Candidate successfully promoted to Employee!');
                                            navigate('/employees');
                                        } else {
                                            setCandidate({ ...candidate, status: newStatus });
                                        }
                                    } catch (err) {
                                        console.error(err);
                                        alert('Failed to update status');
                                    }
                                }
                            }}
                            style={{ marginTop: 0, width: 'auto', padding: '0.4rem 0.8rem' }}
                        >
                            <option value="Candidate">Candidate</option>
                            <option value="Employee">Employee</option>
                        </select>
                        {candidate.resume && (
                            <a href={candidate.resume} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                <Download size={18} /> View Resume
                            </a>
                        )}
                    </div>
                </div>

                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem' }}>
                    {/* Contact Information */}
                    <div>
                        <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Mail size={18} color="var(--primary)" /> Contact Details
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="card" style={{ padding: '1rem', background: 'var(--bg-main)', border: 'none' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>Email Address</p>
                                <p style={{ fontWeight: 500 }}>{candidate.email}</p>
                            </div>
                            <div className="card" style={{ padding: '1rem', background: 'var(--bg-main)', border: 'none' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>Phone Number</p>
                                <p style={{ fontWeight: 500 }}>{candidate.phoneNumber}</p>
                            </div>
                        </div>
                    </div>

                    {/* Professional Info */}
                    <div>
                        <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Briefcase size={18} color="var(--primary)" /> Professional Profile
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="card" style={{ padding: '1rem', background: 'var(--bg-main)', border: 'none' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>Current Role</p>
                                        <p style={{ fontWeight: 500 }}>{candidate.job?.jobTitle || 'N/A'}</p>
                                    </div>
                                    <Award size={20} color="var(--primary)" />
                                </div>
                            </div>
                            <div className="card" style={{ padding: '1rem', background: 'var(--bg-main)', border: 'none' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>Organization</p>
                                        <p style={{ fontWeight: 500 }}>{candidate.organization?.companyName || 'N/A'}</p>
                                    </div>
                                    <Building2 size={20} color="var(--primary)" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Additional Details */}
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '2.5rem' }}>
                    <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                        <Calendar size={24} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Joining Date</p>
                        <p style={{ fontWeight: 600 }}>{new Date(candidate.joiningDate).toLocaleDateString()}</p>
                    </div>
                    <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                        <FileText size={24} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Experience</p>
                        <p style={{ fontWeight: 600 }}>{candidate.experience} Years</p>
                    </div>
                    <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
                        <DollarSign size={24} color="var(--success)" style={{ marginBottom: '0.5rem' }} />
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Salary Offered</p>
                        <p style={{ fontWeight: 600 }}>${Number(candidate.salaryOffered).toLocaleString()}</p>
                    </div>
                </div>

                <div style={{ marginTop: '2.5rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Technical Skills</h3>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {candidate.skills.map((skill, index) => (
                            <span key={index} style={{ padding: '0.5rem 1rem', background: 'var(--bg-main)', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 500, color: 'var(--primary)' }}>
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

                {candidate.notes && (
                    <div style={{ marginTop: '2.5rem' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Internal Notes</h3>
                        <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', padding: '1.5rem', background: '#fffbeb', borderRadius: '12px', border: '1px solid #fef3c7' }}>
                            {candidate.notes}
                        </p>
                    </div>
                )}
            </div>
        </div >
    );
};

export default CandidateDetail;
