import React, { useState, useEffect, useContext } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../Context/AuthContext';
import { FaWhatsapp, FaInstagram, FaYoutube, FaSave, FaLink } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL;

const SocialLinks = () => {
    const [auth] = useContext(AuthContext);
    const [formData, setFormData] = useState({
        whatsappNumber: '',
        whatsappChannelLink: '',
        instagramLink: '',
        youtubeLink: '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch current settings
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/site-settings/get`);
                if (data.success && data.settings) {
                    setFormData({
                        whatsappNumber: data.settings.whatsappNumber || '',
                        whatsappChannelLink: data.settings.whatsappChannelLink || '',
                        instagramLink: data.settings.instagramLink || '',
                        youtubeLink: data.settings.youtubeLink || '',
                    });
                }
            } catch (error) {
                console.error('Error fetching settings:', error);
                toast.error('Failed to load social links');
            } finally {
                setIsLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/site-settings/update`, formData);
            if (data.success) {
                toast.success('Social links updated successfully!');
            }
        } catch (error) {
            console.error('Error saving social links:', error);
            toast.error('Failed to save social links');
        } finally {
            setIsSaving(false);
        }
    };

    const socialFields = [
        {
            key: 'whatsappNumber',
            label: 'WhatsApp Support Number',
            placeholder: '+92 300 1234567',
            icon: <FaWhatsapp />,
            color: '#25D366',
            hint: 'Enter the full phone number with country code (e.g. +923001234567)',
            type: 'tel'
        },
        {
            key: 'whatsappChannelLink',
            label: 'WhatsApp Channel Link',
            placeholder: 'https://whatsapp.com/channel/...',
            icon: <FaWhatsapp />,
            color: '#25D366',
            hint: 'Paste the full WhatsApp channel invite link',
            type: 'url'
        },
        {
            key: 'instagramLink',
            label: 'Instagram Profile Link',
            placeholder: 'https://instagram.com/yourprofile',
            icon: <FaInstagram />,
            color: '#E1306C',
            hint: 'Paste the full Instagram profile URL',
            type: 'url'
        },
        {
            key: 'youtubeLink',
            label: 'YouTube Channel Link',
            placeholder: 'https://youtube.com/@yourchannel',
            icon: <FaYoutube />,
            color: '#FF0000',
            hint: 'Paste the full YouTube channel URL',
            type: 'url'
        }
    ];

    return (
        <Layout title="Social Links">
            <div className="social-links-page">
                {/* Header */}
                <div className="sl-header">
                    <div>
                        <h2 className="sl-title"><FaLink /> Social Links & Support</h2>
                        <p className="sl-subtitle">Manage your social media links and support contact information.</p>
                    </div>
                    <button
                        className="sl-save-btn"
                        onClick={handleSave}
                        disabled={isSaving || isLoading}
                    >
                        <FaSave /> {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>

                {/* Cards */}
                <div className="sl-cards-grid">
                    {socialFields.map(({ key, label, placeholder, icon, color, hint, type }) => (
                        <div key={key} className="sl-card">
                            <div className="sl-card-icon" style={{ background: `${color}15`, color: color }}>
                                {icon}
                            </div>
                            <div className="sl-card-content">
                                <label className="sl-label">{label}</label>
                                <input
                                    type={type}
                                    className="sl-input"
                                    value={formData[key]}
                                    onChange={(e) => handleChange(key, e.target.value)}
                                    placeholder={placeholder}
                                    disabled={isLoading}
                                />
                                <span className="sl-hint">{hint}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Preview */}
                <div className="sl-preview-section">
                    <h3 className="sl-preview-title">🔗 Live Preview</h3>
                    <div className="sl-preview-links">
                        {formData.whatsappNumber && (
                            <a
                                href={`https://wa.me/${formData.whatsappNumber.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sl-preview-chip"
                                style={{ background: 'rgba(37, 211, 102, 0.1)', color: '#25D366', borderColor: 'rgba(37, 211, 102, 0.25)' }}
                            >
                                <FaWhatsapp /> WhatsApp Support
                            </a>
                        )}
                        {formData.whatsappChannelLink && (
                            <a
                                href={formData.whatsappChannelLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sl-preview-chip"
                                style={{ background: 'rgba(37, 211, 102, 0.1)', color: '#25D366', borderColor: 'rgba(37, 211, 102, 0.25)' }}
                            >
                                <FaWhatsapp /> WhatsApp Channel
                            </a>
                        )}
                        {formData.instagramLink && (
                            <a
                                href={formData.instagramLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sl-preview-chip"
                                style={{ background: 'rgba(225, 48, 108, 0.1)', color: '#E1306C', borderColor: 'rgba(225, 48, 108, 0.25)' }}
                            >
                                <FaInstagram /> Instagram
                            </a>
                        )}
                        {formData.youtubeLink && (
                            <a
                                href={formData.youtubeLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sl-preview-chip"
                                style={{ background: 'rgba(255, 0, 0, 0.1)', color: '#FF0000', borderColor: 'rgba(255, 0, 0, 0.25)' }}
                            >
                                <FaYoutube /> YouTube
                            </a>
                        )}
                        {!formData.whatsappNumber && !formData.whatsappChannelLink && !formData.instagramLink && !formData.youtubeLink && (
                            <p style={{ color: '#475569', fontSize: '0.85rem' }}>Add links above to see a preview here.</p>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .social-links-page {
                    max-width: 900px;
                    margin: 0 auto;
                }

                .sl-header {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 28px;
                    padding-bottom: 18px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
                    gap: 1rem;
                }

                .sl-title {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 1.15rem;
                    font-weight: 800;
                    background: linear-gradient(135deg, #25D366, #0ea5e9, #8b5cf6);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    margin: 0;
                }

                .sl-subtitle {
                    color: #64748b;
                    margin: 6px 0 0;
                    font-size: 0.85rem;
                }

                .sl-save-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 24px;
                    border: none;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.85rem;
                    cursor: pointer;
                    background: linear-gradient(135deg, #25D366, #0ea5e9);
                    color: white;
                    box-shadow: 0 4px 15px rgba(37, 211, 102, 0.3);
                    transition: all 0.22s ease;
                }

                .sl-save-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 22px rgba(37, 211, 102, 0.4);
                }

                .sl-save-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .sl-cards-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
                    gap: 16px;
                    margin-bottom: 24px;
                }

                .sl-card {
                    display: flex;
                    align-items: flex-start;
                    gap: 16px;
                    padding: 20px 22px;
                    background: #060a17;
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 16px;
                    transition: all 0.25s ease;
                }

                .sl-card:hover {
                    border-color: rgba(255, 255, 255, 0.12);
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
                }

                .sl-card-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.4rem;
                    flex-shrink: 0;
                }

                .sl-card-content {
                    flex: 1;
                    min-width: 0;
                }

                .sl-label {
                    display: block;
                    font-weight: 700;
                    font-size: 0.85rem;
                    color: #e2e8f0;
                    margin-bottom: 8px;
                }

                .sl-input {
                    width: 100%;
                    padding: 11px 14px;
                    background: #0c1024;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 10px;
                    font-size: 0.88rem;
                    color: #e2e8f0;
                    transition: border-color 0.2s;
                    font-family: inherit;
                }

                .sl-input:focus {
                    border-color: #25D366;
                    outline: none;
                    box-shadow: 0 0 0 3px rgba(37, 211, 102, 0.1);
                }

                .sl-input::placeholder {
                    color: #3e4a5e;
                }

                .sl-hint {
                    display: block;
                    margin-top: 6px;
                    font-size: 0.72rem;
                    color: #475569;
                }

                .sl-preview-section {
                    background: #060a17;
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 16px;
                    padding: 22px 24px;
                }

                .sl-preview-title {
                    font-size: 0.95rem;
                    font-weight: 700;
                    color: #e2e8f0;
                    margin: 0 0 16px;
                }

                .sl-preview-links {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                }

                .sl-preview-chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 18px;
                    border-radius: 12px;
                    border: 1px solid;
                    font-size: 0.85rem;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s ease;
                }

                .sl-preview-chip:hover {
                    transform: translateY(-2px);
                    filter: brightness(1.2);
                }

                @media (max-width: 768px) {
                    .sl-cards-grid {
                        grid-template-columns: 1fr;
                    }
                    .sl-header {
                        flex-direction: column;
                        align-items: flex-start;
                    }
                }
            `}</style>
        </Layout>
    );
};

export default SocialLinks;
