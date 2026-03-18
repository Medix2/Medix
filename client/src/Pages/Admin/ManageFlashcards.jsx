import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Layout from '../../Components/Layout';
import { AuthContext } from '../../Context/AuthContext';
import '../../Styles/PageStyles/ManageFlashcards.css';

const API_URL = process.env.REACT_APP_API_URL;

const ManageFlashcards = () => {
    const [auth] = React.useContext(AuthContext);

    // Data
    const [flashcards, setFlashcards] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [chapters, setChapters] = useState([]);
    const [topics, setTopics] = useState([]);
    const [allChapters, setAllChapters] = useState([]);
    const [allTopics, setAllTopics] = useState([]);
    const [flashcardCategories, setFlashcardCategories] = useState([]);

    // Category management
    const [newCatName, setNewCatName] = useState('');
    const [editCatId, setEditCatId] = useState(null);
    const [editCatName, setEditCatName] = useState('');

    // Inline subject/chapter/topic management
    const [newSubjectName, setNewSubjectName] = useState('');
    const [newChapterName, setNewChapterName] = useState('');
    const [newChapterSubject, setNewChapterSubject] = useState('');
    const [newTopicName, setNewTopicName] = useState('');
    const [newTopicSubject, setNewTopicSubject] = useState('');
    const [newTopicChapter, setNewTopicChapter] = useState('');

    // Form
    const [form, setForm] = useState({
        subject: '', chapter: '', topic: '', flashcardCategory: '',
        questionText: '', questionImage: '',
        answerText: '', answerImage: ''
    });
    const [showForm, setShowForm] = useState(false);

    // Edit
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({
        subject: '', chapter: '', topic: '', flashcardCategory: '',
        questionText: '', questionImage: '',
        answerText: '', answerImage: ''
    });
    const [editChapters, setEditChapters] = useState([]);
    const [editTopics, setEditTopics] = useState([]);

    // CSV
    const [csvFile, setCsvFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // Filter & Search
    const [filterSubject, setFilterSubject] = useState('');
    const [filterChapter, setFilterChapter] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchSubjects();
        fetchAllChapters();
        fetchAllTopics();
        fetchFlashcards();
        fetchFlashcardCategories();
    }, []);

    const fetchFlashcardCategories = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard-category/get-all`);
            if (data.success) setFlashcardCategories(data.categories || []);
        } catch (e) { console.error(e); }
    };

    const fetchSubjects = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard-subject/get-all`);
            if (data.success) setSubjects(data.subjects || []);
        } catch (e) { console.error(e); }
    };

    const fetchAllChapters = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard-chapter/get-all`);
            if (data.success) setAllChapters(data.chapters || []);
        } catch (e) { console.error(e); }
    };

    const fetchAllTopics = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard-topic/get-all`);
            if (data.success) setAllTopics(data.topics || []);
        } catch (e) { console.error(e); }
    };

    const fetchFlashcards = async (subjectId, chapterId, search) => {
        setIsLoading(true);
        try {
            const params = {};
            if (subjectId) params.subject = subjectId;
            if (chapterId) params.chapter = chapterId;
            if (search) params.search = search;
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard/get-all`, { params });
            if (data.success) setFlashcards(data.data || []);
        } catch (e) { toast.error('Failed to load flashcards'); }
        finally { setIsLoading(false); }
    };

    // Cascading dropdowns for create form
    useEffect(() => {
        if (form.subject) {
            setChapters(allChapters.filter(c => c.subject?._id === form.subject || c.subject === form.subject));
            setForm(f => ({ ...f, chapter: '', topic: '' }));
        } else { setChapters([]); }
    }, [form.subject, allChapters]);

    useEffect(() => {
        if (form.chapter) {
            setTopics(allTopics.filter(t => t.chapter?._id === form.chapter || t.chapter === form.chapter));
            setForm(f => ({ ...f, topic: '' }));
        } else { setTopics([]); }
    }, [form.chapter, allTopics]);

    // Cascading dropdowns for edit form
    useEffect(() => {
        if (editForm.subject) {
            setEditChapters(allChapters.filter(c => c.subject?._id === editForm.subject || c.subject === editForm.subject));
        } else { setEditChapters([]); }
    }, [editForm.subject, allChapters]);

    useEffect(() => {
        if (editForm.chapter) {
            setEditTopics(allTopics.filter(t => t.chapter?._id === editForm.chapter || t.chapter === editForm.chapter));
        } else { setEditTopics([]); }
    }, [editForm.chapter, allTopics]);

    // Filter handlers
    const handleFilterSubject = (subId) => {
        setFilterSubject(subId);
        setFilterChapter('');
        fetchFlashcards(subId, '', searchQuery);
    };

    const handleFilterChapter = (chapId) => {
        setFilterChapter(chapId);
        fetchFlashcards(filterSubject, chapId, searchQuery);
    };

    // Search handler (debounced)
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchFlashcards(filterSubject, filterChapter, searchQuery);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Create flashcard
    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.subject || !form.chapter || !form.topic) return toast.error('Subject, Chapter, and Topic are required');
        if (!form.questionText && !form.questionImage) return toast.error('Question text or image is required');
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/flashcard/create`, form, {
                headers: { Authorization: auth?.token }
            });
            if (data.success) {
                toast.success('Flashcard created!');
                setForm({ subject: '', chapter: '', topic: '', flashcardCategory: '', questionText: '', questionImage: '', answerText: '', answerImage: '' });
                setShowForm(false);
                fetchFlashcards(filterSubject, filterChapter, searchQuery);
            }
        } catch (e) { toast.error('Failed to create flashcard'); }
    };

    // Edit flashcard
    const openEdit = (fc) => {
        setEditId(fc._id);
        setEditForm({
            subject: fc.subject?._id || '',
            chapter: fc.chapter?._id || '',
            topic: fc.topic?._id || '',
            flashcardCategory: fc.flashcardCategory?._id || '',
            questionText: fc.questionText || '',
            questionImage: fc.questionImage || '',
            answerText: fc.answerText || '',
            answerImage: fc.answerImage || ''
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/flashcard/update/${editId}`, editForm, {
                headers: { Authorization: auth?.token }
            });
            if (data.success) {
                toast.success('Flashcard updated!');
                setEditId(null);
                fetchFlashcards(filterSubject, filterChapter, searchQuery);
            }
        } catch (e) { toast.error('Failed to update'); }
    };

    // Delete flashcard
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this flashcard?')) return;
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/flashcard/delete/${id}`, {
                headers: { Authorization: auth?.token }
            });
            if (data.success) {
                toast.success('Deleted');
                fetchFlashcards(filterSubject, filterChapter, searchQuery);
            }
        } catch (e) { toast.error('Failed to delete'); }
    };

    // CSV Import
    const handleCSVImport = async () => {
        if (!csvFile) return toast.error('Select a CSV file');
        const formData = new FormData();
        formData.append('csvFile', csvFile);
        setIsUploading(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/flashcard/import-csv`, formData, {
                headers: { 'Content-Type': 'multipart/form-data', Authorization: auth?.token }
            });
            if (data.success) {
                toast.success(data.message);
                if (data.errors && data.errors.length > 0) {
                    data.errors.slice(0, 5).forEach(err => toast.error(err, { duration: 5000 }));
                }
                setCsvFile(null);
                fetchFlashcards(filterSubject, filterChapter, searchQuery);
            }
        } catch (e) {
            toast.error(e.response?.data?.message || 'Import failed');
        } finally { setIsUploading(false); }
    };

    const filteredChaptersForFilter = filterSubject
        ? allChapters.filter(c => c.subject?._id === filterSubject || c.subject === filterSubject)
        : allChapters;

    return (
        <Layout>
            <div className="mf-page">
                <div className="mf-header">
                    <h2 className="mf-title">Manage Flashcards</h2>
                    <div className="mf-header-actions">
                        <button className="mf-btn mf-btn--primary" onClick={() => setShowForm(!showForm)}>
                            {showForm ? '✕ Close' : '+ Add Flashcard'}
                        </button>
                    </div>
                </div>

                {/* CSV Import */}
                <div className="mf-csv-section">
                    <h4 className="mf-section-label">Import from CSV</h4>
                    <p className="mf-csv-hint">
                        Columns: <code>Subject, Chapter, Topic, Question, Question image(link), Answer, Answer image(link)</code>
                    </p>
                    <div className="mf-csv-row">
                        <input type="file" accept=".csv" onChange={e => setCsvFile(e.target.files[0])} className="mf-csv-input" />
                        <button className="mf-btn mf-btn--secondary" onClick={handleCSVImport} disabled={isUploading}>
                            {isUploading ? 'Importing...' : 'Import CSV'}
                        </button>
                    </div>
                </div>

                {/* Category Management */}
                <div className="mf-csv-section">
                    <h4 className="mf-section-label">Flashcard Categories</h4>
                    <div className="mf-csv-row" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                        <input
                            type="text"
                            placeholder="New category name..."
                            value={newCatName}
                            onChange={e => setNewCatName(e.target.value)}
                            className="mf-search-input"
                            style={{ maxWidth: '200px' }}
                        />
                        <button className="mf-btn mf-btn--secondary" onClick={async () => {
                            if (!newCatName.trim()) return toast.error('Enter a category name');
                            try {
                                const { data } = await axios.post(`${API_URL}/api/v1/flashcard-category/create`, {
                                    name: newCatName
                                }, { headers: { Authorization: auth?.token } });
                                if (data.success) {
                                    toast.success('Category created!');
                                    setNewCatName('');
                                    fetchFlashcardCategories();
                                } else toast.error(data.message);
                            } catch (e) { toast.error('Failed to create category'); }
                        }}>Add Category</button>
                    </div>
                    {flashcardCategories.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
                            {flashcardCategories.map(cat => (
                                <div key={cat._id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                                    padding: '0.3rem 0.8rem', borderRadius: '20px',
                                    background: 'var(--bg-secondary, #f1f5f9)', fontSize: '0.82rem'
                                }}>
                                    {editCatId === cat._id ? (
                                        <>
                                            <input
                                                type="text" value={editCatName}
                                                onChange={e => setEditCatName(e.target.value)}
                                                style={{ width: '120px', padding: '0.2rem 0.4rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
                                            />
                                            <button onClick={async () => {
                                                if (!editCatName.trim()) return toast.error('Name required');
                                                try {
                                                    const { data } = await axios.put(`${API_URL}/api/v1/flashcard-category/update/${cat._id}`, {
                                                        name: editCatName
                                                    }, { headers: { Authorization: auth?.token } });
                                                    if (data.success) { toast.success('Updated!'); setEditCatId(null); fetchFlashcardCategories(); }
                                                    else toast.error(data.message);
                                                } catch (e) { toast.error('Failed to update'); }
                                            }} style={{ background: 'none', border: 'none', color: '#16a34a', cursor: 'pointer', fontSize: '0.9rem', padding: 0 }}>✓</button>
                                            <button onClick={() => setEditCatId(null)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.9rem', padding: 0 }}>✕</button>
                                        </>
                                    ) : (
                                        <>
                                            <span>{cat.name}</span>
                                            <button onClick={() => { setEditCatId(cat._id); setEditCatName(cat.name); }} style={{
                                                background: 'none', border: 'none', color: '#3b82f6',
                                                cursor: 'pointer', fontSize: '0.85rem', padding: 0
                                            }}>✎</button>
                                            <button onClick={async () => {
                                                if (!window.confirm(`Delete "${cat.name}"?`)) return;
                                                try {
                                                    await axios.delete(`${API_URL}/api/v1/flashcard-category/delete/${cat._id}`, {
                                                        headers: { Authorization: auth?.token }
                                                    });
                                                    toast.success('Deleted'); fetchFlashcardCategories();
                                                } catch (e) { toast.error('Failed'); }
                                            }} style={{
                                                background: 'none', border: 'none', color: '#dc2626',
                                                cursor: 'pointer', fontSize: '0.9rem', padding: 0
                                            }}>✕</button>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Subject / Chapter / Topic Management */}
                <div className="mf-csv-section">
                    <h4 className="mf-section-label">Flashcard Subjects / Chapters / Topics</h4>
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>

                        {/* Subjects */}
                        <div style={{ flex: '1', minWidth: '200px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem', display: 'block' }}>Subjects</label>
                            <div className="mf-csv-row" style={{ gap: '0.4rem', marginBottom: '0.5rem' }}>
                                <input
                                    value={newSubjectName} onChange={e => setNewSubjectName(e.target.value)}
                                    placeholder="New subject name"
                                    className="mf-search-input" style={{ maxWidth: '160px' }}
                                />
                                <button className="mf-btn mf-btn--secondary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }} onClick={async () => {
                                    if (!newSubjectName.trim()) return toast.error('Enter subject name');
                                    try {
                                        const { data } = await axios.post(`${API_URL}/api/v1/flashcard-subject/create`, { name: newSubjectName }, { headers: { Authorization: auth?.token } });
                                        if (data.success) { toast.success('Subject created!'); setNewSubjectName(''); fetchSubjects(); }
                                        else toast.error(data.message);
                                    } catch (e) { toast.error('Failed'); }
                                }}>Add</button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                                {subjects.map(s => (
                                    <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                                        <span>{s.name}</span>
                                        <button onClick={async () => {
                                            if (!window.confirm(`Delete "${s.name}"?`)) return;
                                            try { await axios.delete(`${API_URL}/api/v1/flashcard-subject/delete/${s._id}`, { headers: { Authorization: auth?.token } }); toast.success('Deleted'); fetchSubjects(); } catch (e) { toast.error('Failed'); }
                                        }} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}>✕</button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Chapters */}
                        <div style={{ flex: '1', minWidth: '250px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem', display: 'block' }}>Chapters</label>
                            <div className="mf-csv-row" style={{ gap: '0.4rem', marginBottom: '0.5rem' }}>
                                <select value={newChapterSubject} onChange={e => setNewChapterSubject(e.target.value)} style={{ maxWidth: '120px', padding: '0.3rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
                                    <option value="">Subject</option>
                                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                                <input
                                    value={newChapterName} onChange={e => setNewChapterName(e.target.value)}
                                    placeholder="Chapter name"
                                    className="mf-search-input" style={{ maxWidth: '140px' }}
                                />
                                <button className="mf-btn mf-btn--secondary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }} onClick={async () => {
                                    if (!newChapterName.trim() || !newChapterSubject) return toast.error('Select subject & enter name');
                                    try {
                                        const { data } = await axios.post(`${API_URL}/api/v1/flashcard-chapter/create`, { name: newChapterName, subject: newChapterSubject }, { headers: { Authorization: auth?.token } });
                                        if (data.success) { toast.success('Chapter created!'); setNewChapterName(''); fetchAllChapters(); }
                                        else toast.error(data.message);
                                    } catch (e) { toast.error('Failed'); }
                                }}>Add</button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                                {allChapters.map(c => (
                                    <div key={c._id} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                                        <span>{c.subject?.name || ''} → {c.name}</span>
                                        <button onClick={async () => {
                                            if (!window.confirm(`Delete "${c.name}"?`)) return;
                                            try { await axios.delete(`${API_URL}/api/v1/flashcard-chapter/delete/${c._id}`, { headers: { Authorization: auth?.token } }); toast.success('Deleted'); fetchAllChapters(); } catch (e) { toast.error('Failed'); }
                                        }} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}>✕</button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Topics */}
                        <div style={{ flex: '1', minWidth: '300px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.3rem', display: 'block' }}>Topics</label>
                            <div className="mf-csv-row" style={{ gap: '0.4rem', marginBottom: '0.5rem' }}>
                                <select value={newTopicSubject} onChange={e => { setNewTopicSubject(e.target.value); setNewTopicChapter(''); }} style={{ maxWidth: '110px', padding: '0.3rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
                                    <option value="">Subject</option>
                                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                                <select value={newTopicChapter} onChange={e => setNewTopicChapter(e.target.value)} style={{ maxWidth: '120px', padding: '0.3rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
                                    <option value="">Chapter</option>
                                    {allChapters.filter(c => (c.subject?._id || c.subject) === newTopicSubject).map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                                <input
                                    value={newTopicName} onChange={e => setNewTopicName(e.target.value)}
                                    placeholder="Topic name"
                                    className="mf-search-input" style={{ maxWidth: '130px' }}
                                />
                                <button className="mf-btn mf-btn--secondary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }} onClick={async () => {
                                    if (!newTopicName.trim() || !newTopicSubject || !newTopicChapter) return toast.error('Select subject, chapter & enter name');
                                    try {
                                        const { data } = await axios.post(`${API_URL}/api/v1/flashcard-topic/create`, { name: newTopicName, subject: newTopicSubject, chapter: newTopicChapter }, { headers: { Authorization: auth?.token } });
                                        if (data.success) { toast.success('Topic created!'); setNewTopicName(''); fetchAllTopics(); }
                                        else toast.error(data.message);
                                    } catch (e) { toast.error('Failed'); }
                                }}>Add</button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                                {allTopics.map(t => (
                                    <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                                        <span>{t.chapter?.name || ''} → {t.name}</span>
                                        <button onClick={async () => {
                                            if (!window.confirm(`Delete "${t.name}"?`)) return;
                                            try { await axios.delete(`${API_URL}/api/v1/flashcard-topic/delete/${t._id}`, { headers: { Authorization: auth?.token } }); toast.success('Deleted'); fetchAllTopics(); } catch (e) { toast.error('Failed'); }
                                        }} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}>✕</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Add Form */}
                {showForm && (
                    <form className="mf-form" onSubmit={handleCreate}>
                        <h4 className="mf-section-label">New Flashcard</h4>
                        <div className="mf-form-grid">
                            <div className="mf-field">
                                <label>Category</label>
                                <select value={form.flashcardCategory} onChange={e => setForm({ ...form, flashcardCategory: e.target.value })}>
                                    <option value="">No Category</option>
                                    {flashcardCategories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="mf-field">
                                <label>Subject *</label>
                                <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                                    <option value="">Select Subject</option>
                                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="mf-field">
                                <label>Chapter *</label>
                                <select value={form.chapter} onChange={e => setForm({ ...form, chapter: e.target.value })} disabled={!form.subject}>
                                    <option value="">Select Chapter</option>
                                    {chapters.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="mf-field">
                                <label>Topic *</label>
                                <select value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} disabled={!form.chapter}>
                                    <option value="">Select Topic</option>
                                    {topics.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="mf-form-grid mf-form-grid--2">
                            <div className="mf-field">
                                <label>Question Text</label>
                                <textarea value={form.questionText} onChange={e => setForm({ ...form, questionText: e.target.value })} rows={3} placeholder="Enter question..." />
                            </div>
                            <div className="mf-field">
                                <label>Question Image URL</label>
                                <input type="text" value={form.questionImage} onChange={e => setForm({ ...form, questionImage: e.target.value })} placeholder="https://..." />
                            </div>
                        </div>
                        <div className="mf-form-grid mf-form-grid--2">
                            <div className="mf-field">
                                <label>Answer Text</label>
                                <textarea value={form.answerText} onChange={e => setForm({ ...form, answerText: e.target.value })} rows={3} placeholder="Enter answer..." />
                            </div>
                            <div className="mf-field">
                                <label>Answer Image URL</label>
                                <input type="text" value={form.answerImage} onChange={e => setForm({ ...form, answerImage: e.target.value })} placeholder="https://..." />
                            </div>
                        </div>
                        <button type="submit" className="mf-btn mf-btn--primary">Create Flashcard</button>
                    </form>
                )}

                {/* Search + Filters */}
                <div className="mf-filters">
                    <input
                        type="text"
                        className="mf-search-input"
                        placeholder="🔍 Search questions or answers..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                    <select value={filterSubject} onChange={e => handleFilterSubject(e.target.value)}>
                        <option value="">All Subjects</option>
                        {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                    <select value={filterChapter} onChange={e => handleFilterChapter(e.target.value)} disabled={!filterSubject}>
                        <option value="">All Chapters</option>
                        {filteredChaptersForFilter.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <span className="mf-count">{flashcards.length} flashcards</span>
                </div>

                {/* Edit Modal */}
                {editId && (
                    <div className="mf-modal-overlay" onClick={() => setEditId(null)}>
                        <div className="mf-modal" onClick={e => e.stopPropagation()}>
                            <div className="mf-modal-header">
                                <h3>Edit Flashcard</h3>
                                <button className="mf-modal-close" onClick={() => setEditId(null)}>✕</button>
                            </div>
                            <form onSubmit={handleUpdate}>
                                <div className="mf-form-grid">
                                    <div className="mf-field">
                                        <label>Category</label>
                                        <select value={editForm.flashcardCategory} onChange={e => setEditForm({ ...editForm, flashcardCategory: e.target.value })}>
                                            <option value="">No Category</option>
                                            {flashcardCategories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="mf-field">
                                        <label>Subject *</label>
                                        <select value={editForm.subject} onChange={e => setEditForm({ ...editForm, subject: e.target.value, chapter: '', topic: '' })}>
                                            <option value="">Select Subject</option>
                                            {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="mf-field">
                                        <label>Chapter *</label>
                                        <select value={editForm.chapter} onChange={e => setEditForm({ ...editForm, chapter: e.target.value, topic: '' })} disabled={!editForm.subject}>
                                            <option value="">Select Chapter</option>
                                            {editChapters.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="mf-field">
                                        <label>Topic *</label>
                                        <select value={editForm.topic} onChange={e => setEditForm({ ...editForm, topic: e.target.value })} disabled={!editForm.chapter}>
                                            <option value="">Select Topic</option>
                                            {editTopics.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="mf-form-grid mf-form-grid--2">
                                    <div className="mf-field">
                                        <label>Question Text</label>
                                        <textarea value={editForm.questionText} onChange={e => setEditForm({ ...editForm, questionText: e.target.value })} rows={3} />
                                    </div>
                                    <div className="mf-field">
                                        <label>Question Image URL</label>
                                        <input type="text" value={editForm.questionImage} onChange={e => setEditForm({ ...editForm, questionImage: e.target.value })} />
                                    </div>
                                </div>
                                <div className="mf-form-grid mf-form-grid--2">
                                    <div className="mf-field">
                                        <label>Answer Text</label>
                                        <textarea value={editForm.answerText} onChange={e => setEditForm({ ...editForm, answerText: e.target.value })} rows={3} />
                                    </div>
                                    <div className="mf-field">
                                        <label>Answer Image URL</label>
                                        <input type="text" value={editForm.answerImage} onChange={e => setEditForm({ ...editForm, answerImage: e.target.value })} />
                                    </div>
                                </div>
                                <div className="mf-modal-actions">
                                    <button type="button" className="mf-btn mf-btn--ghost" onClick={() => setEditId(null)}>Cancel</button>
                                    <button type="submit" className="mf-btn mf-btn--primary">Save Changes</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Table */}
                {isLoading ? (
                    <div className="mf-loading">Loading...</div>
                ) : flashcards.length === 0 ? (
                    <div className="mf-empty">No flashcards found. Add one or import from CSV.</div>
                ) : (
                    <div className="mf-table-wrap">
                        <table className="mf-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Category</th>
                                    <th>Subject</th>
                                    <th>Chapter</th>
                                    <th>Topic</th>
                                    <th>Question</th>
                                    <th>Answer</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {flashcards.map((fc, i) => (
                                    <tr key={fc._id}>
                                        <td>{i + 1}</td>
                                        <td>{fc.flashcardCategory?.name || '-'}</td>
                                        <td>{fc.subject?.name || '-'}</td>
                                        <td>{fc.chapter?.name || '-'}</td>
                                        <td>{fc.topic?.name || '-'}</td>
                                        <td className="mf-td-q">
                                            {fc.questionText && <span>{fc.questionText.substring(0, 60)}{fc.questionText.length > 60 ? '...' : ''}</span>}
                                            {fc.questionImage && <img src={fc.questionImage} alt="" className="mf-thumb" />}
                                        </td>
                                        <td className="mf-td-a">
                                            {fc.answerText && <span>{fc.answerText.substring(0, 60)}{fc.answerText.length > 60 ? '...' : ''}</span>}
                                            {fc.answerImage && <img src={fc.answerImage} alt="" className="mf-thumb" />}
                                        </td>
                                        <td>
                                            <div className="mf-action-btns">
                                                <button className="mf-btn-edit" onClick={() => openEdit(fc)}>Edit</button>
                                                <button className="mf-btn-del" onClick={() => handleDelete(fc._id)}>Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default ManageFlashcards;
