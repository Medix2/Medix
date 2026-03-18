import React, { useState, useContext } from "react";
import { Form, Input, Button, Card, Typography, message, Select, Divider } from "antd";
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from "@ant-design/icons";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../Context/AuthContext";
import "../Styles/Auth.css";

const { Title, Text } = Typography;
const { Option } = Select;

const Login = () => {
    const [loading, setLoading] = useState(false);
    const [, setAuth] = useContext(AuthContext);
    const navigate = useNavigate();

    const onFinish = async (values) => {
        try {
            setLoading(true);
            const { data } = await axios.post("/api/v1/auth/login", values);
            if (data.success) {
                setAuth({ user: data.user, token: data.token });
                localStorage.setItem("auth", JSON.stringify({ user: data.user, token: data.token }));
                message.success(data.message);

                // Role-based redirect
                if (data.user.role === 2) navigate("/admin/dashboard");
                else if (data.user.role === 1) navigate("/teacher/dashboard");
                else navigate("/student/dashboard");
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Login failed");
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
                <Title level={2} className="auth-title">Medix Tuition Portal</Title>
                <Text className="auth-subtitle">Sign in to your account</Text>

                <Form layout="vertical" onFinish={onFinish} size="large" style={{ marginTop: "32px" }}>
                    <Form.Item name="email" rules={[{ required: true, type: "email", message: "Enter valid email" }]}>
                        <Input prefix={<MailOutlined />} placeholder="Email Address" />
                    </Form.Item>
                    <Form.Item name="password" rules={[{ required: true, message: "Enter password" }]}>
                        <Input.Password prefix={<LockOutlined />} placeholder="Password" />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block className="auth-btn">
                            Sign In
                        </Button>
                    </Form.Item>
                </Form>

                <Divider plain>
                    <Text type="secondary">Don't have an account?</Text>
                </Divider>
                <Link to="/register">
                    <Button block size="large" className="auth-btn-secondary">
                        Create Account
                    </Button>
                </Link>
            </Card>
        </div>
    );
};

export default Login;
