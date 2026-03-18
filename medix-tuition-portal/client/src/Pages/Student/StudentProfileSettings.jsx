import React, { useState, useEffect, useContext } from "react";
import { Card, Form, Input, Button, Typography, message, Upload, Tag, Alert, Row, Col, Select, Divider } from "antd";
import { CameraOutlined, IdcardOutlined, CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, LockOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";

const { Title, Text } = Typography;
const { Option } = Select;

const StudentProfileSettings = () => {
    const [auth, setAuth] = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [pwLoading, setPwLoading] = useState(false);
    const [photoLoading, setPhotoLoading] = useState(false);
    const [nicLoading, setNicLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [form] = Form.useForm();
    const [pwForm] = Form.useForm();

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await axios.get("/api/v1/auth/profile");
            if (data.success) {
                setUserData(data.user);
                form.setFieldsValue({
                    name: data.user.name,
                    email: data.user.email,
                    phone: data.user.phone,
                    gender: data.user.gender || "male",
                    city: data.user.city,
                    profileVisibility: data.user.profileVisibility || "all",
                });
            }
        } catch (err) { console.error(err); }
    };

    const onFinish = async (values) => {
        try {
            setLoading(true);
            const { data } = await axios.put("/api/v1/auth/profile", values);
            if (data.success) {
                const updatedAuth = { ...auth, user: { ...auth.user, ...values } };
                setAuth(updatedAuth);
                localStorage.setItem("auth", JSON.stringify(updatedAuth));
                message.success("Profile updated!");
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to update profile");
        } finally { setLoading(false); }
    };

    const onPasswordChange = async (values) => {
        try {
            setPwLoading(true);
            const { data } = await axios.put("/api/v1/auth/profile", {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
            });
            if (data.success) {
                message.success("Password changed!");
                pwForm.resetFields();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to change password");
        } finally { setPwLoading(false); }
    };

    const handlePhotoUpload = async (info) => {
        const file = info.file?.originFileObj || info.file;
        if (!file) return;
        try {
            setPhotoLoading(true);
            const formData = new FormData();
            formData.append("photo", file);
            const { data } = await axios.post("/api/v1/auth/upload-photo", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (data.success) {
                message.success("Photo updated!");
                const updatedAuth = { ...auth, user: { ...auth.user, photo: data.user.photo } };
                setAuth(updatedAuth);
                localStorage.setItem("auth", JSON.stringify(updatedAuth));
                setUserData(data.user);
            }
        } catch (err) { message.error("Failed to upload photo"); }
        finally { setPhotoLoading(false); }
    };

    const handleNicUpload = async (info) => {
        const file = info.file?.originFileObj || info.file;
        if (!file) return;
        try {
            setNicLoading(true);
            const formData = new FormData();
            formData.append("nic", file);
            const { data } = await axios.post("/api/v1/auth/upload-nic", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (data.success) {
                message.success("NIC uploaded!");
                const updatedAuth = { ...auth, user: { ...auth.user, nicStatus: data.user.nicStatus } };
                setAuth(updatedAuth);
                localStorage.setItem("auth", JSON.stringify(updatedAuth));
                setUserData(data.user);
            }
        } catch (err) { message.error("Failed to upload NIC"); }
        finally { setNicLoading(false); }
    };

    const nicStatusConfig = {
        not_submitted: { color: "default", icon: <IdcardOutlined />, label: "Not Submitted", alert: "warning", msg: "Please upload your NIC to make bookings." },
        pending: { color: "processing", icon: <ClockCircleOutlined />, label: "Under Review", alert: "info", msg: "Your NIC is being reviewed by admin." },
        approved: { color: "success", icon: <CheckCircleOutlined />, label: "Verified ✓", alert: "success", msg: "Your NIC is verified. You can make bookings." },
        rejected: { color: "error", icon: <CloseCircleOutlined />, label: "Rejected", alert: "error", msg: userData?.nicRejectReason || "Your NIC was rejected. Please upload a clear image." },
    };
    const nicInfo = nicStatusConfig[userData?.nicStatus || "not_submitted"];
    const serverBase = axios.defaults.baseURL || "http://localhost:8081";

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>⚙️ Profile Settings</Title>

            <Row gutter={[24, 24]}>
                {/* Profile Form */}
                <Col xs={24} lg={14}>
                    <Card style={{ borderRadius: "12px" }} title="👤 Personal Info">
                        {/* Profile Photo */}
                        <div style={{ textAlign: "center", marginBottom: "24px" }}>
                            <Upload showUploadList={false} beforeUpload={() => false} onChange={handlePhotoUpload} accept="image/*">
                                <div style={{
                                    width: "100px", height: "100px", borderRadius: "50%",
                                    background: userData?.photo
                                        ? `url(${serverBase}${userData.photo}) center/cover`
                                        : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    cursor: "pointer", margin: "0 auto", border: "3px solid #e2e8f0", position: "relative",
                                }}>
                                    {!userData?.photo && <Text style={{ color: "#fff", fontSize: "32px", fontWeight: 700 }}>
                                        {auth?.user?.name?.charAt(0)?.toUpperCase()}
                                    </Text>}
                                    <div style={{
                                        position: "absolute", bottom: 0, right: 0, background: "#4f46e5", borderRadius: "50%",
                                        width: "28px", height: "28px", display: "flex", alignItems: "center", justifyContent: "center",
                                    }}>
                                        <CameraOutlined style={{ color: "#fff", fontSize: "14px" }} />
                                    </div>
                                </div>
                            </Upload>
                            <Text type="secondary" style={{ fontSize: "12px", display: "block", marginTop: "8px" }}>
                                {photoLoading ? "Uploading..." : "Click to change photo"}
                            </Text>
                        </div>

                        <Form form={form} layout="vertical" onFinish={onFinish} size="large">
                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="phone" label="Phone" rules={[{ required: true }]}>
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item name="gender" label="Gender">
                                        <Select>
                                            <Option value="male">Male</Option>
                                            <Option value="female">Female</Option>
                                            <Option value="other">Other</Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Form.Item name="city" label="City">
                                <Input />
                            </Form.Item>
                            <Button type="primary" htmlType="submit" loading={loading}>
                                Save Changes
                            </Button>
                        </Form>
                    </Card>

                    {/* Privacy Settings — only for females */}
                    {(userData?.gender === "female" || form.getFieldValue("gender") === "female") && (
                        <Card style={{ borderRadius: "12px", marginTop: "24px" }}
                            title={<><EyeInvisibleOutlined /> Privacy Settings</>}>
                            <Alert type="info" showIcon style={{ marginBottom: "16px", borderRadius: "8px" }}
                                message="Profile Visibility"
                                description="Control who can see your profile details. Admin can always view all profiles." />
                            <Form.Item label="Who can see my profile?" style={{ marginBottom: 0 }}>
                                <Select
                                    value={userData?.profileVisibility || "all"}
                                    onChange={async (val) => {
                                        try {
                                            const { data } = await axios.put("/api/v1/auth/profile", { profileVisibility: val });
                                            if (data.success) {
                                                const updatedAuth = { ...auth, user: { ...auth.user, profileVisibility: val } };
                                                setAuth(updatedAuth);
                                                localStorage.setItem("auth", JSON.stringify(updatedAuth));
                                                setUserData(prev => ({ ...prev, profileVisibility: val }));
                                                message.success("Privacy setting updated!");
                                            }
                                        } catch (err) { message.error("Failed to update"); }
                                    }}
                                    size="large"
                                    style={{ width: "100%" }}
                                >
                                    <Option value="all">👁️ Everyone — All teachers can see my profile</Option>
                                    <Option value="booked_only">🔒 Booked Teachers Only — Only teachers I have bookings with</Option>
                                </Select>
                            </Form.Item>
                        </Card>
                    )}

                    {/* Change Password */}
                    <Card style={{ borderRadius: "12px", marginTop: "24px" }} title={<><LockOutlined /> Change Password</>}>
                        <Form form={pwForm} layout="vertical" onFinish={onPasswordChange} size="large">
                            <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true }]}>
                                <Input.Password />
                            </Form.Item>
                            <Form.Item name="newPassword" label="New Password" rules={[{ required: true, min: 6, message: "Min 6 characters" }]}>
                                <Input.Password />
                            </Form.Item>
                            <Form.Item name="confirmPassword" label="Confirm Password"
                                dependencies={["newPassword"]}
                                rules={[{ required: true }, ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue("newPassword") === value) return Promise.resolve();
                                        return Promise.reject(new Error("Passwords do not match"));
                                    },
                                })]}>
                                <Input.Password />
                            </Form.Item>
                            <Button type="primary" htmlType="submit" loading={pwLoading} danger>
                                Change Password
                            </Button>
                        </Form>
                    </Card>
                </Col>

                {/* NIC Verification */}
                <Col xs={24} lg={10}>
                    <Card style={{ borderRadius: "12px" }} title={<><IdcardOutlined /> NIC Verification</>}>
                        <Alert type={nicInfo.alert}
                            message={<Tag color={nicInfo.color}>{nicInfo.icon} {nicInfo.label}</Tag>}
                            description={nicInfo.msg} showIcon style={{ marginBottom: "20px", borderRadius: "8px" }} />

                        {userData?.nicImage && (
                            <div style={{ marginBottom: "16px", textAlign: "center" }}>
                                <img src={`${serverBase}${userData.nicImage}`} alt="NIC"
                                    style={{ maxWidth: "100%", maxHeight: "200px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                                <br /><Text type="secondary" style={{ fontSize: "12px" }}>Your uploaded NIC</Text>
                            </div>
                        )}

                        {userData?.nicStatus !== "pending" && (
                            <Upload showUploadList={false} beforeUpload={() => false} onChange={handleNicUpload} accept="image/*">
                                <Button icon={<IdcardOutlined />} loading={nicLoading} block size="large"
                                    type={userData?.nicStatus === "approved" ? "default" : "primary"}
                                    style={userData?.nicStatus !== "approved" ? { background: "#f59e0b", borderColor: "#f59e0b" } : {}}>
                                    {userData?.nicStatus === "approved" ? "Re-upload NIC" : userData?.nicStatus === "rejected" ? "Upload New NIC" : "Upload NIC"}
                                </Button>
                            </Upload>
                        )}

                        {userData?.nicStatus === "pending" && (
                            <Text type="secondary" style={{ display: "block", textAlign: "center", marginTop: "8px" }}>
                                ⏳ Please wait while admin reviews your NIC
                            </Text>
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default StudentProfileSettings;
