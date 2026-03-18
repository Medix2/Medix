import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FaTrash, FaCheck, FaEye, FaBan, FaPen } from 'react-icons/fa';
import '../../Styles/PageStyles/ReportedQuestions.css';
import { AuthContext } from '../../Context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL;

const ReportedQuestions = () => {
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('');
    const [expandedId, setExpandedId] = useState(null);
    const [auth] = React.useContext(AuthContext);
    const [editMcq, setEditMcq] = useState(null);
    const [editForm, setEditForm] = useState({ questionText: '', questionImage: '', options: ['', '', '', ''], answer: '', explanation: '', explanationImage: '', difficulty: 'medium' });
    const [editSaving, setEditSaving] = useState(false);

    const openEditMcq = (mcq) => {
        setEditMcq(mcq);
        setEditForm({
            questionText: mcq.questionText || '',
            questionImage: mcq.questionImage || '',
            options: [...(mcq.options || ['', '', '', ''])],
            answer: mcq.answer || '',
            explanation: mcq.explanation || '',
            explanationImage: mcq.explanationImage || '',
            difficulty: mcq.difficulty || 'medium'
        });
    };

    const handleEditOption = (index, value) => {
        setEditForm(prev => {
            const opts = [...prev.options];
            opts[index] = value;
            return { ...prev, options: opts };
        });
    };

    const handleEditSave = async () => {
        setEditSaving(true);
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/mcqs/update-mcq/${editMcq._id}`, editForm, {
                headers: { Authorization: auth?.token }
            });
            if (data.success) {
                toast.success('MCQ updated successfully!');
                // Update the MCQ data in reports
                setReports(prev => prev.map(r => {
                    if (r.mcq?._id === editMcq._id) {
                        return { ...r, mcq: { ...r.mcq, ...editForm } };
                    }
                    return r;
                }));
                setEditMcq(null);
            }
        } catch (err) {
            toast.error('Failed to update MCQ');
        } finally {
            setEditSaving(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [filterStatus]);

    const fetchReports = async () => {
        setIsLoading(true);
        try {
            const params = filterStatus ? `?status=${filterStatus}` : '';
            const { data } = await axios.get(`${API_URL}/api/v1/reported-questions/all${params}`);
            if (data.success) setReports(data.data);
        } catch (err) {
            toast.error('Failed to load reports');
        } finally {
            setIsLoading(false);
        }
    };

    const updateStatus = async (reportId, status) => {
        try {
            await axios.put(`${API_URL}/api/v1/reported-questions/status/${reportId}`, { status });
            setReports(prev => prev.map(r => r._id === reportId ? { ...r, status } : r));
            toast.success(`Report marked as ${status}`);
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const deleteReport = async (reportId) => {
        if (!window.confirm('Delete this report?')) return;
        try {
            await axios.delete(`${API_URL}/api/v1/reported-questions/${reportId}`);
            setReports(prev => prev.filter(r => r._id !== reportId));
            toast.success('Report deleted');
        } catch (err) {
            toast.error('Failed to delete');
        }
    };

    const statusColors = {
        pending: '#f59e0b',
        reviewed: '#3b82f6',
        resolved: '#22c55e',
        dismissed: '#6b7280'
    };

    const pendingCount = reports.filter(r => r.status === 'pending').length;

    return (
        <>
            <Layout title="Reported Questions">
                <div className="rq-page">
                    <div className="rq-header">
                        <div>
                            <h2 className="rq-title">⚠ Reported Questions</h2>
                            <p className="rq-subtitle">{reports.length} total reports · {pendingCount} pending</p>
                        </div>
                        <select
                            className="rq-filter"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="">All Reports</option>
                            <option value="pending">Pending</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="resolved">Resolved</option>
                            <option value="dismissed">Dismissed</option>
                        </select>
                    </div>

                    {isLoading ? (
                        <div className="rq-loading">Loading reports...</div>
                    ) : reports.length === 0 ? (
                        <div className="rq-empty">
                            <h3>No Reports Found</h3>
                            <p>No question reports to show.</p>
                        </div>
                    ) : (
                        <div className="rq-list">
                            {reports.map((report) => {
                                const mcq = report.mcq;
                                const isExpanded = expandedId === report._id;

                                return (
                                    <div key={report._id} className={`rq-card ${isExpanded ? 'rq-card--expanded' : ''}`}>
                                        <div className="rq-card-top" onClick={() => setExpandedId(isExpanded ? null : report._id)}>
                                            <div className="rq-card-info">
                                                <div className="rq-tags">
                                                    <span className="rq-status-badge" style={{ background: `${statusColors[report.status]}20`, color: statusColors[report.status], border: `1px solid ${statusColors[report.status]}40` }}>
                                                        {report.status}
                                                    </span>
                                                    {report.issueTypes.map((t, i) => (
                                                        <span key={i} className="rq-issue-tag">{t}</span>
                                                    ))}
                                                </div>
                                                <p className="rq-question-preview">
                                                    {mcq?.questionText?.slice(0, 120) || 'Image-based question'}
                                                    {mcq?.questionText?.length > 120 ? '...' : ''}
                                                </p>
                                                <div className="rq-meta">
                                                    <span>By: <strong>{report.user?.name || 'Unknown'}</strong></span>
                                                    <span>{mcq?.subject?.name} › {mcq?.chapter?.name} › {mcq?.topic?.name}</span>
                                                    <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="rq-actions" onClick={(e) => e.stopPropagation()}>
                                                <button className="rq-action-btn rq-action--view" onClick={() => setExpandedId(isExpanded ? null : report._id)} title="View Details">
                                                    <FaEye />
                                                </button>
                                                {report.status === 'pending' && (
                                                    <>
                                                        <button className="rq-action-btn rq-action--resolve" onClick={() => updateStatus(report._id, 'resolved')} title="Resolve">
                                                            <FaCheck />
                                                        </button>
                                                        <button className="rq-action-btn rq-action--dismiss" onClick={() => updateStatus(report._id, 'dismissed')} title="Dismiss">
                                                            <FaBan />
                                                        </button>
                                                    </>
                                                )}
                                                <button className="rq-action-btn rq-action--delete" onClick={() => deleteReport(report._id)} title="Delete">
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </div>

                                        {isExpanded && mcq && (
                                            <div className="rq-expanded">
                                                {report.description && (
                                                    <div className="rq-description">
                                                        <strong>Student's Description:</strong>
                                                        <p>{report.description}</p>
                                                    </div>
                                                )}

                                                <div className="rq-question-full">
                                                    {mcq.questionImage && (
                                                        <img src={mcq.questionImage} alt="Question" className="rq-q-image" />
                                                    )}
                                                    {mcq.questionText && <p className="rq-q-text">{mcq.questionText}</p>}
                                                </div>

                                                <div className="rq-options">
                                                    {mcq.options?.map((opt, i) => {
                                                        const correctIndex = mcq.answer ? mcq.answer.charCodeAt(0) - 65 : -1;
                                                        return (
                                                            <div key={i} className={`rq-option ${i === correctIndex ? 'rq-option--correct' : ''}`}>
                                                                <span className="rq-option-letter">{String.fromCharCode(65 + i)}</span>
                                                                <span>{opt}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>

                                                {mcq.explanation && (
                                                    <div className="rq-explanation">
                                                        <strong>Explanation:</strong> {mcq.explanation}
                                                    </div>
                                                )}

                                                <div className="rq-status-actions">
                                                    <span>Change Status:</span>
                                                    {['pending', 'reviewed', 'resolved', 'dismissed'].map(s => (
                                                        <button
                                                            key={s}
                                                            className={`rq-status-btn ${report.status === s ? 'rq-status-btn--active' : ''}`}
                                                            style={{ '--status-color': statusColors[s] }}
                                                            onClick={() => updateStatus(report._id, s)}
                                                        >
                                                            {s}
                                                        </button>
                                                    ))}
                                                </div>

                                                <button className="rq-edit-mcq-btn" onClick={() => openEditMcq(mcq)}>
                                                    <FaPen /> Edit & Fix MCQ
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </Layout>

            {/* Edit MCQ Modal */}
            {
                editMcq && (
                    <div className="report-modal-overlay" onClick={() => setEditMcq(null)}>
                        <div className="report-modal rq-edit-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="report-modal-header">
                                <h3>Edit MCQ</h3>
                                <button className="report-modal-close" onClick={() => setEditMcq(null)}>×</button>
                            </div>

                            <div className="rq-edit-form">
                                <div className="rq-edit-field">
                                    <label>Question Text</label>
                                    <textarea value={editForm.questionText} onChange={(e) => setEditForm({ ...editForm, questionText: e.target.value })} rows={3} />
                                </div>
                                <div className="rq-edit-field">
                                    <label>Question Image URL</label>
                                    <input type="text" value={editForm.questionImage} onChange={(e) => setEditForm({ ...editForm, questionImage: e.target.value })} placeholder="https://..." />
                                </div>

                                <label className="rq-edit-section-label">Options</label>
                                {editForm.options.map((opt, i) => (
                                    <div key={i} className="rq-edit-option-row">
                                        <span className={`rq-edit-option-letter ${editForm.answer === String.fromCharCode(65 + i) ? 'rq-edit-option-letter--correct' : ''}`}>
                                            {String.fromCharCode(65 + i)}
                                        </span>
                                        <input type="text" value={opt} onChange={(e) => handleEditOption(i, e.target.value)} />
                                    </div>
                                ))}

                                <div className="rq-edit-row">
                                    <div className="rq-edit-field">
                                        <label>Correct Answer</label>
                                        <select value={editForm.answer} onChange={(e) => setEditForm({ ...editForm, answer: e.target.value })}>
                                            {editForm.options.map((_, i) => (
                                                <option key={i} value={String.fromCharCode(65 + i)}>{String.fromCharCode(65 + i)}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="rq-edit-field">
                                        <label>Difficulty</label>
                                        <select value={editForm.difficulty} onChange={(e) => setEditForm({ ...editForm, difficulty: e.target.value })}>
                                            <option value="easy">Easy</option>
                                            <option value="medium">Medium</option>
                                            <option value="hard">Hard</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="rq-edit-field">
                                    <label>Explanation</label>
                                    <textarea value={editForm.explanation} onChange={(e) => setEditForm({ ...editForm, explanation: e.target.value })} rows={3} />
                                </div>
                                <div className="rq-edit-field">
                                    <label>Explanation Image URL</label>
                                    <input type="text" value={editForm.explanationImage} onChange={(e) => setEditForm({ ...editForm, explanationImage: e.target.value })} placeholder="https://..." />
                                </div>

                                <div className="report-modal-footer">
                                    <button className="report-submit-btn" onClick={handleEditSave} disabled={editSaving}>
                                        {editSaving ? 'Saving...' : '✓ Save Changes'}
                                    </button>
                                    <button className="report-cancel-btn" onClick={() => setEditMcq(null)}>Cancel</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
};

export default ReportedQuestions;
