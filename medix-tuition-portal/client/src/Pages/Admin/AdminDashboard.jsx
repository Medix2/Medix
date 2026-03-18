import React, { useState, useEffect } from "react";
import { Card, Row, Col, Statistic, Typography, List, Tag, Spin, Divider, Badge } from "antd";
import {
    TeamOutlined, UserSwitchOutlined, CalendarOutlined, ClockCircleOutlined,
    CheckCircleOutlined, ExclamationCircleOutlined, BookOutlined, StarOutlined,
    AppstoreOutlined, CloseCircleOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { Title, Text } = Typography;

const AdminDashboard = () => {
    const [stats, setStats] = useState({});
    const [recentBookings, setRecentBookings] = useState([]);
    const [recentStudents, setRecentStudents] = useState([]);
    const [recentTeachers, setRecentTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => { fetchStats(); }, []);

    const fetchStats = async () => {
        try {
            const { data } = await axios.get("/api/v1/admin/dashboard");
            if (data.success) {
                setStats(data.stats);
                setRecentBookings(data.recentBookings || []);
                setRecentStudents(data.recentStudents || []);
                setRecentTeachers(data.recentTeachers || []);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading) return <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>;

    const statCards = [
        { title: "Students", value: stats.totalStudents, icon: <TeamOutlined />, gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", onClick: () => navigate("/admin/students") },
        { title: "Teachers", value: stats.totalTeachers, icon: <UserSwitchOutlined />, gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)", onClick: () => navigate("/admin/teachers") },
        { title: "Pending Approvals", value: stats.pendingApprovals, icon: <ExclamationCircleOutlined />, gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)", onClick: () => navigate("/admin/teachers") },
        { title: "Classes", value: stats.totalClasses, icon: <AppstoreOutlined />, gradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)", onClick: () => navigate("/admin/classes") },
        { title: "Subjects", value: stats.totalSubjects, icon: <BookOutlined />, gradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)", onClick: () => navigate("/admin/subjects") },
        { title: "Reviews", value: stats.totalReviews, icon: <StarOutlined />, gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
    ];

    const bookingCards = [
        { title: "Total Bookings", value: stats.totalBookings, icon: <CalendarOutlined />, gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
        { title: "Pending", value: stats.pendingBookings, icon: <ClockCircleOutlined />, gradient: "linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)" },
        { title: "Confirmed", value: stats.confirmedBookings, icon: <CheckCircleOutlined />, gradient: "linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)" },
        { title: "Completed", value: stats.completedBookings, icon: <CheckCircleOutlined />, gradient: "linear-gradient(135deg, #00b894 0%, #55efc4 100%)" },
        { title: "Cancelled", value: stats.cancelledBookings, icon: <CloseCircleOutlined />, gradient: "linear-gradient(135deg, #fd79a8 0%, #e17055 100%)" },
    ];

    const statusColor = { pending: "orange", confirmed: "blue", completed: "green", cancelled: "red" };

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📊 Admin Dashboard</Title>

            {/* User & Content Stats */}
            <Row gutter={[16, 16]}>
                {statCards.map((c, i) => (
                    <Col key={i} xs={12} sm={8} md={4}>
                        <Card hoverable onClick={c.onClick} style={{ borderRadius: "12px", background: c.gradient, cursor: c.onClick ? "pointer" : "default" }}>
                            <Statistic
                                title={<span style={{ color: "rgba(255,255,255,0.85)", fontSize: "12px" }}>{c.title}</span>}
                                value={c.value || 0}
                                valueStyle={{ color: "#fff", fontWeight: 700, fontSize: "24px" }}
                                prefix={c.icon}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Booking Stats */}
            <Divider orientation="left">📅 Booking Overview</Divider>
            <Row gutter={[16, 16]}>
                {bookingCards.map((c, i) => (
                    <Col key={i} xs={12} sm={8} md={4}>
                        <Card hoverable onClick={() => navigate("/admin/bookings")} style={{ borderRadius: "12px", background: c.gradient, cursor: "pointer" }}>
                            <Statistic
                                title={<span style={{ color: "rgba(255,255,255,0.85)", fontSize: "12px" }}>{c.title}</span>}
                                value={c.value || 0}
                                valueStyle={{ color: "#fff", fontWeight: 700, fontSize: "22px" }}
                                prefix={c.icon}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Recent Activity */}
            <Row gutter={[24, 24]} style={{ marginTop: "24px" }}>
                <Col xs={24} lg={8}>
                    <Card title="🆕 Recent Students" style={{ borderRadius: "12px" }} size="small">
                        <List size="small" dataSource={recentStudents} renderItem={(s) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<Text strong style={{ fontSize: "13px" }}>{s.name}</Text>}
                                    description={<Text type="secondary" style={{ fontSize: "11px" }}>{s.email} • {s.city || "N/A"}</Text>}
                                />
                            </List.Item>
                        )} />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="🆕 Recent Teachers" style={{ borderRadius: "12px" }} size="small">
                        <List size="small" dataSource={recentTeachers} renderItem={(t) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<Text strong style={{ fontSize: "13px" }}>{t.name}</Text>}
                                    description={<>
                                        <Text type="secondary" style={{ fontSize: "11px" }}>{t.email}</Text>
                                        {" "}
                                        <Badge status={t.isApproved ? "success" : "warning"} text={t.isApproved ? "Approved" : "Pending"} />
                                    </>}
                                />
                            </List.Item>
                        )} />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="🆕 Recent Bookings" style={{ borderRadius: "12px" }} size="small">
                        <List size="small" dataSource={recentBookings} renderItem={(b) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<Text strong style={{ fontSize: "13px" }}>{b.subject}</Text>}
                                    description={<Text type="secondary" style={{ fontSize: "11px" }}>{b.student?.name} → {b.teacher?.name}</Text>}
                                />
                                <Tag color={statusColor[b.status]} style={{ fontSize: "10px" }}>{b.status}</Tag>
                            </List.Item>
                        )} />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default AdminDashboard;
