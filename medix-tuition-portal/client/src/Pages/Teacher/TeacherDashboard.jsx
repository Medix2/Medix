import React, { useState, useEffect } from "react";
import { Card, Row, Col, Statistic, Typography, List, Tag, Spin, Empty, Button } from "antd";
import { CalendarOutlined, ClockCircleOutlined, CheckCircleOutlined, StarOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { Title, Text } = Typography;

const TeacherDashboard = () => {
    const [stats, setStats] = useState({});
    const [upcomingBookings, setUpcomingBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => { fetchDashboard(); }, []);

    const fetchDashboard = async () => {
        try {
            const { data } = await axios.get("/api/v1/teachers/dashboard");
            if (data.success) {
                setStats(data.stats);
                setUpcomingBookings(data.upcomingBookings);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading) return <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>;

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📊 Teacher Dashboard</Title>

            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: "12px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Total Bookings</span>}
                            value={stats.totalBookings || 0} valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<CalendarOutlined />} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: "12px", background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Pending</span>}
                            value={stats.pendingBookings || 0} valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<ClockCircleOutlined />} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: "12px", background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Completed</span>}
                            value={stats.completedBookings || 0} valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<CheckCircleOutlined />} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card style={{ borderRadius: "12px", background: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Rating</span>}
                            value={stats.rating || 0} valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<StarOutlined />} suffix={`(${stats.totalReviews || 0})`} />
                    </Card>
                </Col>
            </Row>

            <Card style={{ marginTop: "24px", borderRadius: "12px" }} title="📅 Upcoming Sessions"
                extra={<Button type="link" onClick={() => navigate("/teacher/bookings")}>View All</Button>}>
                {upcomingBookings.length === 0 ? (
                    <Empty description="No upcoming sessions" />
                ) : (
                    <List
                        dataSource={upcomingBookings}
                        renderItem={(item) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<Text strong>{item.subject} with {item.student?.name}</Text>}
                                    description={`${new Date(item.date).toLocaleDateString()} • ${item.timeSlot?.start} - ${item.timeSlot?.end}`}
                                />
                                <Tag color="blue">CONFIRMED</Tag>
                            </List.Item>
                        )}
                    />
                )}
            </Card>
        </div>
    );
};

export default TeacherDashboard;
