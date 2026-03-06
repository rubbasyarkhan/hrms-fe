import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import { Plus, Edit, Trash2, ArrowLeft, Briefcase, Building2 } from 'lucide-react';

const Departments = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [org, setOrg] = useState(location.state?.org || null);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDept, setEditingDept] = useState(null);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({ name: '' });

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            // Only fetch org if not passed via state
            if (!org) {
                const orgRes = await api.get(`/organizations/${id}`);
                setOrg(orgRes.data);
            }
            const deptsRes = await api.get(`/departments?organizationId=${id}`);
            setDepartments(deptsRes.data.data || deptsRes.data);
        } catch (err) {
            console.error('Error fetching departments:', err);
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Department name is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Form submitted', formData);
        if (!validateForm()) {
            console.log('Validation failed', errors);
            return;
        }
        try {
            if (editingDept) {
                console.log('Updating department:', editingDept._id);
                await api.put(`/departments/${editingDept._id}`, formData);
            } else {
                console.log('Creating department for org:', id);
                const response = await api.post('/departments', { ...formData, organization: id });
                console.log('Department created:', response.data);
            }
            setShowModal(false);
            setFormData({ name: '' });
            setEditingDept(null);
            setErrors({});
            fetchData();
        } catch (err) {
            console.error('Error saving department:', err);
            console.error('Error response:', err.response?.data);
        }
    };

    const handleEdit = (dept) => {
        setEditingDept(dept);
        setFormData({ name: dept.name });
        setShowModal(true);
    };

    const handleDelete = async (deptId) => {
        if (window.confirm('Are you sure you want to delete this department?')) {
            try {
                await api.delete(`/departments/${deptId}`);
                fetchData();
            } catch (err) {
                console.error(err);
            }
        }
    };

    if (loading) return <p>Loading departments...</p>;
    if (!departments && !loading) return <p>No departments found</p>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <button onClick={() => navigate('/')} className="btn btn-outline" style={{ marginBottom: '1rem', padding: '0.5rem 1rem' }}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        {org && (
                            <>
                                <h1>{org.companyName}</h1>
                                <p style={{ color: '#64748b' }}>Client: {org.clientName}</p>
                            </>
                        )}
                        <h2 style={{ marginTop: org ? '0.5rem' : 0 }}>Departments</h2>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ margin: 0 }}>All Departments</h3>
                <button className="btn btn-primary" onClick={() => {
                    console.log('Add Department button clicked');
                    setShowModal(true);
                    setEditingDept(null);
                    setFormData({ name: '' });
                }}>
                    <Plus size={18} /> Add Department
                </button>
            </div>

            <div className="grid">
                {departments.map(dept => (
                    <div key={dept._id} className="card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{ background: '#f1f5f9', padding: '0.75rem', borderRadius: '10px' }}>
                                <Building2 size={24} color="#4f46e5" />
                            </div>
                            <h3 style={{ margin: 0, flex: 1 }}>{dept.name}</h3>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <Link
                                to={`/organizations/${id}/departments/${dept._id}/jobs`}
                                className="btn btn-outline"
                                style={{ flex: 1, justifyContent: 'center', fontSize: '0.875rem' }}
                            >
                                <Briefcase size={16} /> View Jobs
                            </Link>
                            <button
                                className="btn btn-outline"
                                onClick={() => handleEdit(dept)}
                                style={{ padding: '0.5rem 0.75rem' }}
                            >
                                <Edit size={16} />
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={() => handleDelete(dept._id)}
                                style={{ padding: '0.5rem 0.75rem' }}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
                {departments.length === 0 && (
                    <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                        No departments created yet. Click "Add Department" to get started.
                    </p>
                )}
            </div>

            {showModal && (
                <div className="modal-backdrop">
                    <div className="modal" style={{ maxWidth: '500px' }}>
                        <h2>{editingDept ? 'Edit Department' : 'Add New Department'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Department Name <span style={{ color: '#ef4444' }}>*</span></label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    placeholder="e.g. HR, IT, Accounts"
                                    onChange={e => setFormData({ name: e.target.value })}
                                    style={errors.name ? { borderColor: '#ef4444' } : {}}
                                />
                                {errors.name && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem', marginBottom: 0 }}>{errors.name}</p>}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {editingDept ? 'Update' : 'Add'} Department
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    style={{ flex: 1 }}
                                    onClick={() => { setShowModal(false); setErrors({}); setEditingDept(null); }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Departments;
