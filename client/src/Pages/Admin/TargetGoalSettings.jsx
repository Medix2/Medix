import React, { useState, useEffect, useContext } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../Context/AuthContext';
import '../../Styles/PageStyles/AdminDashboard.css';

const API_URL = process.env.REACT_APP_API_URL;

const TargetGoalSettings = () => {
    const [auth] = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        isVisible: true,
        targetDate: '',
        label: 'Target Goal'
    });

    // Live preview countdown
    const [preview, setPreview] = useState({ days: 0, hours: 0, minutes: 0 });

    useEffect(() => {
        fetchSettings();
    }, []);

    // Update preview countdown every second
    useEffect(() => {
        if (!settings.targetDate) return;
        const update = () => {
            const now = new Date();
            const target = new Date(settings.targetDate);
            const diff = Math.max(0, target - now);
            setPreview({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60)
            });
        };
        update();
        const interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, [settings.targetDate]);

    const fetchSettings = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/target-goal`);
            if (data.success) {
                const tg = data.targetGoal;
                setSettings({
                    isVisible: tg.isVisible,
                    targetDate: tg.targetDate ? new Date(tg.targetDate).toISOString().slice(0, 16) : '',
                    label: tg.label
                });
            }
        } catch (err) {
            console.error('Error fetching target goal:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!settings.targetDate) {
            toast.error('Please select a target date');
            return;
        }
        setSaving(true);
        try {
            const { data } = await axios.put(
                `${API_URL}/api/v1/target-goal/update`,
                {
                    isVisible: settings.isVisible,
                    targetDate: new Date(settings.targetDate).toISOString(),
                    label: settings.label
                },
                {
                    headers: { Authorization: auth?.token }
                }
            );
            if (data.success) {
                toast.success('Target Goal settings saved!');
            }
        } catch (err) {
            toast.error('Failed to save settings');
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Layout title="Target Goal Settings">
                <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading...</div>
            </Layout>
        );
    }

    return (
        <Layout title="Target Goal Settings">
            <div style={{ maxWidth: '600px', padding: '2rem' }}>

                <div style={{
                    background: '#0a0e1a',
                    borderRadius: '16px',
                    padding: '28px',
                    border: '1px solid rgba(244, 63, 94, 0.15)',
                    marginBottom: '24px'
                }}>
                    <h3 style={{ color: '#fff', marginBottom: '8px', fontSize: '1.1rem' }}>
                        🎯 Target Goal Card
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '24px' }}>
                        Set the exam date — students will see a live countdown in their sidebar.
                    </p>

                    {/* Visibility Toggle */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '14px 16px',
                        background: '#111630',
                        borderRadius: '12px',
                        marginBottom: '20px',
                        border: '1px solid rgba(255,255,255,0.06)'
                    }}>
                        <div>
                            <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>Show Card</div>
                            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Toggle visibility for students</div>
                        </div>
                        <label style={{
                            position: 'relative',
                            display: 'inline-block',
                            width: '48px',
                            height: '26px',
                            cursor: 'pointer'
                        }}>
                            <input
                                type="checkbox"
                                checked={settings.isVisible}
                                onChange={(e) => setSettings({ ...settings, isVisible: e.target.checked })}
                                style={{ opacity: 0, width: 0, height: 0 }}
                            />
                            <span style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: '26px',
                                background: settings.isVisible ? '#f43f5e' : '#334155',
                                transition: 'background 0.25s',
                            }}>
                                <span style={{
                                    position: 'absolute',
                                    top: '3px',
                                    left: settings.isVisible ? '24px' : '3px',
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: '#fff',
                                    transition: 'left 0.25s',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
                                }} />
                            </span>
                        </label>
                    </div>

                    {/* Label */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>
                            Card Label
                        </label>
                        <input
                            type="text"
                            value={settings.label}
                            onChange={(e) => setSettings({ ...settings, label: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '10px 14px',
                                background: '#111630',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '10px',
                                color: '#fff',
                                fontSize: '0.9rem',
                                outline: 'none',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>

                    {/* Target Date */}
                    <div style={{ marginBottom: '8px' }}>
                        <label style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>
                            📅 Exam / Target Date
                        </label>
                        <input
                            type="datetime-local"
                            value={settings.targetDate}
                            onChange={(e) => setSettings({ ...settings, targetDate: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                background: '#111630',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '10px',
                                color: '#fff',
                                fontSize: '0.9rem',
                                outline: 'none',
                                boxSizing: 'border-box',
                                colorScheme: 'dark'
                            }}
                        />
                        <p style={{ color: '#64748b', fontSize: '0.7rem', marginTop: '6px' }}>
                            Students will see a live countdown to this date
                        </p>
                    </div>
                </div>

                {/* Live Preview */}
                <div style={{
                    background: '#0a0e1a',
                    borderRadius: '16px',
                    padding: '28px',
                    border: '1px solid rgba(244, 63, 94, 0.15)',
                    marginBottom: '24px'
                }}>
                    <h4 style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Live Preview
                    </h4>
                    <div style={{
                        background: '#0c1020',
                        borderRadius: '14px',
                        padding: '14px',
                        border: '1px solid rgba(244, 63, 94, 0.18)',
                        maxWidth: '220px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '0.85rem' }}>🎯</span>
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#f43f5e', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                {settings.label || 'Target Goal'}
                            </span>
                        </div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>
                            King Edward Medical Uni
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {[
                                { val: preview.days, label: 'Days' },
                                { val: preview.hours, label: 'Hrs' },
                                { val: preview.minutes, label: 'Min' }
                            ].map(({ val, label }) => (
                                <div key={label} style={{
                                    flex: 1,
                                    background: '#161b2e',
                                    borderRadius: '10px',
                                    padding: '8px 4px',
                                    textAlign: 'center',
                                    border: '1px solid rgba(255,255,255,0.05)'
                                }}>
                                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>{val}</div>
                                    <div style={{ fontSize: '0.5rem', fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    disabled={saving}
                    style={{
                        width: '100%',
                        padding: '14px',
                        background: saving ? '#334155' : 'linear-gradient(135deg, #f43f5e, #8b5cf6)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        cursor: saving ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    {saving ? 'Saving...' : '💾 Save Settings'}
                </button>

            </div>
        </Layout>
    );
};

export default TargetGoalSettings;
