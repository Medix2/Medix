import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const GoalSelectionModal = ({ onComplete, onSkip }) => {
    const [step, setStep] = useState(1);
    const [selectedGoals, setSelectedGoals] = useState([]);
    const [dreamColleges, setDreamColleges] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSkip = async () => {
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/auth/update-goals`, {
                goals: [],
                dreamColleges: [],
            });
            // Use onComplete with server response so hasCompletedGoalSetup persists
            if (data.success && data.user) {
                if (onComplete) onComplete(data.user);
                else if (onSkip) onSkip();
            } else {
                if (onSkip) onSkip();
            }
        } catch (err) {
            console.error('Skip error:', err);
            if (onSkip) onSkip();
        }
    };

    const goalOptions = [
        { value: 'MDCAT', label: 'MDCAT', emoji: '🩺', color: '#0891b2' },
        { value: 'NUMS', label: 'NUMS', emoji: '🎓', color: '#10b981' },
        { value: 'ARMY TESTS', label: 'ARMY TESTS', emoji: '🎖️', color: '#f59e0b' },
        { value: 'OTHERS', label: 'OTHERS', emoji: '📚', color: '#8b5cf6' }
    ];

    const handleGoalToggle = (goal) => {
        setSelectedGoals(prev => {
            if (prev.includes(goal)) {
                // Remove goal and its college entry
                const newColleges = { ...dreamColleges };
                delete newColleges[goal];
                setDreamColleges(newColleges);
                return prev.filter(g => g !== goal);
            } else {
                return [...prev, goal];
            }
        });
    };

    const handleCollegeChange = (goal, value) => {
        setDreamColleges(prev => ({
            ...prev,
            [goal]: value
        }));
    };

    const handleNext = () => {
        if (selectedGoals.length === 0) {
            toast.error('Please select at least one goal');
            return;
        }
        // If MDCAT is selected, go to step 2 for dream college input
        if (selectedGoals.includes('MDCAT')) {
            setStep(2);
        } else {
            // No MDCAT — skip step 2, submit directly
            submitGoals([]);
        }
    };

    const submitGoals = async (colleges) => {
        setIsSubmitting(true);
        try {
            const { data } = await axios.put(
                `${API_URL}/api/v1/auth/update-goals`,
                {
                    goals: selectedGoals,
                    dreamColleges: colleges
                }
            );

            if (data.success) {
                toast.success('Goals saved successfully! 🎯');
                onComplete(data.user);
            } else {
                toast.error(data.message || 'Failed to save goals');
            }
        } catch (error) {
            console.error('Error saving goals:', error);
            toast.error(error.response?.data?.message || 'Failed to save goals');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async () => {
        // Only validate dream college for MDCAT
        const mdcatCollege = dreamColleges['MDCAT']?.trim();
        if (!mdcatCollege) {
            toast.error('Please enter your dream medical college');
            return;
        }
        submitGoals([mdcatCollege]);
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            animation: 'fadeIn 0.3s ease-out'
        }}>
            <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderRadius: '24px',
                padding: '2.5rem',
                maxWidth: '550px',
                width: '100%',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                animation: 'slideUp 0.4s ease-out'
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '70px',
                        height: '70px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #0891b2, #10b981)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem',
                        fontSize: '2rem',
                        animation: 'pulse 2s infinite'
                    }}>
                        🎯
                    </div>
                    <h2 style={{
                        fontSize: '1.8rem',
                        fontWeight: 700,
                        color: '#1e293b',
                        marginBottom: '0.5rem'
                    }}>
                        {step === 1 ? "What's Your Goal?" : "Dream Medical College"}
                    </h2>
                    <p style={{
                        fontSize: '0.9rem',
                        color: '#64748b',
                        margin: 0
                    }}>
                        {step === 1
                            ? 'Select your target exam(s) - you can choose multiple!'
                            : 'Enter your dream medical college for each goal'}
                    </p>
                </div>

                {/* Step 1: Goal Selection */}
                {step === 1 && (
                    <div>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '1rem',
                            marginBottom: '2rem'
                        }}>
                            {goalOptions.map(option => {
                                const isSelected = selectedGoals.includes(option.value);
                                return (
                                    <div
                                        key={option.value}
                                        onClick={() => handleGoalToggle(option.value)}
                                        style={{
                                            padding: '1.25rem',
                                            borderRadius: '16px',
                                            border: `2px solid ${isSelected ? option.color : '#e2e8f0'}`,
                                            background: isSelected
                                                ? `linear-gradient(135deg, ${option.color}15, ${option.color}05)`
                                                : 'white',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            textAlign: 'center',
                                            position: 'relative',
                                            transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                                            boxShadow: isSelected ? `0 4px 12px ${option.color}30` : '0 2px 4px rgba(0,0,0,0.05)'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isSelected) {
                                                e.currentTarget.style.borderColor = option.color;
                                                e.currentTarget.style.transform = 'scale(1.02)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isSelected) {
                                                e.currentTarget.style.borderColor = '#e2e8f0';
                                                e.currentTarget.style.transform = 'scale(1)';
                                            }
                                        }}
                                    >
                                        {isSelected && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '8px',
                                                right: '8px',
                                                width: '24px',
                                                height: '24px',
                                                borderRadius: '50%',
                                                background: option.color,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '12px',
                                                color: 'white',
                                                fontWeight: 'bold'
                                            }}>
                                                ✓
                                            </div>
                                        )}
                                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                                            {option.emoji}
                                        </div>
                                        <div style={{
                                            fontSize: '0.95rem',
                                            fontWeight: 600,
                                            color: isSelected ? option.color : '#1e293b'
                                        }}>
                                            {option.label}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            onClick={handleNext}
                            style={{
                                width: '100%',
                                height: '52px',
                                background: selectedGoals.length > 0 ? '#0891b2' : '#cbd5e1',
                                color: 'white',
                                border: 'none',
                                borderRadius: '14px',
                                fontSize: '1rem',
                                fontWeight: 700,
                                cursor: selectedGoals.length > 0 ? 'pointer' : 'not-allowed',
                                transition: 'all 0.3s ease',
                                boxShadow: selectedGoals.length > 0 ? '0 4px 12px rgba(8, 145, 178, 0.3)' : 'none'
                            }}
                            onMouseEnter={(e) => {
                                if (selectedGoals.length > 0) {
                                    e.target.style.background = '#0e7490';
                                    e.target.style.transform = 'translateY(-2px)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (selectedGoals.length > 0) {
                                    e.target.style.background = '#0891b2';
                                    e.target.style.transform = 'translateY(0)';
                                }
                            }}
                        >
                            Next Step →
                        </button>
                        <button
                            onClick={handleSkip}
                            style={{
                                width: '100%',
                                height: '40px',
                                background: 'transparent',
                                color: '#94a3b8',
                                border: 'none',
                                borderRadius: '10px',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                cursor: 'pointer',
                                marginTop: '8px',
                                transition: 'color 0.2s',
                            }}
                            onMouseEnter={(e) => { e.target.style.color = '#64748b'; }}
                            onMouseLeave={(e) => { e.target.style.color = '#94a3b8'; }}
                        >
                            Skip for now
                        </button>
                    </div>
                )}

                {/* Step 2: Dream College (MDCAT only) */}
                {step === 2 && (
                    <div>
                        <div style={{ marginBottom: '2rem' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    marginBottom: '0.5rem',
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    color: '#1e293b'
                                }}>
                                    <span style={{ fontSize: '1.2rem' }}>🩺</span>
                                    Dream Medical College
                                </label>
                                <input
                                    type="text"
                                    value={dreamColleges['MDCAT'] || ''}
                                    onChange={(e) => handleCollegeChange('MDCAT', e.target.value)}
                                    placeholder={`e.g., King Edward Medical University`}
                                    style={{
                                        width: '100%',
                                        padding: '0.875rem 1rem',
                                        borderRadius: '12px',
                                        border: '2px solid #e2e8f0',
                                        fontSize: '0.95rem',
                                        outline: 'none',
                                        transition: 'all 0.2s ease',
                                        background: 'white'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#0891b2';
                                        e.target.style.boxShadow = '0 0 0 3px #0891b215';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => setStep(1)}
                                style={{
                                    flex: 1,
                                    height: '52px',
                                    background: 'white',
                                    color: '#64748b',
                                    border: '2px solid #e2e8f0',
                                    borderRadius: '14px',
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.borderColor = '#cbd5e1';
                                    e.target.style.color = '#1e293b';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.borderColor = '#e2e8f0';
                                    e.target.style.color = '#64748b';
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                style={{
                                    flex: 2,
                                    height: '52px',
                                    background: isSubmitting ? '#cbd5e1' : 'linear-gradient(135deg, #0891b2, #10b981)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '14px',
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 4px 12px rgba(8, 145, 178, 0.3)'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isSubmitting) {
                                        e.target.style.transform = 'translateY(-2px)';
                                        e.target.style.boxShadow = '0 6px 16px rgba(8, 145, 178, 0.4)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.transform = 'translateY(0)';
                                    e.target.style.boxShadow = '0 4px 12px rgba(8, 145, 178, 0.3)';
                                }}
                            >
                                {isSubmitting ? 'Saving...' : 'Go For It! 🚀'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
        </div>
    );
};

export default GoalSelectionModal;
