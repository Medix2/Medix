import React, { useState, useEffect } from "react";
import StudentLayout from '../../Components/StudentLayout';
import { NavLink, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import axios from "axios";
import { IoMdArrowDropdown } from "react-icons/io";
import '../../Styles/PageStyles/CategoryPage.css';
import { FaExternalLinkAlt } from "react-icons/fa";
import { Spin } from 'antd';
const API_URL = process.env.REACT_APP_API_URL;

const TestSessionsPage = () => {
    const { slug } = useParams();
    const [testSession, setTestSession] = useState(null);
    const [tests, setTests] = useState([]);
    const [isOpen, setIsOpen] = useState(true);
    const [loadingTests, setLoadingTests] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);

    const fetchTestSessionBySlug = async () => {
        try {
            setLoadingTests(true);
            setLoadingProgress(0);
            const testSessionResponse = await axios.get(`${API_URL}/api/v1/test-session/single-testSession/${slug}`);
            const sessionData = testSessionResponse.data.testSession;
            setTestSession(sessionData);

            // Try optimized endpoint first, fallback to fetching all tests
            let sessionTests = [];
            try {
                const testsResponse = await axios.get(`${API_URL}/api/v1/test/get-tests-by-session/${sessionData._id}`);
                if (testsResponse.data?.success && Array.isArray(testsResponse.data.tests)) {
                    sessionTests = testsResponse.data.tests;
                } else {
                    throw new Error('Invalid response');
                }
            } catch {
                // Fallback: fetch all tests and filter client-side
                const testsResponse = await axios.get(`${API_URL}/api/v1/test/get-tests`);
                const allTests = testsResponse.data.tests || [];
                sessionTests = allTests.filter(test =>
                    Array.isArray(test.testSession) &&
                    test.testSession.some(session => session._id === sessionData._id)
                );
            }
            setTests(sessionTests);
            setLoadingTests(false);
        } catch (err) {
            toast.error("Failed to fetch data.");
            console.error("Fetch Error:", err);
            setLoadingTests(false);
        }
    };

    useEffect(() => {
        if (slug) {
            fetchTestSessionBySlug();
        }
    }, [slug]);

    // Animated progress counter
    useEffect(() => {
        if (loadingTests) {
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
    }, [loadingTests]);

    if (!testSession) {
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
                    <p className="catpage-loader-text">Loading tests...</p>
                </div>
            </StudentLayout>
        );
    }

    // Tests are already filtered by session from the API — no client-side filter needed
    const filteredTests = tests;

    return (
        <StudentLayout title={testSession.name}>
            <div className="catpage-wrapper">
                {/* Hero */}
                <div className="catpage-hero">
                    <span className="catpage-hero-label">⏱️ Test Session</span>
                    <h1 className="catpage-hero-title">{testSession.name}</h1>
                    {testSession.description && (
                        <p className="catpage-hero-desc">{testSession.description}</p>
                    )}
                </div>

                {/* Divider */}
                <div className="catpage-divider">
                    <span className="catpage-divider-text">Available Tests</span>
                </div>

                {/* Session Card */}
                <div className="catpage-subjects">
                    <div className={`catpage-subject ${isOpen ? 'catpage-subject--open' : ''}`}>
                        <div className="catpage-subject-header" onClick={() => setIsOpen(!isOpen)}>
                            <span className="catpage-subject-icon">⏱️</span>
                            <div className="catpage-subject-info">
                                <h3 className="catpage-subject-name">{testSession.name}</h3>
                                <p className="catpage-subject-desc">
                                    {loadingTests ? (
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                            <Spin size="small" /> Loading tests...
                                        </span>
                                    ) : (
                                        `${filteredTests.length} test${filteredTests.length !== 1 ? 's' : ''} available`
                                    )}
                                </p>
                            </div>
                            <div className="catpage-subject-right">
                                <span className="catpage-subject-badge">
                                    {loadingTests ? '...' : `${filteredTests.length} Test${filteredTests.length !== 1 ? 's' : ''}`}
                                </span>
                                <IoMdArrowDropdown className={`catpage-chevron ${isOpen ? 'catpage-chevron--open' : ''}`} />
                            </div>
                        </div>

                        <div className={`catpage-chapters ${isOpen ? 'catpage-chapters--open' : ''}`}>
                            {loadingTests ? (
                                <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                                    <Spin size="small" />
                                    <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.4 }}>Loading tests...</p>
                                </div>
                            ) : (
                                filteredTests.map((test, index) => (
                                    <div key={test._id} className="tspage-test-item">
                                        <span className="tspage-test-name"><span className="tspage-test-icon">📝</span> {test.name}</span>
                                        <NavLink to={`/student/test/${test.slug}`} className="tspage-attempt-btn NavLink">
                                            Attempt
                                        </NavLink>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
};

export default TestSessionsPage;