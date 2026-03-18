import React, { useState, useEffect, useContext } from "react";
import { Card, Form, Input, Select, InputNumber, Button, Typography, Tag, message, Spin, Collapse, Checkbox, Row, Col, Divider, Empty, Upload, Alert } from "antd";
import { CameraOutlined, IdcardOutlined, CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, LockOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

const TeacherProfilePage = () => {
    const [auth, setAuth] = useContext(AuthContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [classes, setClasses] = useState([]);
    const [classSubjects, setClassSubjects] = useState({});
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [userData, setUserData] = useState(null);
    const [photoLoading, setPhotoLoading] = useState(false);
    const [nicLoading, setNicLoading] = useState(false);
    const [userSaving, setUserSaving] = useState(false);
    const [pwLoading, setPwLoading] = useState(false);
    const [form] = Form.useForm();
    const [userForm] = Form.useForm();
    const [pwForm] = Form.useForm();

    useEffect(() => {
        fetchProfile();
        fetchClasses();
        fetchUser();
    }, []);

    const fetchUser = async () => {
        try {
            const { data } = await axios.get("/api/v1/auth/profile");
            if (data.success) {
                setUserData(data.user);
                userForm.setFieldsValue({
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

    const onUserInfoSave = async (values) => {
        try {
            setUserSaving(true);
            const { data } = await axios.put("/api/v1/auth/profile", values);
            if (data.success) {
                const updatedAuth = { ...auth, user: { ...auth.user, ...values } };
                setAuth(updatedAuth);
                localStorage.setItem("auth", JSON.stringify(updatedAuth));
                message.success("Personal info updated!");
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to update");
        } finally { setUserSaving(false); }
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

    const fetchProfile = async () => {
        try {
            const { data } = await axios.get(`/api/v1/teachers/profile/${auth?.user?._id}`);
            if (data.success) {
                setProfile(data.teacher);
                setSelectedSubjects(data.teacher.subjects || []);
                form.setFieldsValue({
                    bio: data.teacher.bio,
                    qualifications: data.teacher.qualifications,
                    experience: data.teacher.experience,
                    serviceType: data.teacher.serviceType || "both",
                    hourlyRate: data.teacher.hourlyRate,
                    monthlyRate: data.teacher.monthlyRate,
                    teachingMode: data.teacher.teachingMode,
                    location: data.teacher.location,
                });
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchClasses = async () => {
        try {
            const { data } = await axios.get("/api/v1/classes");
            if (data.success) {
                setClasses(data.classes);
                // Fetch subjects for each class
                const subjectsMap = {};
                for (const cls of data.classes) {
                    try {
                        const subRes = await axios.get(`/api/v1/subjects?classId=${cls._id}`);
                        if (subRes.data.success) {
                            subjectsMap[cls._id] = subRes.data.subjects;
                        }
                    } catch (e) { /* skip */ }
                }
                setClassSubjects(subjectsMap);
            }
        } catch (err) { console.error(err); }
    };

    const toggleSubject = (subjectName) => {
        setSelectedSubjects(prev => {
            if (prev.includes(subjectName)) {
                return prev.filter(s => s !== subjectName);
            } else {
                return [...prev, subjectName];
            }
        });
    };

    const onFinish = async (values) => {
        try {
            setSaving(true);
            const payload = { ...values, subjects: selectedSubjects };
            const { data } = await axios.put("/api/v1/teachers/profile", payload);
            if (data.success) {
                message.success("Profile updated!");
                setProfile(data.profile);
            }
        } catch (err) {
            message.error("Failed to update profile");
        } finally { setSaving(false); }
    };

    if (loading) return <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>;

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>👤 My Teaching Profile</Title>

            <Row gutter={[24, 24]}>
                {/* Personal Info + Password — Left Column */}
                <Col xs={24} lg={14}>
                    <Card style={{ borderRadius: "12px" }} title="👤 Personal Info">
                        <Form form={userForm} layout="vertical" onFinish={onUserInfoSave} size="large">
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
                            <Button type="primary" htmlType="submit" loading={userSaving}>
                                Save Personal Info
                            </Button>
                        </Form>
                    </Card>

                    {/* Privacy Settings — only for females */}
                    {(userData?.gender === "female" || userForm.getFieldValue("gender") === "female") && (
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
                                    <Option value="all">👁️ Everyone — All users can see my profile</Option>
                                    <Option value="booked_only">🔒 Booked Students Only — Only students I have bookings with</Option>
                                </Select>
                            </Form.Item>
                        </Card>
                    )}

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

                    {/* Teaching Profile — below personal info */}
                    <Card style={{ borderRadius: "12px", marginTop: "24px" }} title="📚 Teaching Profile Details">
                        <Form form={form} layout="vertical" onFinish={onFinish} size="large">
                            <Form.Item name="bio" label="Bio / Introduction">
                                <TextArea rows={3} placeholder="Tell students about yourself, your teaching style..." />
                            </Form.Item>
                            <Form.Item name="qualifications" label="Qualifications">
                                <Select mode="tags" placeholder="e.g., MBBS, M.Phil, BS Biology" tokenSeparators={[","]} />
                            </Form.Item>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="experience" label="Years of Experience">
                                        <InputNumber min={0} max={50} style={{ width: "100%" }} />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="serviceType" label="Service Type">
                                        <Select>
                                            <Option value="hourly">⏰ Per Session Only</Option>
                                            <Option value="monthly">📅 Monthly Only</Option>
                                            <Option value="both">🔄 Both (Session & Monthly)</Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="hourlyRate" label="Hourly Rate (PKR)">
                                        <InputNumber min={0} max={100000} style={{ width: "100%" }} />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="monthlyRate" label="Monthly Rate (PKR)">
                                        <InputNumber min={0} max={500000} style={{ width: "100%" }} />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Form.Item name="teachingMode" label="Teaching Mode">
                                <Select>
                                    <Option value="online">🌐 Online Only</Option>
                                    <Option value="physical">📍 Physical Only</Option>
                                    <Option value="both">🔄 Both</Option>
                                </Select>
                            </Form.Item>
                            <Form.Item name="location" label="Location (for physical classes)">
                                <Input placeholder="Area, City" />
                            </Form.Item>
                            <Button type="primary" htmlType="submit" loading={saving} size="large">
                                Save Profile
                            </Button>
                        </Form>
                    </Card>
                </Col>

                {/* Class-based Subject Selection */}
                <Col xs={24} lg={10}>
                    <Card style={{ borderRadius: "12px" }} title="📚 Subjects I Teach"
                        extra={<Tag color="blue">{selectedSubjects.length} selected</Tag>}>

                        <Paragraph type="secondary" style={{ marginBottom: "16px" }}>
                            Select subjects from the classes below that you want to offer for teaching. These will be visible to students searching for teachers.
                        </Paragraph>

                        {classes.length === 0 ? (
                            <Empty description="No classes available. Admin needs to add classes first." />
                        ) : (
                            <Collapse accordion>
                                {classes.map((cls) => {
                                    const subs = classSubjects[cls._id] || [];
                                    const selectedInClass = subs.filter(s => selectedSubjects.includes(s.name)).length;

                                    return (
                                        <Panel
                                            key={cls._id}
                                            header={
                                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <span style={{ fontSize: "18px" }}>{cls.icon}</span>
                                                    <Text strong>{cls.name}</Text>
                                                    {selectedInClass > 0 && (
                                                        <Tag color="green" style={{ marginLeft: "auto" }}>{selectedInClass} selected</Tag>
                                                    )}
                                                </div>
                                            }
                                        >
                                            {subs.length === 0 ? (
                                                <Text type="secondary">No subjects in this class yet.</Text>
                                            ) : (
                                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                                    {subs.map((sub) => (
                                                        <div
                                                            key={sub._id}
                                                            onClick={() => toggleSubject(sub.name)}
                                                            style={{
                                                                display: "flex", alignItems: "center", gap: "12px",
                                                                padding: "10px 14px", borderRadius: "8px", cursor: "pointer",
                                                                border: `2px solid ${selectedSubjects.includes(sub.name) ? "#4f46e5" : "#e5e7eb"}`,
                                                                background: selectedSubjects.includes(sub.name) ? "#eef2ff" : "#fff",
                                                                transition: "all 0.2s ease",
                                                            }}
                                                        >
                                                            <Checkbox checked={selectedSubjects.includes(sub.name)} />
                                                            <span style={{ fontSize: "16px" }}>{sub.icon}</span>
                                                            <div style={{ flex: 1 }}>
                                                                <Text strong>{sub.name}</Text>
                                                                {sub.description && (
                                                                    <br />
                                                                )}
                                                                {sub.description && (
                                                                    <Text type="secondary" style={{ fontSize: "12px" }}>{sub.description}</Text>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </Panel>
                                    );
                                })}
                            </Collapse>
                        )}

                        {selectedSubjects.length > 0 && (
                            <>
                                <Divider style={{ margin: "16px 0" }} />
                                <Text strong style={{ display: "block", marginBottom: "8px" }}>Selected Subjects:</Text>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                    {selectedSubjects.map((s, i) => (
                                        <Tag key={i} closable color="blue" onClose={() => toggleSubject(s)}>{s}</Tag>
                                    ))}
                                </div>
                            </>
                        )}
                    </Card>

                    {/* NIC Verification */}
                    <Card style={{ borderRadius: "12px", marginTop: "24px" }} title={<><IdcardOutlined /> NIC Verification</>}>
                        {(() => {
                            const nicStatusConfig = {
                                not_submitted: { color: "default", icon: <IdcardOutlined />, label: "Not Submitted", alert: "warning", msg: "Upload your NIC to accept bookings." },
                                pending: { color: "processing", icon: <ClockCircleOutlined />, label: "Under Review", alert: "info", msg: "Your NIC is being reviewed by admin." },
                                approved: { color: "success", icon: <CheckCircleOutlined />, label: "Verified ✓", alert: "success", msg: "Your NIC is verified. You can accept bookings." },
                                rejected: { color: "error", icon: <CloseCircleOutlined />, label: "Rejected", alert: "error", msg: userData?.nicRejectReason || "NIC rejected. Please re-upload." },
                            };
                            const serverBase = axios.defaults.baseURL || "http://localhost:8081";
                            const nicInfo = nicStatusConfig[userData?.nicStatus || "not_submitted"];
                            return (
                                <>
                                    <Alert type={nicInfo.alert} message={<Tag color={nicInfo.color}>{nicInfo.icon} {nicInfo.label}</Tag>} description={nicInfo.msg} showIcon style={{ marginBottom: "16px", borderRadius: "8px" }} />
                                    {userData?.nicImage && (
                                        <div style={{ textAlign: "center", marginBottom: "12px" }}>
                                            <img src={`${serverBase}${userData.nicImage}`} alt="NIC" style={{ maxWidth: "100%", maxHeight: "160px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                                        </div>
                                    )}
                                    {userData?.nicStatus !== "pending" && (
                                        <Upload showUploadList={false} beforeUpload={() => false} onChange={handleNicUpload} accept="image/*">
                                            <Button icon={<IdcardOutlined />} loading={nicLoading} block type={userData?.nicStatus === "approved" ? "default" : "primary"}>
                                                {userData?.nicStatus === "approved" ? "Re-upload NIC" : userData?.nicStatus === "rejected" ? "Upload New NIC" : "Upload NIC"}
                                            </Button>
                                        </Upload>
                                    )}
                                </>
                            );
                        })()}
                    </Card>

                    {/* Photo Upload */}
                    <Card style={{ borderRadius: "12px", marginTop: "24px" }} title="📷 Profile Photo">
                        <div style={{ textAlign: "center" }}>
                            <Upload showUploadList={false} beforeUpload={() => false} onChange={handlePhotoUpload} accept="image/*">
                                <div style={{
                                    width: "100px", height: "100px", borderRadius: "50%",
                                    background: userData?.photo ? `url(${(axios.defaults.baseURL || "http://localhost:8081")}${userData.photo}) center/cover` : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    cursor: "pointer", margin: "0 auto", border: "3px solid #e2e8f0", position: "relative",
                                }}>
                                    {!userData?.photo && <span style={{ color: "#fff", fontSize: "32px", fontWeight: 700 }}>{auth?.user?.name?.charAt(0)?.toUpperCase()}</span>}
                                    <div style={{ position: "absolute", bottom: 0, right: 0, background: "#4f46e5", borderRadius: "50%", width: "28px", height: "28px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <CameraOutlined style={{ color: "#fff", fontSize: "14px" }} />
                                    </div>
                                </div>
                            </Upload>
                            <Text type="secondary" style={{ fontSize: "12px", display: "block", marginTop: "8px" }}>
                                {photoLoading ? "Uploading..." : "Click to change photo"}
                            </Text>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default TeacherProfilePage;
