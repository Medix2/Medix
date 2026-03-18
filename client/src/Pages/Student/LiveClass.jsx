import React from 'react';
import StudentLayout from '../../Components/StudentLayout';

const LiveClass = () => {
    return (
        <StudentLayout title={"Live Class"}>
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '60vh',
                textAlign: 'center',
                padding: '2rem',
            }}>
                <div style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(244,63,94,0.1), rgba(139,92,246,0.1))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.5rem',
                    marginBottom: '1.5rem',
                }}>
                    🎥
                </div>
                <h2 style={{
                    fontSize: '1.8rem',
                    fontWeight: 800,
                    color: '#1e293b',
                    marginBottom: '0.5rem',
                }}>Live Class</h2>
                <div style={{
                    display: 'inline-block',
                    padding: '6px 20px',
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, #94a3b8, #64748b)',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    marginBottom: '1rem',
                }}>
                    Coming Soon
                </div>
                <p style={{
                    fontSize: '0.95rem',
                    color: '#64748b',
                    maxWidth: '400px',
                    lineHeight: 1.6,
                }}>
                    We're working on bringing live interactive classes to Medix Prep Point. Stay tuned for updates!
                </p>
            </div>
        </StudentLayout>
    );
};

export default LiveClass;
