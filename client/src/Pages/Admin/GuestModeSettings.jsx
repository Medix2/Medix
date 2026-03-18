import React, { useState, useEffect } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const permissionLabels = {
    viewTests: { label: 'View Tests', emoji: '📋', desc: 'Allow guests to view test sessions and test lists' },
    attemptTests: { label: 'Attempt Tests', emoji: '✍️', desc: 'Allow guests to attempt tests and MCQs' },
    qBank: { label: 'Q-Bank Access', emoji: '📚', desc: 'Allow guests to browse Q-Bank categories and topics' },
    flashcards: { label: 'Flashcards', emoji: '📇', desc: 'Allow guests to view and study flashcards' },
};

const GuestModeSettings = () => {
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/guest/settings`);
            if (data.success) {
                setSettings(data.settings);
            }
        } catch (err) {
            toast.error('Failed to load guest settings');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleEnabled = () => {
        setSettings(prev => ({ ...prev, enabled: !prev.enabled }));
    };

    const handleTogglePermission = (key) => {
        setSettings(prev => ({
            ...prev,
            guestPermissions: {
                ...prev.guestPermissions,
                [key]: !prev.guestPermissions[key]
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/guest/settings`, {
                enabled: settings.enabled,
                guestPermissions: settings.guestPermissions
            });
            if (data.success) {
                toast.success('Guest mode settings saved!');
                setSettings(data.settings);
            }
        } catch (err) {
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Layout title="Guest Mode Settings"><div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div></Layout>;
    if (!settings) return <Layout title="Guest Mode Settings"><div style={{ padding: '2rem', textAlign: 'center' }}>Failed to load settings</div></Layout>;

    return (
        <Layout title="Guest Mode Settings">
            <div style={{ maxWidth: '700px', margin: '0 auto' }}>

                {/* Master Toggle Card */}
                <div className="card-premium-3d" style={{
                    padding: '1.5rem 2rem',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderRadius: '16px'
                }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            👀 Guest Mode
                        </h3>
                        <p style={{ margin: '0.3rem 0 0', fontSize: '0.85rem', opacity: 0.6 }}>
                            Allow visitors to browse the student panel without signing in
                        </p>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: '56px', height: '30px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={settings.enabled} onChange={handleToggleEnabled} style={{ display: 'none' }} />
                        <span style={{
                            position: 'absolute', inset: 0,
                            borderRadius: '15px',
                            background: settings.enabled ? 'linear-gradient(135deg, #f43f5e, #8b5cf6)' : '#cbd5e1',
                            transition: 'all 0.3s ease',
                        }}>
                            <span style={{
                                position: 'absolute',
                                width: '22px', height: '22px',
                                borderRadius: '50%',
                                background: '#fff',
                                top: '4px',
                                left: settings.enabled ? '30px' : '4px',
                                transition: 'left 0.3s ease',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
                            }} />
                        </span>
                    </label>
                </div>

                {/* Info */}
                {settings.enabled && (
                    <>
                    <div className="card-premium-3d" style={{
                        padding: '1rem 1.5rem',
                        marginBottom: '1rem',
                        borderRadius: '12px',
                        background: 'rgba(139, 92, 246, 0.05)',
                        border: '1px solid rgba(139, 92, 246, 0.1)',
                        fontSize: '0.85rem',
                        lineHeight: 1.6
                    }}>
                        <strong>ℹ️ How it works:</strong> Guests can see <strong>all pages</strong> in the student panel.
                        Use the toggles below to control what they can actually <strong>interact</strong> with.
                    </div>

                    {/* Permission Toggles */}
                    <div className="card-premium-3d" style={{ padding: '1.5rem', borderRadius: '16px' }}>
                        <h4 style={{ margin: '0 0 1rem', fontSize: '1rem', opacity: 0.7 }}>
                            Guest Permissions
                        </h4>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {Object.keys(permissionLabels).map(key => {
                                const p = permissionLabels[key];
                                const isOn = settings.guestPermissions?.[key] ?? false;
                                return (
                                    <div key={key} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '14px 16px',
                                        borderRadius: '12px',
                                        background: isOn ? 'rgba(244, 63, 94, 0.04)' : 'transparent',
                                        transition: 'background 0.2s'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <span style={{ fontSize: '1.3rem', width: '32px', textAlign: 'center' }}>{p.emoji}</span>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{p.label}</div>
                                                <div style={{ fontSize: '0.78rem', opacity: 0.5 }}>{p.desc}</div>
                                            </div>
                                        </div>
                                        <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
                                            <input type="checkbox" checked={isOn} onChange={() => handleTogglePermission(key)} style={{ display: 'none' }} />
                                            <span style={{
                                                position: 'absolute', inset: 0,
                                                borderRadius: '12px',
                                                background: isOn ? '#f43f5e' : '#cbd5e1',
                                                transition: 'all 0.3s ease',
                                            }}>
                                                <span style={{
                                                    position: 'absolute',
                                                    width: '18px', height: '18px',
                                                    borderRadius: '50%',
                                                    background: '#fff',
                                                    top: '3px',
                                                    left: isOn ? '23px' : '3px',
                                                    transition: 'left 0.3s ease',
                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                                                }} />
                                            </span>
                                        </label>
                                    </div>
                                );
                            })}
                        </div>

                        <button onClick={handleSave} disabled={saving} className="btn-premium-3d" style={{
                            width: '100%',
                            marginTop: '1.5rem',
                            height: '48px',
                            fontSize: '1rem'
                        }}>
                            {saving ? 'Saving...' : 'Save Guest Settings'}
                        </button>
                    </div>
                    </>
                )}
            </div>
        </Layout>
    );
};

export default GuestModeSettings;
