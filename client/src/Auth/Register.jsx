import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const Register = () => {

    // Force light theme on auth pages
    useEffect(() => {
        const prevTheme = document.documentElement.getAttribute('data-theme');
        document.documentElement.setAttribute('data-theme', 'light');
        return () => { if (prevTheme) document.documentElement.setAttribute('data-theme', prevTheme); };
    }, []);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [Phone, setPhone] = useState("");
    const [occupation, setOccupation] = useState("");
    const [city, setCity] = useState("");
    const [promo, setPromo] = useState("");
    const [promoError, setPromoError] = useState("");
    const navigate = useNavigate();

    // form function
    const handleSubmit = async (e) => {
        e.preventDefault();
        setPromoError("");

        // Validate password match
        if (password !== confirmPassword) {
            toast.error("Passwords do not match!");
            return;
        }

        if (password.length < 6) {
            toast.error("Password must be at least 6 characters!");
            return;
        }

        try {
            const res = await axios.post(`${API_URL}/api/v1/auth/register`, {
                name,
                email,
                password,
                Phone,
                city,
                occupation,
                question: "confirm_password_flow",
                promo
            });

            if (res && res.data.success) {
                toast.success(res.data && res.data.message);
                navigate("/");
            } else {
                toast.error(res.data.message);
            }
        } catch (error) {
            console.log(error);
            const msg = error.response?.data?.message || "Something went wrong";
            // If promo-related error, show premium popup
            if (msg.toLowerCase().includes("promo")) {
                setPromoError(msg);
            } else {
                toast.error(msg);
            }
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
                    alignItems: 'flex-start',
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
                            Join thousands of students on their path to medical excellence
                        </p>
                    </div>

                    {/* Registration Form */}
                    <div className="animate-slide-up stagger-1" style={{
                        width: '100%',
                        maxWidth: '650px',
                        margin: '0 auto',
                    }}>
                        <form onSubmit={handleSubmit} className="card-premium-3d glass-premium" style={{
                            padding: '2.5rem',
                            border: '1px solid rgba(255, 255, 255, 0.4)',
                            background: 'rgba(255, 255, 255, 0.4)'
                        }}>
                            <div style={{ marginBottom: '1.8rem', textAlign: 'center' }}>
                                <h4 style={{ fontSize: '1.8rem', marginBottom: '0.4rem', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.03em' }}>
                                    🎓 Create Your Account
                                </h4>
                                <span style={{ fontSize: '0.95rem', color: '#64748b', fontWeight: 500 }}>
                                    Join thousands of students on their path to medical excellence.
                                </span>
                            </div>

                            {/* Two Column Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Phone Number</label>
                                    <input
                                        type="text"
                                        value={Phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="+92 300 1234567"
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="name@example.com"
                                    />
                                </div>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>City</label>
                                    <input
                                        type="text"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="Lahore"
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Father's Occupation</label>
                                    <input
                                        type="text"
                                        value={occupation}
                                        onChange={(e) => setOccupation(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="Business / Job / Other"
                                    />
                                </div>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Promo Code (Optional)</label>
                                    <input
                                        type="text"
                                        value={promo}
                                        onChange={(e) => setPromo(e.target.value.toUpperCase())}
                                        className="InputField"
                                        placeholder="Enter promo code"
                                        style={{ textTransform: 'uppercase' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Password</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="Min 6 characters"
                                    />
                                </div>
                                <div className="InputFieldContainer">
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 600, color: '#1e293b' }}>Confirm Password</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        className="InputField"
                                        placeholder="Re-enter password"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn-premium-3d" style={{
                                width: '100%',
                                height: '56px',
                                fontSize: '1.1rem',
                                marginTop: '1.5rem'
                            }}>
                                Create Account
                            </button>

                            <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                                <span style={{ color: '#64748b' }}>Already have an account? </span>
                                <Link to="/" style={{ color: '#0891b2', fontWeight: 600 }}>
                                    Sign In
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Premium Promo Code Error Popup */}
            {promoError && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 9999,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    animation: 'fadeIn 0.3s ease',
                }}>
                    <div style={{
                        background: '#fff', borderRadius: '24px', padding: '2.5rem 2rem',
                        maxWidth: '420px', width: '90%', textAlign: 'center',
                        boxShadow: '0 25px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)',
                        animation: 'slideUp 0.35s cubic-bezier(.4,0,.2,1)',
                    }}>
                        <div style={{
                            width: '64px', height: '64px', borderRadius: '50%',
                            background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 1.2rem', fontSize: '2rem',
                        }}>
                            ⚠️
                        </div>
                        <h3 style={{
                            fontSize: '1.3rem', fontWeight: 800, color: '#1e293b',
                            marginBottom: '0.6rem', letterSpacing: '-0.02em',
                        }}>
                            Invalid Promo Code
                        </h3>
                        <p style={{
                            fontSize: '0.92rem', color: '#64748b', lineHeight: 1.6,
                            marginBottom: '1.8rem',
                        }}>
                            The promo code you entered doesn't exist or is no longer active. Please enter a valid code or leave the field blank.
                        </p>
                        <button
                            onClick={() => { setPromoError(""); setPromo(""); }}
                            style={{
                                background: 'linear-gradient(135deg, #f43f5e, #e11d48)',
                                color: '#fff', border: 'none', borderRadius: '14px',
                                padding: '14px 36px', fontSize: '1rem', fontWeight: 700,
                                cursor: 'pointer', boxShadow: '0 4px 16px rgba(244,63,94,0.3)',
                                transition: 'all 0.2s', width: '100%',
                            }}
                        >
                            Got it, I'll fix it
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slideUp { from { opacity: 0; transform: translateY(30px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
            `}</style>
        </div>
    )
}

export default Register
