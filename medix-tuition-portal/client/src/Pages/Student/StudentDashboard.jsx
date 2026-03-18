import React, { useState, useEffect, useContext } from "react";
import { Card, Row, Col, Statistic, Typography, List, Tag, Spin, Empty } from "antd";
import { CalendarOutlined, ClockCircleOutlined, CheckCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";

const { Title, Text } = Typography;

const StudentDashboard = () => {
    const [auth] = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await axios.get("/api/v1/bookings/student");
            if (data.success) setBookings(data.bookings);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const statusColor = {
        pending: "orange",
        confirmed: "blue",
        completed: "green",
        cancelled: "red",
    };

    const upcomingBookings = bookings.filter(b => b.status === "confirmed" || b.status === "pending");
    const completedCount = bookings.filter(b => b.status === "completed").length;

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📊 Dashboard</Title>

            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable style={{ borderRadius: "12px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Total Bookings</span>} value={bookings.length}
                            valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<CalendarOutlined />} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable style={{ borderRadius: "12px", background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Pending</span>}
                            value={bookings.filter(b => b.status === "pending").length}
                            valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<ClockCircleOutlined />} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable style={{ borderRadius: "12px", background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Confirmed</span>}
                            value={bookings.filter(b => b.status === "confirmed").length}
                            valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<CheckCircleOutlined />} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card hoverable onClick={() => navigate("/student/find-teachers")}
                        style={{ borderRadius: "12px", background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)", cursor: "pointer" }}>
                        <Statistic title={<span style={{ color: "rgba(255,255,255,0.8)" }}>Completed</span>}
                            value={completedCount}
                            valueStyle={{ color: "#fff", fontWeight: 700 }}
                            prefix={<CheckCircleOutlined />} />
                    </Card>
                </Col>
            </Row>

            <Card style={{ marginTop: "24px", borderRadius: "12px" }} title="📅 Upcoming Sessions">
                {loading ? <Spin /> : upcomingBookings.length === 0 ? (
                    <Empty description="No upcoming sessions. Find a teacher to get started!" />
                ) : (
                    <List
                        dataSource={upcomingBookings.slice(0, 5)}
                        renderItem={(item) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<Text strong>{item.subject} with {item.teacher?.name}</Text>}
                                    description={`${new Date(item.date).toLocaleDateString()} • ${item.timeSlot?.start} - ${item.timeSlot?.end} • ${item.mode}`}
                                />
                                <Tag color={statusColor[item.status]}>{item.status.toUpperCase()}</Tag>
                            </List.Item>
                        )}
                    />
                )}
            </Card>
        </div>
    );
};

export default StudentDashboard;
