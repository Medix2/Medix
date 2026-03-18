import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const ForgotPassword = () => {
  // Force light theme on auth pages
  useEffect(() => {
    const prevTheme = document.documentElement.getAttribute('data-theme');
    document.documentElement.setAttribute('data-theme', 'light');
    return () => { if (prevTheme) document.documentElement.setAttribute('data-theme', prevTheme); };
  }, []);
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // form function
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/v1/password-reset/request-reset`, {
        email
      });

      if (res && res.data.success) {
        setEmailSent(true);
        toast.success("Check your email for reset link!");
      } else {
        toast.error(res.data.message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <Toaster />
      <div className='PageContentCenter login-animated-bg' style={{ padding: '2rem 0' }}>
        {/* Background Objects */}
        <div className="bg-animated-object bg-blur-circle" style={{ width: '400px', height: '400px', background: 'rgba(8, 145, 178, 0.15)', top: '-100px', left: '-100px' }}></div>
        <div className="bg-animated-object bg-blur-circle" style={{ width: '300px', height: '300px', background: 'rgba(16, 185, 129, 0.1)', bottom: '50px', right: '10%', animationDelay: '-5s' }}></div>

        {/* Animated Icons */}
        <div className="bg-animated-object" style={{ top: '15%', left: '10%' }}>
          <span className="bg-icon-object dna">🧬</span>
        </div>
        <div className="bg-animated-object" style={{ bottom: '20%', left: '5%' }}>
          <span className="bg-icon-object globe">🌍</span>
        </div>
        <div className="bg-animated-object" style={{ top: '10%', right: '15%' }}>
          <span className="bg-icon-object sparkle">✨</span>
        </div>
        <div className="bg-animated-object" style={{ bottom: '15%', right: '5%' }}>
          <span className="bg-icon-object dna" style={{ animationDelay: '-8s' }}>🧬</span>
        </div>

        <div className="container" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          maxWidth: '1200px',
          flexDirection: 'column',
          margin: '0 auto',
          background: 'transparent',
          border: 'none',
          boxShadow: 'none',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          height: 'auto',
          overflow: 'visible'
        }}>

          {/* Centered Branding */}
          <div style={{
            textAlign: 'center',
            marginBottom: '2rem',
            width: '100%',
            animation: 'fadeInUp 0.8s ease-out',
          }}>
            <img
              src="https://media3.giphy.com/media/v1.Y2lkPTZjMDliOTUyeW5hNWx6NDE1N3Ixenh5aG1vd3A2ODhwdnN0NjF0eWg0aGFuajFhaSZlcD12MV9zdGlja2Vyc19zZWFyY2gmY3Q9cw/QTmXYi2NqjduMDcndP/giphy.gif"
              alt="Decorative Sticker"
              className="animate-jump"
              style={{
                width: '140px',
                height: 'auto',
                marginBottom: '0.5rem',
                filter: 'drop-shadow(0 0 10px rgba(8, 145, 178, 0.2))'
              }}
            />
            <h1 className="gradient-text-animated" style={{
              fontSize: '4rem',
              marginBottom: '0.5rem',
              lineHeight: 1.1,
              fontFamily: "'Poppins', 'Outfit', sans-serif",
              fontWeight: '800',
            }}>
              Medix Prep Point
            </h1>
            <p style={{
              fontSize: '1rem',
              color: '#64748b',
              maxWidth: '600px',
              margin: '0 auto',
              lineHeight: '1.6'
            }}>
              Recover your account access quickly and securely
            </p>
          </div>

          {/* Form Container */}
          <div style={{
            width: '100%',
            maxWidth: '450px',
            margin: '0 auto',
            animation: 'fadeInUp 1s ease-out 0.2s',
            animationFillMode: 'backwards'
          }}>
            {emailSent ? (
              // Success State
              <div style={{
                background: 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '24px',
                padding: '3rem',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 10px 40px rgba(0,0,0,0.04)',
                textAlign: 'center'
              }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem',
                  fontSize: '2.5rem',
                  animation: 'pulse 2s infinite'
                }}>
                  ✉️
                </div>
                <h4 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 600, color: '#1e293b' }}>
                  Check Your Email
                </h4>
                <p style={{ color: '#64748b', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                  We've sent a password reset link to<br />
                  <strong style={{ color: '#0891b2' }}>{email}</strong>
                </p>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
                  The link will expire in 1 hour.<br />
                  Don't forget to check your spam folder!
                </p>
                <Link
                  to="/"
                  style={{
                    display: 'inline-block',
                    background: '#0891b2',
                    color: 'white',
                    padding: '14px 40px',
                    borderRadius: '14px',
                    fontWeight: 700,
                    textDecoration: 'none',
                    boxShadow: '0 4px 12px rgba(8, 145, 178, 0.2)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Back to Login
                </Link>
              </div>
            ) : (
              // Form State
              <form onSubmit={handleSubmit} style={{
                background: 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '24px',
                padding: '2.5rem',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 10px 40px rgba(0,0,0,0.04)'
              }}>
                <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #0891b2, #0e7490)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                    fontSize: '1.5rem'
                  }}>
                    🔐
                  </div>
                  <h4 style={{ fontSize: '1.6rem', marginBottom: '0.3rem', fontWeight: 600, color: '#1e293b' }}>
                    Forgot Password?
                  </h4>
                  <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    No worries! Enter your email to reset it.
                  </span>
                </div>

                <div className="InputFieldContainer" style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="InputField"
                    placeholder="Enter your registered email"
                    disabled={isLoading}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    height: '52px',
                    background: '#0891b2',
                    color: 'white',
                    border: 'none',
                    borderRadius: '14px',
                    fontSize: '1rem',
                    fontWeight: 700,
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 12px rgba(8, 145, 178, 0.2)',
                    opacity: isLoading ? 0.7 : 1
                  }}
                  disabled={isLoading}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      e.target.style.background = '#0e7490';
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(8, 145, 178, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = '#0891b2';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(8, 145, 178, 0.2)';
                  }}
                >
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                  <span style={{ color: '#64748b' }}>Remember your password? </span>
                  <Link to="/" style={{ color: '#0891b2', fontWeight: 600 }}>
                    Sign In
                  </Link>
                </div>
              </form>
            )}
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
  )
}

export default ForgotPassword
