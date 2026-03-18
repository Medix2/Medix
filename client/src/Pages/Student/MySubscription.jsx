import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { AuthContext } from '../../Context/AuthContext';
import { NavLink } from 'react-router-dom';
const API_URL = process.env.REACT_APP_API_URL;

const MySubscriptions = () => {
    const [auth] = useContext(AuthContext);
    const userId = auth?.user?._id;
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        if (!userId) return;
        try {
            const response = await axios.get(`${API_URL}/api/v1/auth/user/${userId}`);
            setUser(response.data.user);
        } catch (err) {
            console.error('Error fetching subscription:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, [userId]);

    const subscriptions = user?.subscriptions?.filter(s => s.active && s.subscriptionId) || [];

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    const getDaysRemaining = (expirationDate) => {
        if (!expirationDate) return null;
        const now = new Date();
        const exp = new Date(expirationDate);
        const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    };

    return (
        <StudentLayout title={'My Subscriptions'}>
            <div style={{ maxWidth: '700px', margin: '0 auto' }}>

                {loading ? (
                    <div className="profile-card" style={{ textAlign: 'center', padding: '60px 30px' }}>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>Loading subscription details...</p>
                    </div>
                ) : subscriptions.length === 0 ? (
                    <div className="profile-card" style={{ textAlign: 'center', padding: '50px 30px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
                        <h4 className="profile-card-title" style={{ marginBottom: '8px' }}>No Active Subscription</h4>
                        <p className="profile-card-desc" style={{ marginBottom: '20px' }}>
                            You don't have an active subscription. Browse our plans to get started!
                        </p>
                        <NavLink
                            to="/student/subscription-plans"
                            className="btn"
                            style={{ padding: '12px 28px', textDecoration: 'none' }}
                        >
                            View Plans
                        </NavLink>
                    </div>
                ) : (
                    <>
                        {subscriptions.map((sub, index) => {
                            const details = sub.subscriptionId;
                            const daysLeft = getDaysRemaining(sub.expirationDate);
                            return (
                                <div className="profile-card" key={index}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                                        <div>
                                            <h4 className="profile-card-title" style={{ marginBottom: '4px' }}>
                                                ✅ {details.name}
                                            </h4>
                                            <p className="profile-card-desc" style={{ marginBottom: 0 }}>
                                                {details.description || 'Premium subscription plan'}
                                            </p>
                                        </div>
                                        <span style={{
                                            padding: '6px 14px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            background: daysLeft === 0 ? 'rgba(244, 63, 94, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                                            color: daysLeft === 0 ? '#f43f5e' : '#22c55e',
                                            border: `1px solid ${daysLeft === 0 ? 'rgba(244, 63, 94, 0.25)' : 'rgba(34, 197, 94, 0.25)'}`,
                                        }}>
                                            {daysLeft === 0 ? 'EXPIRED' : 'ACTIVE'}
                                        </span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                                        <div className="profile-card" style={{ marginBottom: 0, padding: '16px', textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text)' }}>
                                                {details.duration || '—'}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                {details.durationUnit || 'Duration'}
                                            </div>
                                        </div>
                                        <div className="profile-card" style={{ marginBottom: 0, padding: '16px', textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: daysLeft <= 7 ? '#f43f5e' : 'var(--color-text)' }}>
                                                {daysLeft !== null ? daysLeft : '—'}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                Days Left
                                            </div>
                                        </div>
                                        <div className="profile-card" style={{ marginBottom: 0, padding: '16px', textAlign: 'center' }}>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-text)' }}>
                                                {formatDate(sub.expirationDate)}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
                                                Expires
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        <NavLink
                            to="/student/subscription-plans"
                            style={{
                                display: 'block',
                                textAlign: 'center',
                                padding: '12px',
                                borderRadius: '12px',
                                background: 'var(--color-border-light)',
                                border: '1px solid var(--color-border)',
                                color: 'var(--color-text-muted)',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                textDecoration: 'none',
                                transition: 'all 0.2s',
                            }}
                        >
                            View All Plans →
                        </NavLink>
                    </>
                )}
            </div>
        </StudentLayout>
    );
};

export default MySubscriptions;