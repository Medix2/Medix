import React, { useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../Context/AuthContext';
import { MdCloudUpload, MdClose } from 'react-icons/md';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const ProfileUploadModal = ({ onClose }) => {
    const [auth, setAuth] = useContext(AuthContext);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.size > 200 * 1024) { // 200KB limit
                toast.error("File size exceeds 200KB limit.");
                return;
            }
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleUpload = async () => {
        if (!file) {
            toast.error("Please select a file first.");
            return;
        }

        const formData = new FormData();
        formData.append('photo', file);

        setLoading(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/auth/upload-profile`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    // Authorization header is usually handled by axios interceptor or needs to be added if manual
                    Authorization: auth?.token
                }
            });

            if (data?.success) {
                toast.success("Profile picture updated!");

                // Update Auth Context with new photo
                const updatedUser = { ...auth.user, photo: data.photo };
                setAuth({ ...auth, user: updatedUser });

                // Update LocalStorage
                const localData = JSON.parse(localStorage.getItem('auth'));
                localData.user = updatedUser;
                localStorage.setItem('auth', JSON.stringify(localData));

                onClose();
            } else {
                toast.error(data?.message || "Upload failed");
            }
        } catch (error) {
            console.error("Upload error:", error);
            // Check for specific error message from backend
            if (error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Something went wrong during upload.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '30px',
                borderRadius: '20px',
                width: '90%',
                maxWidth: '400px',
                textAlign: 'center',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                position: 'relative'
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    background: 'transparent',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    color: '#666'
                }}><MdClose /></button>

                <h3 style={{ marginBottom: '10px', color: 'var(--heading-color)' }}>Complete your profile!</h3>
                <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '20px' }}>Add a photo (Max 200KB).</p>

                <div style={{
                    border: '2px dashed #ccc',
                    borderRadius: '10px',
                    padding: '20px',
                    marginBottom: '20px',
                    cursor: 'pointer',
                    position: 'relative'
                }} onClick={() => document.getElementById('fileInput').click()}>

                    {preview ? (
                        <img src={preview} alt="Preview" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                        <div style={{ color: '#aaa' }}>
                            <MdCloudUpload size={50} />
                            <p>Click to upload</p>
                        </div>
                    )}
                    <input
                        type="file"
                        id="fileInput"
                        accept="image/*"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '10px 20px',
                            background: 'transparent',
                            border: '1px solid #ccc',
                            borderRadius: '8px',
                            cursor: 'pointer'
                        }}
                    >
                        Skip for Now
                    </button>
                    <button
                        onClick={handleUpload}
                        disabled={loading || !file}
                        style={{
                            padding: '10px 20px',
                            background: 'var(--primary-gradient)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: loading || !file ? 'not-allowed' : 'pointer',
                            opacity: loading || !file ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Uploading...' : 'Save Photo'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileUploadModal;
