import React, { useState, useEffect, useContext } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../Context/AuthContext';
import { BrandingContext } from '../../Context/BrandingContext';
import { FaPalette, FaFont, FaImage, FaSave, FaUndo, FaUpload } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL;

const BrandingSettings = () => {
    const [auth] = useContext(AuthContext);
    const { branding, refreshBranding, applyBranding } = useContext(BrandingContext);
    const [formData, setFormData] = useState({
        colors: {
            primary: "#004e40",
            primaryLight: "#064e3b",
            accent: "#f59e0b",
            activeRed: "#ff0000",
            background: "#edf6ee",
            cardBackground: "#ffffff",
            textHeading: "#0f172a",
            textBody: "#334155",
            textMuted: "#64748b",
            borderColor: "#e5e7eb"
        },
        fonts: {
            heading: "Outfit",
            body: "Inter"
        },
        siteName: "Medix Prep Point",
        siteTagline: "Your Path to Medical Excellence",
        bannerHeading: "Welcome Back, Future Doctor!",
        bannerQuote: "The future belongs to those who believe in the beauty of their dreams.",
        bannerSubtext: "Your journey starts here."
    });
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingAsset, setUploadingAsset] = useState(null);

    // Popular Google Fonts for selection
    const fontOptions = [
        "Inter", "Outfit", "Roboto", "Open Sans", "Lato", "Montserrat",
        "Poppins", "Raleway", "Nunito", "Source Sans Pro", "Ubuntu",
        "Playfair Display", "Merriweather", "Oswald", "Quicksand"
    ];

    useEffect(() => {
        if (branding) {
            setFormData({
                colors: branding.colors || formData.colors,
                fonts: branding.fonts || formData.fonts,
                siteName: branding.siteName || "Medix Prep Point",
                siteTagline: branding.siteTagline || "",
                bannerHeading: branding.bannerHeading || "Welcome Back, Future Doctor!",
                bannerQuote: branding.bannerQuote || "The future belongs to those who believe in the beauty of their dreams.",
                bannerSubtext: branding.bannerSubtext || "Your journey starts here."
            });
        }
    }, [branding]);


    const handleColorChange = (colorKey, value) => {
        const newColors = { ...formData.colors, [colorKey]: value };
        setFormData({ ...formData, colors: newColors });
        // Live preview
        applyBranding({ ...formData, colors: newColors });
    };

    const handleFontChange = (fontKey, value) => {
        const newFonts = { ...formData.fonts, [fontKey]: value };
        setFormData({ ...formData, fonts: newFonts });
        // Live preview
        applyBranding({ ...formData, fonts: newFonts });
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await axios.put(`${API_URL}/api/v1/branding/update`, formData);
            if (response.data.success) {
                toast.success('Branding saved successfully!');
                refreshBranding();
            }
        } catch (error) {
            console.error('Error saving branding:', error);
            toast.error('Failed to save branding');
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = async () => {
        if (!window.confirm('Are you sure you want to reset branding to defaults?')) return;

        try {
            const response = await axios.post(`${API_URL}/api/v1/branding/reset`);
            if (response.data.success) {
                toast.success('Branding reset to defaults');
                refreshBranding();
            }
        } catch (error) {
            console.error('Error resetting branding:', error);
            toast.error('Failed to reset branding');
        }
    };

    const handleAssetUpload = async (assetType, file) => {
        if (!file) return;

        setUploadingAsset(assetType);
        const formDataUpload = new FormData();
        formDataUpload.append('asset', file);
        formDataUpload.append('assetType', assetType);

        try {
            const response = await axios.post(
                `${API_URL}/api/v1/branding/upload-asset`,
                formDataUpload,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            if (response.data.success) {
                toast.success(`${assetType} uploaded successfully!`);
                refreshBranding();
            }
        } catch (error) {
            console.error('Error uploading asset:', error);
            toast.error(`Failed to upload ${assetType}`);
        } finally {
            setUploadingAsset(null);
        }
    };

    const colorFields = [
        { key: 'primary', label: 'Primary Color', description: 'Main brand color' },
        { key: 'primaryLight', label: 'Primary Light', description: 'Lighter shade of primary' },
        { key: 'accent', label: 'Accent Color', description: 'Buttons, highlights' },
        { key: 'activeRed', label: 'Active Red', description: 'Active states, alerts' },
        { key: 'background', label: 'Background', description: 'Page background' },
        { key: 'cardBackground', label: 'Card Background', description: 'Cards and panels' },
        { key: 'textHeading', label: 'Heading Text', description: 'Headlines' },
        { key: 'textBody', label: 'Body Text', description: 'Paragraph text' },
        { key: 'textMuted', label: 'Muted Text', description: 'Secondary text' },
        { key: 'borderColor', label: 'Border Color', description: 'Borders and dividers' }
    ];

    return (
        <Layout title="Branding Settings">
            <div className="branding-settings">
                <div className="branding-header">
                    <h2><FaPalette /> Website Branding</h2>
                    <p>Customize colors, fonts, and branding assets for your website.</p>
                    <div className="header-actions">
                        <button className="btn-reset" onClick={handleReset}>
                            <FaUndo /> Reset to Defaults
                        </button>
                        <button className="btn-save" onClick={handleSave} disabled={isSaving}>
                            <FaSave /> {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {/* Site Info */}
                <section className="branding-section">
                    <h3>Site Information</h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Site Name</label>
                            <input
                                type="text"
                                value={formData.siteName}
                                onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Tagline</label>
                            <input
                                type="text"
                                value={formData.siteTagline}
                                onChange={(e) => setFormData({ ...formData, siteTagline: e.target.value })}
                            />
                        </div>
                    </div>
                </section>

                {/* Banner Content Section */}
                <section className="branding-section">
                    <h3><FaImage /> Banner Content</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                        Customize the welcome banner text shown on both Admin and Student dashboards.
                    </p>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Banner Heading</label>
                            <input
                                type="text"
                                value={formData.bannerHeading}
                                onChange={(e) => setFormData({ ...formData, bannerHeading: e.target.value })}
                                placeholder="Welcome Back, Future Doctor!"
                            />
                        </div>
                    </div>
                    <div className="form-row" style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Banner Quote / Message</label>
                            <input
                                type="text"
                                value={formData.bannerQuote}
                                onChange={(e) => setFormData({ ...formData, bannerQuote: e.target.value })}
                                placeholder="The future belongs to those who believe..."
                            />
                        </div>
                    </div>
                    <div className="form-row" style={{ marginTop: '1rem' }}>
                        <div className="form-group">
                            <label>Banner Subtext</label>
                            <input
                                type="text"
                                value={formData.bannerSubtext}
                                onChange={(e) => setFormData({ ...formData, bannerSubtext: e.target.value })}
                                placeholder="Your journey starts here."
                            />
                        </div>
                    </div>

                    {/* Live Banner Preview */}
                    <div className="banner-preview" style={{
                        marginTop: '1.5rem',
                        padding: '1.5rem',
                        background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light, #064e3b) 100%)',
                        borderRadius: '12px',
                        color: 'white'
                    }}>
                        <h4 style={{ margin: 0, fontSize: '1.25rem' }}>{formData.bannerHeading || 'Banner Heading'}</h4>
                        <p style={{ margin: '0.5rem 0', opacity: 0.9 }}>{formData.bannerQuote || 'Banner quote message'}</p>
                        <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>{formData.siteName} - {formData.bannerSubtext || 'Subtext'}</span>
                    </div>
                </section>

                {/* Colors Section */}

                <section className="branding-section">
                    <h3><FaPalette /> Colors</h3>
                    <div className="color-grid">
                        {colorFields.map(({ key, label, description }) => (
                            <div key={key} className="color-field">
                                <div className="color-info">
                                    <label>{label}</label>
                                    <span className="description">{description}</span>
                                </div>
                                <div className="color-input-wrapper">
                                    <input
                                        type="color"
                                        value={formData.colors[key]}
                                        onChange={(e) => handleColorChange(key, e.target.value)}
                                        className="color-picker"
                                    />
                                    <input
                                        type="text"
                                        value={formData.colors[key]}
                                        onChange={(e) => handleColorChange(key, e.target.value)}
                                        className="color-hex"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Fonts Section */}
                <section className="branding-section">
                    <h3><FaFont /> Typography</h3>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Heading Font</label>
                            <select
                                value={formData.fonts.heading}
                                onChange={(e) => handleFontChange('heading', e.target.value)}
                            >
                                {fontOptions.map(font => (
                                    <option key={font} value={font}>{font}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Body Font</label>
                            <select
                                value={formData.fonts.body}
                                onChange={(e) => handleFontChange('body', e.target.value)}
                            >
                                {fontOptions.map(font => (
                                    <option key={font} value={font}>{font}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="font-preview">
                        <p style={{ fontFamily: `'${formData.fonts.heading}', sans-serif`, fontSize: '1.5rem', fontWeight: 600 }}>
                            Heading Preview: The quick brown fox
                        </p>
                        <p style={{ fontFamily: `'${formData.fonts.body}', sans-serif` }}>
                            Body Preview: The quick brown fox jumps over the lazy dog.
                        </p>
                    </div>
                </section>

                {/* Assets Section */}
                <section className="branding-section">
                    <h3><FaImage /> Branding Assets</h3>
                    <div className="assets-grid">
                        {/* Logo Upload */}
                        <div className="asset-field">
                            <label>Site Logo</label>
                            <div className="asset-preview">
                                {branding?.logo ? (
                                    <img src={`${API_URL}${branding.logo}`} alt="Logo" />
                                ) : (
                                    <div className="placeholder">No logo uploaded</div>
                                )}
                            </div>
                            <label className="upload-btn">
                                <FaUpload /> {uploadingAsset === 'logo' ? 'Uploading...' : 'Upload Logo'}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleAssetUpload('logo', e.target.files[0])}
                                    style={{ display: 'none' }}
                                    disabled={uploadingAsset === 'logo'}
                                />
                            </label>
                        </div>

                        {/* Favicon Upload */}
                        <div className="asset-field">
                            <label>Favicon</label>
                            <div className="asset-preview small">
                                {branding?.favicon ? (
                                    <img src={`${API_URL}${branding.favicon}`} alt="Favicon" />
                                ) : (
                                    <div className="placeholder">No favicon</div>
                                )}
                            </div>
                            <label className="upload-btn">
                                <FaUpload /> {uploadingAsset === 'favicon' ? 'Uploading...' : 'Upload Favicon'}
                                <input
                                    type="file"
                                    accept="image/*,.ico"
                                    onChange={(e) => handleAssetUpload('favicon', e.target.files[0])}
                                    style={{ display: 'none' }}
                                    disabled={uploadingAsset === 'favicon'}
                                />
                            </label>
                        </div>

                        {/* Banner Upload */}
                        <div className="asset-field wide">
                            <label>Welcome Banner</label>
                            <div className="asset-preview banner">
                                {branding?.bannerImage ? (
                                    <img src={`${API_URL}${branding.bannerImage}`} alt="Banner" />
                                ) : (
                                    <div className="placeholder">No banner uploaded</div>
                                )}
                            </div>
                            <label className="upload-btn">
                                <FaUpload /> {uploadingAsset === 'bannerImage' ? 'Uploading...' : 'Upload Banner'}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleAssetUpload('bannerImage', e.target.files[0])}
                                    style={{ display: 'none' }}
                                    disabled={uploadingAsset === 'bannerImage'}
                                />
                            </label>
                        </div>
                    </div>
                </section>
            </div>

            <style jsx>{`
                .branding-settings {
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .branding-header {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 28px;
                    padding-bottom: 18px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
                }

                .branding-header h2 {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 1.15rem;
                    font-weight: 800;
                    background: linear-gradient(135deg, #f43f5e, #ec4899, #8b5cf6);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    margin: 0;
                }

                .branding-header p {
                    color: #64748b;
                    flex-basis: 100%;
                    margin: 6px 0;
                    font-size: 0.85rem;
                }

                .header-actions {
                    display: flex;
                    gap: 10px;
                }

                .btn-save, .btn-reset {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 22px;
                    border: none;
                    border-radius: 10px;
                    font-weight: 700;
                    font-size: 0.85rem;
                    cursor: pointer;
                    transition: all 0.22s ease;
                }

                .btn-save {
                    background: linear-gradient(135deg, #f43f5e, #8b5cf6);
                    color: white;
                    box-shadow: 0 4px 12px rgba(244, 63, 94, 0.25);
                }

                .btn-save:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(244, 63, 94, 0.35);
                }

                .btn-reset {
                    background: rgba(255, 255, 255, 0.06);
                    color: #d1d5db;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .btn-reset:hover {
                    background: rgba(255, 255, 255, 0.1);
                    color: #f9fafb;
                }

                .branding-section {
                    background: #060a17;
                    border: 1px solid rgba(244, 63, 94, 0.25);
                    border-radius: 20px;
                    padding: 24px 28px;
                    margin-bottom: 20px;
                    box-shadow: 0 0 8px rgba(0, 0, 0, 0.3), 0 0 12px rgba(244, 63, 94, 0.06);
                    animation: brandNeonPulse 2.5s ease-in-out infinite;
                }

                @keyframes brandNeonPulse {
                    0%, 100% {
                        box-shadow: 0 0 8px rgba(0, 0, 0, 0.3), 0 0 12px rgba(244, 63, 94, 0.06);
                        border-color: rgba(244, 63, 94, 0.2);
                    }
                    50% {
                        box-shadow: 0 0 10px rgba(0, 0, 0, 0.3), 0 0 22px rgba(244, 63, 94, 0.15);
                        border-color: rgba(244, 63, 94, 0.4);
                    }
                }

                .branding-section h3 {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 20px;
                    color: #f9fafb;
                    font-size: 1rem;
                    font-weight: 700;
                }

                .form-row {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 18px;
                }

                .form-group label {
                    display: block;
                    margin-bottom: 6px;
                    font-weight: 600;
                    font-size: 0.8rem;
                    color: #94a3b8;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .form-group input,
                .form-group select {
                    width: 100%;
                    padding: 11px 14px;
                    background: #0c1024;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 10px;
                    font-size: 0.9rem;
                    color: #e2e8f0;
                    transition: border-color 0.2s;
                }

                .form-group input:focus,
                .form-group select:focus {
                    border-color: #f43f5e;
                    outline: none;
                }

                .color-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 12px;
                }

                .color-field {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 14px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 12px;
                    transition: all 0.2s;
                }

                .color-field:hover {
                    background: rgba(255, 255, 255, 0.05);
                    border-color: rgba(244, 63, 94, 0.15);
                }

                .color-info label {
                    font-weight: 600;
                    color: #e2e8f0;
                    display: block;
                    font-size: 0.82rem;
                }

                .color-info .description {
                    font-size: 0.72rem;
                    color: #64748b;
                }

                .color-input-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .color-picker {
                    width: 36px;
                    height: 36px;
                    border: 2px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    cursor: pointer;
                    padding: 0;
                }

                .color-hex {
                    width: 80px;
                    padding: 8px;
                    background: #0c1024;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 8px;
                    font-family: monospace;
                    text-transform: uppercase;
                    color: #e2e8f0;
                    font-size: 0.8rem;
                }

                .font-preview {
                    margin-top: 14px;
                    padding: 16px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 12px;
                    color: #d1d5db;
                }

                .assets-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 20px;
                }

                .asset-field {
                    text-align: center;
                }

                .asset-field.wide {
                    grid-column: span 2;
                }

                .asset-field > label {
                    display: block;
                    font-weight: 600;
                    margin-bottom: 10px;
                    color: #e2e8f0;
                    font-size: 0.85rem;
                }

                .asset-preview {
                    width: 100%;
                    height: 100px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 2px dashed rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    margin-bottom: 10px;
                }

                .asset-preview.small {
                    width: 64px;
                    height: 64px;
                    margin: 0 auto 10px;
                }

                .asset-preview.banner {
                    height: 150px;
                }

                .asset-preview img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }

                .placeholder {
                    color: #475569;
                    font-size: 0.82rem;
                }

                .upload-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 18px;
                    background: linear-gradient(135deg, #f43f5e, #8b5cf6);
                    color: white;
                    border-radius: 10px;
                    cursor: pointer;
                    font-size: 0.82rem;
                    font-weight: 700;
                    transition: all 0.22s ease;
                    box-shadow: 0 4px 12px rgba(244, 63, 94, 0.25);
                }

                .upload-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(244, 63, 94, 0.35);
                }

                @media (max-width: 768px) {
                    .asset-field.wide {
                        grid-column: span 1;
                    }

                    .branding-section {
                        padding: 18px;
                    }
                }
            `}</style>
        </Layout>
    );
};

export default BrandingSettings;
