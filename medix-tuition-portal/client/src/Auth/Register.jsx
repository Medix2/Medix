import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, message, Select, Divider, Upload } from "antd";
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, HomeOutlined, CameraOutlined, ManOutlined } from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "../Styles/Auth.css";

const { Title, Text } = Typography;
const { Option } = Select;

const Register = () => {
    const [loading, setLoading] = useState(false);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const navigate = useNavigate();

    const handlePhotoChange = (info) => {
        const file = info.file?.originFileObj || info.file;
        if (file) {
            setPhotoFile(file);
            const reader = new FileReader();
            reader.onload = (e) => setPhotoPreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const onFinish = async (values) => {
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("email", values.email);
            formData.append("phone", values.phone);
            formData.append("password", values.password);
            formData.append("role", values.role);
            formData.append("city", values.city || "");
            formData.append("gender", values.gender || "male");
            if (photoFile) formData.append("photo", photoFile);

            const { data } = await axios.post("/api/v1/auth/register", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (data.success) {
                message.success(data.message);
                navigate("/");
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-bg-shapes">
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>
            </div>
            <Card className="auth-card" bordered={false}>
                <div className="auth-logo">🎓</div>
                <Title level={2} className="auth-title">Create Account</Title>
                <Text className="auth-subtitle">Join Medix Tuition Portal</Text>

                <Form layout="vertical" onFinish={onFinish} size="large" style={{ marginTop: "24px" }}
                    initialValues={{ role: 0 }}>

                    {/* Profile Photo */}
                    <div style={{ textAlign: "center", marginBottom: "20px" }}>
                        <Upload
                            showUploadList={false}
                            beforeUpload={() => false}
                            onChange={handlePhotoChange}
                            accept="image/*"
                        >
                            <div style={{
                                width: "90px", height: "90px", borderRadius: "50%",
                                background: photoPreview ? `url(${photoPreview}) center/cover` : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                cursor: "pointer", margin: "0 auto", border: "3px solid #e2e8f0",
                                transition: "all 0.3s",
                            }}>
                                {!photoPreview && <CameraOutlined style={{ color: "#fff", fontSize: "24px" }} />}
                            </div>
                        </Upload>
                        <Text type="secondary" style={{ fontSize: "12px", display: "block", marginTop: "6px" }}>
                            Click to upload profile photo
                        </Text>
                    </div>

                    <Form.Item name="name" rules={[{ required: true, message: "Enter your name" }]}>
                        <Input prefix={<UserOutlined />} placeholder="Full Name" />
                    </Form.Item>
                    <Form.Item name="email" rules={[{ required: true, type: "email", message: "Enter valid email" }]}>
                        <Input prefix={<MailOutlined />} placeholder="Email Address" />
                    </Form.Item>
                    <Form.Item name="phone" rules={[{ required: true, message: "Enter phone number" }]}>
                        <Input prefix={<PhoneOutlined />} placeholder="Phone Number" />
                    </Form.Item>
                    <Form.Item name="gender" label="Gender" initialValue="male">
                        <Select>
                            <Option value="male">Male</Option>
                            <Option value="female">Female</Option>
                            <Option value="other">Other</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="city">
                        <Input prefix={<HomeOutlined />} placeholder="City" />
                    </Form.Item>
                    <Form.Item name="role" label="I am a">
                        <Select>
                            <Option value={0}>Student — Looking for tutors</Option>
                            <Option value={1}>Teacher — Want to teach</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="password" rules={[{ required: true, min: 6, message: "Minimum 6 characters" }]}>
                        <Input.Password prefix={<LockOutlined />} placeholder="Password" />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block className="auth-btn">
                            Create Account
                        </Button>
                    </Form.Item>
                </Form>

                <Divider plain>
                    <Text type="secondary">Already have an account?</Text>
                </Divider>
                <Link to="/">
                    <Button block size="large" className="auth-btn-secondary">
                        Sign In
                    </Button>
                </Link>
            </Card>
        </div>
    );
};

export default Register;
