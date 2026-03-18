import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import { Spin, Modal } from 'antd';
import toast from 'react-hot-toast';
import { LuPlus, LuPencil, LuTrash2, LuExternalLink } from 'react-icons/lu';
import '../../Styles/PageStyles/Updates.css';

const API_URL = process.env.REACT_APP_API_URL;

const TAGS = ['MDCAT', 'NUMS', 'ARMY', 'OTHERS'];

const ManageUpdates = () => {
    const [updates, setUpdates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ tag: 'MDCAT', heading: '', description: '', link: '' });

    const fetchUpdates = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/updates/all`);
            if (data.success) setUpdates(data.updates);
        } catch (err) {
            console.error('Error fetching updates:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUpdates();
    }, []);

    const handleSubmit = async () => {
        if (!form.heading.trim() || !form.description.trim()) {
            return toast.error('Please fill all fields');
        }
        try {
            if (editingId) {
                const { data } = await axios.put(`${API_URL}/api/v1/updates/edit/${editingId}`, form);
                if (data.success) {
                    toast.success('Update edited');
                    fetchUpdates();
                }
            } else {
                const { data } = await axios.post(`${API_URL}/api/v1/updates/create`, form);
                if (data.success) {
                    toast.success('Update created');
                    fetchUpdates();
                }
            }
            resetForm();
        } catch (err) {
            toast.error('Failed to save update');
        }
    };

    const handleEdit = (update) => {
        setForm({ tag: update.tag, heading: update.heading, description: update.description, link: update.link || '' });
        setEditingId(update._id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        Modal.confirm({
            title: 'Delete this update?',
            content: 'This action cannot be undone.',
            okText: 'Delete',
            okType: 'danger',
            onOk: async () => {
                try {
                    await axios.delete(`${API_URL}/api/v1/updates/delete/${id}`);
                    toast.success('Update deleted');
                    fetchUpdates();
                } catch (err) {
                    toast.error('Failed to delete');
                }
            },
        });
    };

    const resetForm = () => {
        setForm({ tag: 'MDCAT', heading: '', description: '', link: '' });
        setEditingId(null);
        setShowForm(false);
    };

    const tagColors = {
        MDCAT: '#6366f1',
        NUMS: '#10b981',
        ARMY: '#f59e0b',
        OTHERS: '#64748b',
    };

    return (
        <Layout title="Manage Updates">
            <div className="mupd-page">
                <div className="mupd-header">
                    <h3 className="mupd-title">📢 Manage Updates</h3>
                    <button className="mupd-add-btn" onClick={() => { resetForm(); setShowForm(true); }}>
                        <LuPlus /> Add Update
                    </button>
                </div>

                {/* Create/Edit Form */}
                {showForm && (
                    <div className="mupd-form">
                        <h4 className="mupd-form-title">{editingId ? 'Edit Update' : 'Create New Update'}</h4>
                        <div className="mupd-form-field">
                            <label>Update Tag</label>
                            <div className="mupd-tag-select">
                                {TAGS.map(tag => (
                                    <button
                                        key={tag}
                                        className={`mupd-tag-option ${form.tag === tag ? 'mupd-tag-selected' : ''}`}
                                        onClick={() => setForm({ ...form, tag })}
                                        style={form.tag === tag ? { background: tagColors[tag], borderColor: tagColors[tag], color: 'white' } : {}}
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mupd-form-field">
                            <label>Heading</label>
                            <input
                                type="text"
                                placeholder="Enter heading of update"
                                value={form.heading}
                                onChange={(e) => setForm({ ...form, heading: e.target.value })}
                            />
                        </div>
                        <div className="mupd-form-field">
                            <label>Description</label>
                            <textarea
                                placeholder="Enter update description..."
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                rows={5}
                            />
                        </div>
                        <div className="mupd-form-field">
                            <label>Link (Optional)</label>
                            <input
                                type="url"
                                placeholder="https://example.com"
                                value={form.link}
                                onChange={(e) => setForm({ ...form, link: e.target.value })}
                            />
                        </div>
                        <div className="mupd-form-actions">
                            <button className="mupd-cancel-btn" onClick={resetForm}>Cancel</button>
                            <button className="mupd-save-btn" onClick={handleSubmit}>
                                {editingId ? 'Save Changes' : 'Publish Update'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Updates List */}
                <div className="mupd-list">
                    {loading ? (
                        <div className="mupd-loading"><Spin size="large" /></div>
                    ) : updates.length === 0 ? (
                        <div className="mupd-empty">No updates created yet.</div>
                    ) : (
                        updates.map(update => (
                            <div className="mupd-card" key={update._id}>
                                <div className="mupd-card-top">
                                    <span
                                        className="mupd-card-tag"
                                        style={{ background: `${tagColors[update.tag]}20`, color: tagColors[update.tag], borderColor: `${tagColors[update.tag]}40` }}
                                    >
                                        {update.tag}
                                    </span>
                                    <span className="mupd-card-date">
                                        {new Date(update.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                    <div className="mupd-card-actions">
                                        <button className="mupd-edit-btn" onClick={() => handleEdit(update)}><LuPencil /></button>
                                        <button className="mupd-delete-btn" onClick={() => handleDelete(update._id)}><LuTrash2 /></button>
                                    </div>
                                </div>
                                <h4 className="mupd-card-heading">{update.heading}</h4>
                                <p className="mupd-card-desc">{update.description}</p>
                                {update.link && (
                                    <a href={update.link} target="_blank" rel="noopener noreferrer" className="mupd-card-link">
                                        <LuExternalLink size={13} /> {update.link}
                                    </a>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default ManageUpdates;
