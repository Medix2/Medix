import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

export const BrandingContext = createContext();

export const BrandingProvider = ({ children }) => {
    const [branding, setBranding] = useState(null);
    const [loading, setLoading] = useState(true);

    // Default branding values (fallback)
    const defaultBranding = {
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
        logo: "",
        favicon: "",
        bannerImage: "",
        siteName: "Medix Prep Point",
        siteTagline: "Your Path to Medical Excellence"
    };

    // Fetch branding from API
    const fetchBranding = useCallback(async () => {
        try {
            const response = await axios.get(`${API_URL}/api/v1/branding`);
            if (response.data.success) {
                setBranding(response.data.branding);
                applyBranding(response.data.branding);
            }
        } catch (error) {
            console.error("Error fetching branding:", error);
            // Use defaults on error
            setBranding(defaultBranding);
            applyBranding(defaultBranding);
        } finally {
            setLoading(false);
        }
    }, []);

    // Apply branding to CSS variables
    const applyBranding = (brandingData) => {
        if (!brandingData) return;

        const root = document.documentElement;
        const { colors, fonts } = brandingData;

        // Apply colors
        if (colors) {
            root.style.setProperty('--primary-color', colors.primary);
            root.style.setProperty('--primary-light', colors.primaryLight);
            root.style.setProperty('--accent-color', colors.accent);
            root.style.setProperty('--accent-orange', colors.accent);
            root.style.setProperty('--active-red', colors.activeRed);
            root.style.setProperty('--main-bg-color', colors.background);
            root.style.setProperty('--bg-card', colors.cardBackground);
            root.style.setProperty('--heading-color', colors.textHeading);
            root.style.setProperty('--text-color', colors.textBody);
            root.style.setProperty('--text-main', colors.textBody);
            root.style.setProperty('--text-muted', colors.textMuted);
            root.style.setProperty('--text-light', colors.textMuted);
            root.style.setProperty('--border-color', colors.borderColor);
            root.style.setProperty('--border-light', colors.borderColor);
        }

        // Apply fonts
        if (fonts) {
            root.style.setProperty('--heading-font', `'${fonts.heading}', sans-serif`);
            root.style.setProperty('--text-font', `'${fonts.body}', sans-serif`);

            // Load Google Fonts dynamically
            loadGoogleFonts(fonts.heading, fonts.body);
        }

        // Apply favicon if different
        if (brandingData.favicon) {
            updateFavicon(brandingData.favicon);
        }
    };

    // Load Google Fonts dynamically
    const loadGoogleFonts = (headingFont, bodyFont) => {
        const fonts = [headingFont, bodyFont].filter(f => f);
        const fontsToLoad = [...new Set(fonts)].join('|').replace(/ /g, '+');

        // Check if link already exists
        const existingLink = document.getElementById('google-fonts-branding');
        if (existingLink) {
            existingLink.href = `https://fonts.googleapis.com/css2?family=${fontsToLoad}:wght@300;400;500;600;700&display=swap`;
        } else {
            const link = document.createElement('link');
            link.id = 'google-fonts-branding';
            link.rel = 'stylesheet';
            link.href = `https://fonts.googleapis.com/css2?family=${fontsToLoad}:wght@300;400;500;600;700&display=swap`;
            document.head.appendChild(link);
        }
    };

    // Update favicon
    const updateFavicon = (faviconPath) => {
        const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
        link.type = 'image/x-icon';
        link.rel = 'shortcut icon';
        link.href = faviconPath.startsWith('http') ? faviconPath : `${API_URL}${faviconPath}`;
        document.getElementsByTagName('head')[0].appendChild(link);
    };

    // Refresh branding (call after updates)
    const refreshBranding = () => {
        fetchBranding();
    };

    useEffect(() => {
        fetchBranding();
    }, [fetchBranding]);

    return (
        <BrandingContext.Provider value={{
            branding: branding || defaultBranding,
            loading,
            refreshBranding,
            applyBranding
        }}>
            {children}
        </BrandingContext.Provider>
    );
};
