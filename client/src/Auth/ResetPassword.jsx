import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { FaLock, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isValidating, setIsValidating] = useState(true);
    const [isValidToken, setIsValidToken] = useState(false);
    const [resetSuccess, setResetSuccess] = useState(false);

    // Validate token on mount
    useEffect(() => {
        const validateToken = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/v1/password-reset/validate-token/${token}`);
                if (res.data.success) {
                    setIsValidToken(true);
                }
            } catch (error) {
                setIsValidToken(false);
            } finally {
                setIsValidating(false);
            }
        };

        if (token) {
            validateToken();
        } else {
            setIsValidating(false);
            setIsValidToken(false);
        }
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match!");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters!");
            return;
        }

        setIsLoading(true);
        try {
            const res = await axios.post(`${API_URL}/api/v1/password-reset/reset-password`, {
                token,
                newPassword
            });

            if (res.data.success) {
                setResetSuccess(true);
                toast.success("Password reset successfully!");
            } else {
                toast.error(res.data.message || "Failed to reset password");
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Failed to reset password");
        } finally {
            setIsLoading(false);
        }
    };

    // Loading state
    if (isValidating) {
        return (
            <div className="PageContentCenter">
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <div className="spinner" style={{
                        width: '50px',
                        height: '50px',
                        border: '4px solid #f3f3f3',
                        borderTop: '4px solid var(--primary-color)',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 20px'
                    }}></div>
                    <p>Validating reset link...</p>
                </div>
                <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
            </div>
        );
    }

    // Invalid token state
    if (!isValidToken && !resetSuccess) {
        return (
            <div>
                <Toaster />
                <div className="PageContentCenter">
                    <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                        <div className="formContainer" style={{
                            background: 'rgba(255, 255, 255, 0.9)',
                            backdropFilter: 'blur(20px)',
                            textAlign: 'center',
                            padding: '40px',
                            maxWidth: '450px'
                        }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 20px'
                            }}>
                                <FaExclamationTriangle style={{ color: 'white', fontSize: '36px' }} />
                            </div>
                            <h4 style={{ fontSize: '1.5rem', marginBottom: '10px', color: 'var(--heading-color)' }}>
                                Invalid or Expired Link
                            </h4>
                            <p style={{ color: 'var(--text-color)', marginBottom: '25px' }}>
                                This password reset link is invalid or has expired.<br />
                                Please request a new one.
                            </p>
                            <Link
                                to="/forgot-password"
                                className="btn"
                                style={{ padding: '12px 30px', marginRight: '10px' }}
                            >
                                Request New Link
                            </Link>
                            <Link
                                to="/"
                                style={{
                                    display: 'inline-block',
                                    padding: '12px 30px',
                                    color: 'var(--primary-color)',
                                    fontWeight: 600
                                }}
                            >
                                Back to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Success state
    if (resetSuccess) {
        return (
            <div>
                <Toaster />
                <div className="PageContentCenter">
                    <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
                        <div className="formContainer" style={{
                            background: 'rgba(255, 255, 255, 0.9)',
                            backdropFilter: 'blur(20px)',
                            textAlign: 'center',
                            padding: '40px',
                            maxWidth: '450px'
                        }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 20px',
                                animation: 'pulse 2s infinite'
                            }}>
                                <FaCheckCircle style={{ color: 'white', fontSize: '40px' }} />
                            </div>
                            <h4 style={{ fontSize: '1.5rem', marginBottom: '10px', color: 'var(--heading-color)' }}>
                                Password Reset Successful!
                            </h4>
                            <p style={{ color: 'var(--text-color)', marginBottom: '25px' }}>
                                Your password has been updated.<br />
                                You can now login with your new password.
                            </p>
                            <Link
                                to="/"
                                className="btn"
                                style={{ padding: '12px 40px' }}
                            >
                                Go to Login
                            </Link>
                        </div>
                    </div>
                </div>
                <style jsx>{`
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}</style>
            </div>
        );
    }

    // Reset form
    return (
        <div>
            <Toaster />
            <div className="PageContentCenter">
                <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', maxWidth: '1000px' }}>
                    <div className="signUpContainer" style={{ width: '100%', gap: '40px' }}>
                        {/* Left Side */}
                        <div className="leftSide" style={{ textAlign: 'left', padding: '20px' }}>
                            <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', lineHeight: 1.1 }}>
                                Medix <span style={{ color: 'var(--primary-color)' }}>Prep Point</span>
                            </h1>
                            <p style={{ fontSize: '1.1rem', opacity: 0.8, maxWidth: '400px' }}>
                                Set your new password securely.
                            </p>
                        </div>

                        {/* Right Side */}
                        <div className="rightSide">
                            <form className="formContainer" onSubmit={handleSubmit} style={{ background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(20px)' }}>
                                <div style={{ textAlign: 'center', marginBottom: '25px' }}>
                                    <div style={{
                                        width: '60px',
                                        height: '60px',
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg, var(--primary-color), #065f46)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 15px'
                                    }}>
                                        <FaLock style={{ color: 'white', fontSize: '24px' }} />
                                    </div>
                                    <h4 style={{ fontSize: '1.8rem', marginBottom: '5px' }}>Set New Password</h4>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>
                                        Choose a strong password
                                    </span>
                                </div>

                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>New Password</label>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="Enter new password (min 6 characters)"
                                        disabled={isLoading}
                                    />
                                </div>

                                <div className="InputFieldContainer" style={{ marginTop: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>Confirm Password</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="Confirm new password"
                                        disabled={isLoading}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn"
                                    style={{ width: '100%', marginTop: '25px', height: '48px' }}
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Resetting...' : 'Reset Password'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
