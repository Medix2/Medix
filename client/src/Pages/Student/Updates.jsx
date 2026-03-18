import React, { useState, useEffect } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { Spin } from 'antd';
import { LuExternalLink } from 'react-icons/lu';
import '../../Styles/PageStyles/Updates.css';

const API_URL = process.env.REACT_APP_API_URL;

const TAGS = ['ALL', 'MDCAT', 'NUMS', 'ARMY', 'OTHERS'];

const tagColors = {
    MDCAT: '#6366f1',
    NUMS: '#10b981',
    ARMY: '#f59e0b',
    OTHERS: '#64748b',
};

const Updates = () => {
    const [updates, setUpdates] = useState([]);
    const [activeTag, setActiveTag] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    const fetchUpdates = async (tag) => {
        setLoading(true);
        try {
            const query = tag && tag !== 'ALL' ? `?tag=${tag}` : '';
            const { data } = await axios.get(`${API_URL}/api/v1/updates/student${query}`);
            if (data.success) {
                setUpdates(data.updates);
            }
        } catch (err) {
            console.error('Error fetching updates:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUpdates(activeTag);
        // Mark updates as seen
        localStorage.setItem('lastSeenUpdatesAt', new Date().toISOString());
    }, [activeTag]);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    // Detect if text contains Urdu/Arabic characters
    const isRTL = (text) => /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    return (
        <StudentLayout title="Updates">
            <div className="upd-page">
                {/* Tag Filters */}
                <div className="upd-tags">
                    {TAGS.map(tag => (
                        <button
                            key={tag}
                            className={`upd-tag ${activeTag === tag ? 'upd-tag-active' : ''}`}
                            onClick={() => setActiveTag(tag)}
                            style={activeTag === tag && tag !== 'ALL' ? { background: tagColors[tag], borderColor: tagColors[tag] } : {}}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                {/* Updates List */}
                <div className="upd-list">
                    {loading ? (
                        <div className="upd-loading"><Spin size="large" /></div>
                    ) : updates.length === 0 ? (
                        <div className="upd-empty">
                            <div className="upd-empty-icon">📭</div>
                            <h4>No updates yet</h4>
                            <p>Check back later for new updates.</p>
                        </div>
                    ) : (
                        updates.map(update => {
                            const isExpanded = expandedId === update._id;
                            const isLong = update.description.length > 200;
                            return (
                                <div className="upd-card" key={update._id}>
                                    <div className="upd-card-header">
                                        <span
                                            className="upd-card-tag"
                                            style={{ background: `${tagColors[update.tag]}20`, color: tagColors[update.tag], borderColor: `${tagColors[update.tag]}40` }}
                                        >
                                            {update.tag}
                                        </span>
                                        <span className="upd-card-date">{formatDate(update.createdAt)}</span>
                                    </div>
                                    <h4 className="upd-card-heading">{update.heading}</h4>
                                    <p className="upd-card-desc" dir={isRTL(update.description) ? 'rtl' : 'ltr'} style={isRTL(update.description) ? { textAlign: 'right' } : {}}>
                                        {isExpanded || !isLong
                                            ? update.description
                                            : `${update.description.slice(0, 200)}...`
                                        }
                                    </p>
                                    {isLong && (
                                        <button className="upd-read-more" onClick={() => toggleExpand(update._id)}>
                                            {isExpanded ? 'Show less' : 'Read more...'}
                                        </button>
                                    )}
                                    {update.link && (
                                        <a href={update.link} target="_blank" rel="noopener noreferrer" className="upd-card-link">
                                            <LuExternalLink size={13} /> View Link
                                        </a>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </StudentLayout>
    );
};

export default Updates;
