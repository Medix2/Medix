import React from 'react';
import { useTheme } from '../Context/ThemeContext';

const ThemeToggleButton = () => {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <button
            onClick={toggleTheme}
            className="roundBtn"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
                position: 'relative',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '2px solid var(--heading-color)',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                fontSize: '16px',
                padding: 0,
            }}
        >
            <span
                style={{
                    display: 'inline-flex',
                    transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    transform: isDark ? 'rotate(360deg)' : 'rotate(0deg)',
                }}
            >
                {isDark ? '☀️' : '🌙'}
            </span>
        </button>
    );
};

export default ThemeToggleButton;
