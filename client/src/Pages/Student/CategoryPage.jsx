import React, { useState, useEffect } from "react";
import StudentLayout from '../../Components/StudentLayout';
import { NavLink, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import axios from "axios";
import { IoMdArrowDropdown } from "react-icons/io";
import '../../Styles/PageStyles/CategoryPage.css';
import { FaExternalLinkAlt } from "react-icons/fa";
import { Spin, Modal } from 'antd';

const API_URL = process.env.REACT_APP_API_URL;

const CategoryPage = () => {
    const { slug } = useParams();
    const [category, setCategory] = useState(null);
    const [openSubjects, setOpenSubjects] = useState({});
    const [openChapters, setOpenChapters] = useState({});
    const [studyMaterials, setStudyMaterials] = useState([]);
    const [loadingMaterials, setLoadingMaterials] = useState(false);
    const [selectedLecture, setSelectedLecture] = useState(null);
    const [isLectureModalOpen, setIsLectureModalOpen] = useState(false);
    const [viewingMaterial, setViewingMaterial] = useState(null);
    const [loadingProgress, setLoadingProgress] = useState(0);

    // Convert Google Drive links to embeddable preview URLs
    const getEmbedUrl = (url) => {
        if (!url) return '';
        // Match: drive.google.com/file/d/FILE_ID/view
        const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
        if (fileMatch) return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
        // Match: drive.google.com/open?id=FILE_ID
        const openMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
        if (openMatch) return `https://drive.google.com/file/d/${openMatch[1]}/preview`;
        // Match: docs.google.com/document/d/FILE_ID or spreadsheets/presentation
        const docsMatch = url.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([^/]+)/);
        if (docsMatch) return `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`;
        return url;
    };

    // Get Google Drive download URL
    const getDownloadUrl = (url) => {
        if (!url) return null;
        const fileMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
        if (fileMatch) return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`;
        const openMatch = url.match(/drive\.google\.com\/open\?id=([^&]+)/);
        if (openMatch) return `https://drive.google.com/uc?export=download&id=${openMatch[1]}`;
        return null;
    };

    const fetchCategoryBySlug = async () => {
        try {
            const categoryResponse = await axios.get(`${API_URL}/api/v1/category/get-category/${slug}`);
            setCategory(categoryResponse.data.category);
        } catch (err) {
            toast.error("Failed to fetch category data.");
            console.error("Fetch Error:", err);
        }
    };

    useEffect(() => {
        if (slug) {
            setLoadingProgress(0);
            fetchCategoryBySlug();
        }
    }, [slug]);

    // Animated progress counter
    useEffect(() => {
        if (!category) {
            const interval = setInterval(() => {
                setLoadingProgress(prev => {
                    if (prev >= 95) { clearInterval(interval); return 95; }
                    const increment = prev < 30 ? 8 : prev < 60 ? 4 : prev < 85 ? 2 : 0.5;
                    return Math.min(prev + increment, 95);
                });
            }, 120);
            return () => clearInterval(interval);
        } else {
            setLoadingProgress(100);
        }
    }, [category]);

    useEffect(() => {
        const fetchAllMaterials = async () => {
            if (!category?.contentType || !Array.isArray(category.topics) || category.topics.length === 0) {
                setStudyMaterials([]);
                setLoadingMaterials(false);
                return;
            }

            setLoadingMaterials(true);
            const allMaterials = [];

            const topicPromises = category.topics.map(async (topicIdOrObject) => {
                const topicSlug = typeof topicIdOrObject === 'object' && topicIdOrObject._id ? topicIdOrObject.slug : topicIdOrObject;
                try {
                    const topicResponse = await axios.get(`${API_URL}/api/v1/topic/single-topic/${topicSlug}`);
                    return topicResponse.data.topic;
                } catch (error) {
                    console.error(`Error fetching topic with slug ${topicSlug}:`, error);
                    return null;
                }
            });

            const fullTopics = (await Promise.all(topicPromises)).filter(topic => topic !== null);

            for (const topic of fullTopics) {
                let fetchedItems = [];
                if (category.contentType === "Lectures") {
                    const lectureIds = topic?.Lecture || [];
                    if (Array.isArray(lectureIds) && lectureIds.length > 0) {
                        const lecturePromises = lectureIds.map(async (id) => {
                            try {
                                const response = await axios.get(`${API_URL}/api/v1/lecture/single-Lecture/${id}`);
                                return response.data;
                            } catch (error) {
                                console.error(`Error fetching lecture ID ${id} for topic ${topic.name}:`, error);
                                return null;
                            }
                        });
                        fetchedItems = (await Promise.all(lecturePromises)).filter(item => item !== null);
                    }
                } else {
                    const materialIds = topic?.studyMaterial || [];
                    const materialPromises = materialIds.map(async (id) => {
                        try {
                            const response = await axios.get(`${API_URL}/api/v1/material/single-material/${id}`);
                            return response.data;
                        } catch (error) {
                            console.error(`Error fetching study material ID ${id} for topic ${topic.slug}:`, error);
                            return null;
                        }
                    });
                    fetchedItems = (await Promise.all(materialPromises)).filter(item => item !== null);
                }
                allMaterials.push(...fetchedItems);
            }

            setStudyMaterials(allMaterials);
            setLoadingMaterials(false);
        };

        fetchAllMaterials();
    }, [category]);

    const toggleSubject = (subjectId) => {
        setOpenSubjects({ ...openSubjects, [subjectId]: !openSubjects[subjectId] });
    };

    const toggleChapter = (chapterId) => {
        setOpenChapters({ ...openChapters, [chapterId]: !openChapters[chapterId] });
    };

    const getTopicNavLink = (topic) => {
        if (category.contentType === "MCQs") {
            return `/student/topic/mcqs/${topic.slug}`;
        } else if (category.contentType === "Study Material" || category.contentType === "Lectures") {
            return null;
        }
        return `/student/topic/${topic.slug}`;
    };

    const handleOpenLecture = (lecture) => {
        setSelectedLecture(lecture);
        setIsLectureModalOpen(true);
    };

    const handleCloseLectureModal = () => {
        setIsLectureModalOpen(false);
        setSelectedLecture(null);
    };

    if (!category) {
        return (
            <StudentLayout title="Loading...">
                <div className="catpage-loader">
                    <div className="catpage-loader-circle">
                        <svg className="catpage-loader-svg" viewBox="0 0 120 120">
                            <circle className="catpage-loader-track" cx="60" cy="60" r="52" />
                            <circle
                                className="catpage-loader-fill"
                                cx="60" cy="60" r="52"
                                style={{ strokeDashoffset: 327 - (327 * loadingProgress) / 100 }}
                            />
                        </svg>
                        <span className="catpage-loader-pct">{Math.round(loadingProgress)}%</span>
                    </div>
                    <p className="catpage-loader-text">Loading content...</p>
                </div>
            </StudentLayout>
        );
    }

    // Convert any YouTube URL to a secure, no-branding embed URL
    const getSecureVideoUrl = (url) => {
        if (!url) return '';
        let videoId = '';
        // Match: youtube.com/watch?v=ID
        const watchMatch = url.match(/[?&]v=([^&]+)/);
        if (watchMatch) videoId = watchMatch[1];
        // Match: youtu.be/ID
        const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
        if (shortMatch) videoId = shortMatch[1];
        // Match: youtube.com/embed/ID
        const embedMatch = url.match(/youtube\.com\/embed\/([^?&]+)/);
        if (embedMatch) videoId = embedMatch[1];
        if (!videoId) return url;
        // Use youtube-nocookie.com to hide YouTube cookies/branding
        return `https://www.youtube-nocookie.com/embed/${videoId}?modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=0&fs=1&controls=1&autoplay=0&cc_load_policy=0`;
    };

    const LectureModal = (
        <Modal
            title={selectedLecture?.title}
            open={isLectureModalOpen}
            footer={null}
            onCancel={handleCloseLectureModal}
            width={800}
            centered
        >
            {selectedLecture && (
                <div
                    className="video-responsive secure-video-wrapper"
                    onContextMenu={(e) => e.preventDefault()}
                >
                    <iframe
                        width="100%"
                        height="450"
                        src={getSecureVideoUrl(selectedLecture.vid_link)}
                        title={selectedLecture.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                    {/* Overlay to block YouTube logo click in bottom-right */}
                    <div className="secure-video-overlay-bottom" />
                </div>
            )}
        </Modal>
    );

    if (category.contentType === "Study Material" || category.contentType === "Lectures") {
        return (
            <StudentLayout title={category.name}>
                <div className="matpage-wrapper">
                    {/* Hero */}
                    <div className="matpage-hero">
                        <span className="matpage-hero-label">
                            {category.contentType === "Lectures" ? "🎓 Lectures" : "📂 Study Material"}
                        </span>
                        <h1 className="matpage-hero-title">{category.name}</h1>
                        {category.description && (
                            <p className="matpage-hero-desc">{category.description}</p>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="matpage-divider">
                        <span className="matpage-divider-text">
                            {category.contentType === "Lectures" ? "Browse Lectures" : "Browse Materials"}
                        </span>
                    </div>

                    {/* Content */}
                    {viewingMaterial ? (
                        <div className="matpage-viewer">
                            <div className="matpage-viewer-header">
                                <button className="matpage-viewer-back" onClick={() => setViewingMaterial(null)}>
                                    ← Back to {category.contentType === "Lectures" ? "Lectures" : "Materials"}
                                </button>
                                <span className="matpage-viewer-title">
                                    {category.contentType === "Lectures" ? "🎬" : "📄"} {viewingMaterial.title}
                                </span>
                                {/* Only show external/download links for non-lecture materials */}
                                {category.contentType !== "Lectures" && (
                                    <>
                                        <a
                                            href={viewingMaterial.file_url || viewingMaterial.pdf_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="matpage-viewer-external"
                                        >
                                            Open in New Tab <FaExternalLinkAlt />
                                        </a>
                                        {getDownloadUrl(viewingMaterial.file_url || viewingMaterial.pdf_link) && (
                                            <a
                                                href={getDownloadUrl(viewingMaterial.file_url || viewingMaterial.pdf_link)}
                                                className="matpage-viewer-download"
                                                title="Download file"
                                            >
                                                ⬇ Download
                                            </a>
                                        )}
                                    </>
                                )}
                            </div>
                            {/* Lecture = video player, Study Material = doc iframe */}
                            {viewingMaterial.vid_link ? (
                                <div
                                    className="secure-video-wrapper"
                                    onContextMenu={(e) => e.preventDefault()}
                                    style={{ width: '100%' }}
                                >
                                    <iframe
                                        src={getSecureVideoUrl(viewingMaterial.vid_link)}
                                        className="matpage-viewer-iframe"
                                        title={viewingMaterial.title}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        frameBorder="0"
                                    />
                                    <div className="secure-video-overlay-bottom" />
                                </div>
                            ) : (
                                <iframe
                                    src={getEmbedUrl(viewingMaterial.file_url || viewingMaterial.pdf_link)}
                                    className="matpage-viewer-iframe"
                                    title={viewingMaterial.title}
                                    allowFullScreen
                                />
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Grid */}
                            {loadingMaterials ? (
                                <div className="matpage-loading">
                                    <Spin size="large" />
                                    <p>Loading {category.contentType.toLowerCase()}...</p>
                                </div>
                            ) : studyMaterials.length === 0 ? (
                                <div className="matpage-empty">
                                    <span className="matpage-empty-icon">📭</span>
                                    <p>No {category.contentType.toLowerCase()} found in this category.</p>
                                </div>
                            ) : (
                                <div className="matpage-grid">
                                    {studyMaterials.map((material, index) => (
                                        <div key={material._id} className="matpage-card" style={{ '--i': index }}>
                                            <div className="matpage-card-icon">
                                                {category.contentType === "Lectures" ? "🎬" : "📄"}
                                            </div>
                                            <h3 className="matpage-card-title">{material.title}</h3>
                                            {material.description && (
                                                <p className="matpage-card-desc">{material.description}</p>
                                            )}
                                            <button
                                                className="matpage-card-btn"
                                                onClick={() => setViewingMaterial(material)}
                                            >
                                                {category.contentType === "Lectures" ? "Open Lecture" : "Open Material"} <FaExternalLinkAlt />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout title={category.name}>
            <div className="catpage-wrapper">
                {/* Hero */}
                <div className="catpage-hero">
                    <span className="catpage-hero-label">📚 {category.contentType || 'Academic Resources'}</span>
                    <h1 className="catpage-hero-title">{category.name}</h1>
                    {category.description && (
                        <p className="catpage-hero-desc">{category.description}</p>
                    )}

                </div>

                {/* Divider */}
                <div className="catpage-divider">
                    <span className="catpage-divider-text">Select your desired topic</span>
                </div>

                {/* Subjects */}
                <div className="catpage-subjects">
                    {category.subjects && category.subjects.map((subject) => {
                        const subjectChapters = category.chapters?.filter(ch => ch.subject._id === subject._id) || [];
                        const chapterCount = subjectChapters.length;
                        const topicCount = category.topics?.filter(t => subjectChapters.some(ch => ch._id === t.chapter._id)).length || 0;
                        const isOpen = openSubjects[subject._id];
                        return (
                            <div key={subject._id} className={`catpage-subject ${isOpen ? 'catpage-subject--open' : ''}`}>
                                <div className="catpage-subject-header" onClick={() => toggleSubject(subject._id)}>
                                    <span className="catpage-subject-icon">{subject.icon || '📘'}</span>
                                    <div className="catpage-subject-info">
                                        <h3 className="catpage-subject-name">{subject.name}</h3>
                                        <p className="catpage-subject-desc">
                                            {chapterCount} chapter{chapterCount !== 1 ? 's' : ''} · {topicCount} topic{topicCount !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                    <div className="catpage-subject-right">
                                        <span className="catpage-subject-badge">{chapterCount} Chapter{chapterCount !== 1 ? 's' : ''}</span>
                                        <IoMdArrowDropdown className={`catpage-chevron ${isOpen ? 'catpage-chevron--open' : ''}`} />
                                    </div>
                                </div>

                                <div className={`catpage-chapters ${isOpen ? 'catpage-chapters--open' : ''}`}>
                                    {subjectChapters.map((chapter) => {
                                        const chapterTopics = category.topics?.filter(t => t.chapter._id === chapter._id) || [];
                                        const isChOpen = openChapters[chapter._id];
                                        return (
                                            <div key={chapter._id} className="catpage-chapter">
                                                <div className={`catpage-chapter-header ${isChOpen ? 'catpage-chapter-header--open' : ''}`} onClick={() => toggleChapter(chapter._id)}>
                                                    <div className="catpage-chapter-left">
                                                        <span className="catpage-chapter-dot" />
                                                        <span className="catpage-chapter-name">🔖 {chapter.name}</span>
                                                    </div>
                                                    <div className="catpage-chapter-right">
                                                        <span className="catpage-chapter-count">{chapterTopics.length}</span>
                                                        <IoMdArrowDropdown className={`catpage-chevron catpage-chevron--sm ${isChOpen ? 'catpage-chevron--open' : ''}`} />
                                                    </div>
                                                </div>

                                                <div className={`catpage-topics ${isChOpen ? 'catpage-topics--open' : ''}`}>
                                                    {chapterTopics.map((topic) => (
                                                        <div key={topic._id} className="catpage-topic">
                                                            {getTopicNavLink(topic) ? (
                                                                <NavLink to={getTopicNavLink(topic)} className="catpage-topic-link NavLink">
                                                                    <span className="catpage-topic-name">✏️ {topic.name}</span>
                                                                    <span className="catpage-topic-arrow">
                                                                        {topic.mcqs?.length > 0 && <span className="catpage-topic-mcq-count">{topic.mcqs.length} MCQs</span>}
                                                                        →
                                                                    </span>
                                                                </NavLink>
                                                            ) : (
                                                                <span className="catpage-topic-link catpage-topic-link--disabled">
                                                                    <span className="catpage-topic-name">✏️ {topic.name}</span>
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </StudentLayout>
    );
};

export default CategoryPage;
