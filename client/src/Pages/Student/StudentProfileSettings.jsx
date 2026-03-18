import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout'
import { AuthContext } from "../../Context/AuthContext";
import toast from "react-hot-toast";
import axios from "axios";
import { MdCloudUpload, MdEdit } from 'react-icons/md';
import defaultUser from '../../Assets/user.jpg';
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const goalOptions = [
    { value: 'MDCAT', label: 'MDCAT', emoji: '🩺', color: '#0891b2' },
    { value: 'NUMS', label: 'NUMS', emoji: '🎓', color: '#10b981' },
    { value: 'ARMY TESTS', label: 'ARMY TESTS', emoji: '🎖️', color: '#f59e0b' },
    { value: 'OTHERS', label: 'OTHERS', emoji: '📚', color: '#8b5cf6' },
];

const GoalEditSection = ({ auth, setAuth }) => {
    const [selectedGoals, setSelectedGoals] = useState(auth?.user?.goals || []);
    const [dreamCollege, setDreamCollege] = useState(auth?.user?.dreamColleges?.[0] || '');
    const [saving, setSaving] = useState(false);

    const handleGoalToggle = (goal) => {
        setSelectedGoals(prev =>
            prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
        );
    };

    const handleSaveGoals = async () => {
        setSaving(true);
        try {
            const { data } = await axios.put(`${API_URL}/api/v1/auth/update-goals`, {
                goals: selectedGoals,
                dreamColleges: dreamCollege.trim() ? [dreamCollege.trim()] : [],
            });
            if (data.success) {
                toast.success('Goals updated! 🎯');
                const updatedUser = data.user;
                setAuth(prev => ({ ...prev, user: updatedUser }));
                const authData = JSON.parse(localStorage.getItem('auth'));
                localStorage.setItem('auth', JSON.stringify({ ...authData, user: updatedUser }));
            } else {
                toast.error(data.message || 'Failed to update goals');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update goals');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="profile-card">
            <h4 className="profile-card-title">
                🎯 Target Goal
            </h4>
            <p className="profile-card-desc">
                Select your target exam(s). You can change these anytime.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px' }}>
                {goalOptions.map(option => {
                    const isSelected = selectedGoals.includes(option.value);
                    return (
                        <div
                            key={option.value}
                            onClick={() => handleGoalToggle(option.value)}
                            className={`profile-goal-option ${isSelected ? 'selected' : ''}`}
                            style={{
                                borderColor: isSelected ? option.color : undefined,
                                background: isSelected ? `${option.color}15` : undefined,
                            }}
                        >
                            <span style={{ fontSize: '1.3rem' }}>{option.emoji}</span>
                            <span style={{
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                color: isSelected ? option.color : undefined,
                            }}>{option.label}</span>
                            {isSelected && (
                                <span style={{
                                    marginLeft: 'auto',
                                    width: '22px',
                                    height: '22px',
                                    borderRadius: '50%',
                                    background: option.color,
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '11px',
                                    fontWeight: 'bold',
                                }}>✓</span>
                            )}
                        </div>
                    );
                })}
            </div>
            {selectedGoals.includes('MDCAT') && (
                <div style={{ marginBottom: '20px' }}>
                    <label className="profile-label">🩺 Dream Medical College</label>
                    <input
                        type="text"
                        value={dreamCollege}
                        onChange={(e) => setDreamCollege(e.target.value)}
                        placeholder="e.g., King Edward Medical University"
                        className="profile-input"
                    />
                </div>
            )}
            <button
                onClick={handleSaveGoals}
                disabled={saving}
                className="btn"
                style={{ padding: '12px 32px' }}
            >
                {saving ? 'Saving...' : 'Save Goals'}
            </button>
        </div>
    );
};

const StudentProfileSettings = () => {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setphone] = useState("");
    const [city, setCity] = useState("");
    const [occupation, setOccupation] = useState("");
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [saving, setSaving] = useState(false);

    const [auth, setAuth] = useContext(AuthContext);

    useEffect(() => {
        if (auth?.user) {
            setName(auth.user.name || "");
            setEmail(auth.user.email || "");
            setphone(auth.user.phone || auth.user.Phone || "");
            setCity(auth.user.city || "");
            setOccupation(auth.user.occupation || "");
            setPhotoPreview(auth.user.photo || null);
        }
    }, [auth?.user]);

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 200 * 1024) {
                toast.error("File size exceeds 200KB limit.");
                return;
            }
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handlePhotoUpload = async () => {
        if (!photoFile) {
            toast.error("Please select a new photo first.");
            return;
        }

        const formData = new FormData();
        formData.append('photo', photoFile);

        setUploadingPhoto(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/auth/upload-profile`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: auth?.token
                }
            });

            if (data?.success) {
                toast.success("Profile photo updated!");
                const updatedUser = { ...auth.user, photo: data.photo };
                setAuth({ ...auth, user: updatedUser });
                localStorage.setItem('auth', JSON.stringify({ ...auth, user: updatedUser }));
                setPhotoFile(null);
            } else {
                toast.error(data?.message || "Upload failed");
            }
        } catch (error) {
            console.error("Upload error:", error);
            if (error.response?.status === 400 && error.response?.data?.message?.includes('size')) {
                toast.error("File size too large. Max 200KB allowed.");
            } else {
                toast.error(error.response?.data?.message || "Something went wrong during upload.");
            }
        } finally {
            setUploadingPhoto(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const { data } = await axios.put(
                `${API_URL}/api/v1/auth/profile`,
                {
                    name,
                    email,
                    Phone: phone,
                    city,
                    occupation,
                },
                {
                    headers: {
                        Authorization: auth?.token,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (data.success) {
                toast.success("Profile updated successfully!");
                const updatedUser = data.updatedUser || data.user;

                // Preserve fields not returned by updateProfileController
                const mergedUser = {
                    ...auth.user,
                    name: updatedUser.name || auth.user.name,
                    email: updatedUser.email || auth.user.email,
                    phone: updatedUser.Phone || updatedUser.phone || phone,
                    Phone: updatedUser.Phone || phone,
                    city: updatedUser.city || auth.user.city,
                    occupation: updatedUser.occupation || auth.user.occupation,
                    photo: updatedUser.photo || auth.user.photo,
                };

                localStorage.setItem(
                    "auth",
                    JSON.stringify({
                        ...auth,
                        user: mergedUser,
                    })
                );
                setAuth((prevAuth) => ({
                    ...prevAuth,
                    user: mergedUser,
                }));
            } else {
                toast.error(data.message || "Failed to update profile.");
            }
        } catch (error) {
            console.error("Error updating profile:", error.response?.data || error.message);
            toast.error(error.response?.data?.message || "An error occurred while updating profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <StudentLayout title={"Profile Settings"}>

            <div style={{ maxWidth: '800px', margin: '0 auto' }}>

                {/* Profile Photo Card */}
                <div className="profile-card">
                    <h4 className="profile-card-title">Profile Photo</h4>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative' }}>
                            <img
                                src={photoPreview || defaultUser}
                                alt="Profile"
                                className="profile-avatar"
                                onError={(e) => { e.target.src = defaultUser; }}
                            />
                            <label
                                htmlFor="photoInput"
                                className="profile-avatar-edit"
                            >
                                <MdEdit size={18} />
                            </label>
                            <input
                                type="file"
                                id="photoInput"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handlePhotoChange}
                                style={{ display: 'none' }}
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <p className="profile-card-desc" style={{ marginBottom: '12px', lineHeight: 1.5 }}>
                                Upload a profile photo. <br />
                                <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>Max size: 200KB • JPG, PNG, WebP</span>
                            </p>
                            {photoFile && (
                                <button
                                    type="button"
                                    onClick={handlePhotoUpload}
                                    disabled={uploadingPhoto}
                                    className="btn"
                                    style={{
                                        padding: '10px 20px',
                                        fontSize: '0.9rem',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    <MdCloudUpload size={18} /> {uploadingPhoto ? 'Uploading...' : 'Save Photo'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Personal Information Card */}
                <div className="profile-card">
                    <h4 className="profile-card-title">Personal Information</h4>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                            <div>
                                <label className="profile-label">Full Name</label>
                                <input
                                    type='text'
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="profile-input"
                                    placeholder="Enter your full name"
                                />
                            </div>
                            <div>
                                <label className="profile-label">Email Address</label>
                                <input
                                    type='text'
                                    value={email}
                                    disabled
                                    className="profile-input profile-input-disabled"
                                />
                            </div>
                            <div>
                                <label className="profile-label">Phone Number</label>
                                <input
                                    type='text'
                                    value={phone}
                                    onChange={(e) => setphone(e.target.value)}
                                    className="profile-input"
                                    placeholder="Enter your phone number"
                                />
                            </div>
                            <div>
                                <label className="profile-label">City</label>
                                <input
                                    type='text'
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="profile-input"
                                    placeholder="Enter your city"
                                />
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label className="profile-label">Father's Occupation</label>
                                <input
                                    type="text"
                                    value={occupation}
                                    onChange={(e) => setOccupation(e.target.value)}
                                    className="profile-input"
                                    placeholder="Enter father's occupation"
                                />
                            </div>
                        </div>
                        <button
                            type='submit'
                            className='btn'
                            disabled={saving}
                            style={{ marginTop: '24px', padding: '12px 32px' }}
                        >
                            {saving ? 'Saving...' : 'Update Profile'}
                        </button>
                    </form>
                </div>

                {/* Target Goal Card */}
                <GoalEditSection auth={auth} setAuth={setAuth} />
            </div>

        </StudentLayout>
    )
}

export default StudentProfileSettings
