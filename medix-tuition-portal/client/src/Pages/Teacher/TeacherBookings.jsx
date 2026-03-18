import React, { useState, useEffect } from "react";
import { Card, Table, Tag, Typography, Button, message, Popconfirm, Empty, Drawer, Descriptions, Divider, Row, Col, Statistic, Select, Input } from "antd";
import { CheckOutlined, CloseOutlined, EyeOutlined, SearchOutlined, PhoneOutlined, EnvironmentOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;
const { Option } = Select;

const TeacherBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [search, setSearch] = useState("");

    // Detail drawer
    const [detailDrawer, setDetailDrawer] = useState(false);
    const [bookingDetail, setBookingDetail] = useState(null);
    const [studentStats, setStudentStats] = useState({});
    const [bookingReview, setBookingReview] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => { fetchBookings(); }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get("/api/v1/bookings/teacher");
            if (data.success) setBookings(data.bookings);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchDetail = async (id) => {
        try {
            setDetailLoading(true);
            const { data } = await axios.get(`/api/v1/bookings/teacher/${id}`);
            if (data.success) {
                setBookingDetail(data.booking);
                setStudentStats(data.studentStats || {});
                setBookingReview(data.review);
            }
        } catch (err) { console.error(err); }
        finally { setDetailLoading(false); }
    };

    const updateStatus = async (id, status) => {
        try {
            const { data } = await axios.put(`/api/v1/bookings/${id}/status`, { status });
            if (data.success) {
                message.success(`Booking ${data.booking?.status || status}`);
                fetchBookings();
                if (bookingDetail?._id === id) fetchDetail(id);
            }
        } catch (err) { message.error("Failed to update status"); }
    };

    const completeBooking = async (id) => {
        try {
            const { data } = await axios.put(`/api/v1/bookings/${id}/complete`);
            if (data.success) {
                message.success("Booking marked as completed!");
                fetchBookings();
                if (bookingDetail?._id === id) fetchDetail(id);
            }
        } catch (err) { message.error("Failed to complete booking"); }
    };

    const statusColor = { pending: "orange", confirmed: "blue", active: "cyan", completed: "green", cancelled: "red" };

    // Filtered bookings
    let filteredBookings = bookings;
    if (statusFilter) filteredBookings = filteredBookings.filter(b => b.status === statusFilter);
    if (typeFilter) filteredBookings = filteredBookings.filter(b => (b.bookingType || "session") === typeFilter);
    if (search) {
        const s = search.toLowerCase();
        filteredBookings = filteredBookings.filter(b =>
            b.student?.name?.toLowerCase().includes(s) || b.subject?.toLowerCase().includes(s)
        );
    }

    const pendingCount = bookings.filter(b => b.status === "pending").length;
    const activeCount = bookings.filter(b => b.status === "active").length;
    const confirmedCount = bookings.filter(b => b.status === "confirmed").length;
    const completedCount = bookings.filter(b => b.status === "completed").length;
    const monthlyCount = bookings.filter(b => b.bookingType === "monthly").length;

    const columns = [
        {
            title: "Type", key: "type", width: 90,
            render: (_, r) => (
                <Tag color={(r.bookingType || "session") === "monthly" ? "green" : "purple"}>
                    {(r.bookingType || "session") === "monthly" ? "📆 Monthly" : "📅 Session"}
                </Tag>
            )
        },
        {
            title: "Student", key: "student", render: (_, r) => (
                <div>
                    <Text strong>{r.student?.name}</Text>
                    <br /><Text type="secondary" style={{ fontSize: "11px" }}>{r.student?.email}</Text>
                </div>
            )
        },
        { title: "Subject", dataIndex: "subject", key: "subject" },
        {
            title: "Schedule", key: "schedule",
            render: (_, r) => (r.bookingType || "session") === "monthly" ? (
                <div>
                    <Text style={{ fontSize: "12px" }}>
                        {r.monthlyDetails?.startDate ? new Date(r.monthlyDetails.startDate).toLocaleDateString() : ""} → {r.monthlyDetails?.endDate ? new Date(r.monthlyDetails.endDate).toLocaleDateString() : ""}
                    </Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: "11px" }}>{r.monthlyDetails?.sessionsPerWeek}x/week</Text>
                </div>
            ) : (
                <div>
                    <Text style={{ fontSize: "12px" }}>{new Date(r.date).toLocaleDateString()}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: "11px" }}>{r.timeSlot?.start} - {r.timeSlot?.end}</Text>
                </div>
            )
        },
        { title: "Mode", dataIndex: "mode", key: "mode", render: (m) => <Tag color={m === "online" ? "cyan" : "orange"}>{m}</Tag> },
        { title: "Status", dataIndex: "status", key: "status", render: (s) => <Tag color={statusColor[s]}>{s.toUpperCase()}</Tag> },
        {
            title: "Actions", key: "actions", width: 260, render: (_, r) => (
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <Button size="small" icon={<EyeOutlined />} onClick={() => { setDetailDrawer(true); fetchDetail(r._id); }}>Details</Button>
                    {r.status === "pending" && (
                        <>
                            <Popconfirm title="Confirm this booking?" onConfirm={() => updateStatus(r._id, "confirmed")}>
                                <Button type="primary" size="small" icon={<CheckOutlined />}>Accept</Button>
                            </Popconfirm>
                            <Popconfirm title="Reject this booking?" onConfirm={() => updateStatus(r._id, "cancelled")}>
                                <Button danger size="small" icon={<CloseOutlined />}>Reject</Button>
                            </Popconfirm>
                        </>
                    )}
                    {(r.status === "confirmed" || r.status === "active") && (
                        <Popconfirm title="Mark as completed?" onConfirm={() => completeBooking(r._id)}>
                            <Button type="primary" size="small" style={{ background: "#059669" }}>Complete</Button>
                        </Popconfirm>
                    )}
                </div>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📅 My Bookings</Title>

            {/* Stats */}
            <Row gutter={[12, 12]} style={{ marginBottom: "16px" }}>
                {[
                    { label: "Total", val: bookings.length, color: "#4f46e5" },
                    { label: "Pending", val: pendingCount, color: "#f59e0b" },
                    { label: "Confirmed", val: confirmedCount, color: "#3b82f6" },
                    { label: "Active", val: activeCount, color: "#06b6d4" },
                    { label: "Completed", val: completedCount, color: "#10b981" },
                    { label: "Monthly", val: monthlyCount, color: "#8b5cf6" },
                ].map((s, i) => (
                    <Col xs={8} md={4} key={i}>
                        <Card size="small" style={{ borderRadius: "10px", borderLeft: `4px solid ${s.color}` }}>
                            <Statistic title={<span style={{ fontSize: "11px" }}>{s.label}</span>} value={s.val} valueStyle={{ fontSize: "20px", fontWeight: 700 }} />
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Filters */}
            <Card style={{ borderRadius: "12px", marginBottom: "16px" }}>
                <Row gutter={[12, 12]} align="middle">
                    <Col xs={24} sm={8}>
                        <Input placeholder="Search by student or subject..." prefix={<SearchOutlined />}
                            value={search} onChange={(e) => setSearch(e.target.value)} />
                    </Col>
                    <Col xs={12} sm={5}>
                        <Select placeholder="Status" allowClear style={{ width: "100%" }}
                            value={statusFilter || undefined} onChange={(v) => setStatusFilter(v || "")}>
                            <Option value="pending">Pending</Option>
                            <Option value="confirmed">Confirmed</Option>
                            <Option value="active">Active</Option>
                            <Option value="completed">Completed</Option>
                            <Option value="cancelled">Cancelled</Option>
                        </Select>
                    </Col>
                    <Col xs={12} sm={5}>
                        <Select placeholder="Type" allowClear style={{ width: "100%" }}
                            value={typeFilter || undefined} onChange={(v) => setTypeFilter(v || "")}>
                            <Option value="session">📅 Session</Option>
                            <Option value="monthly">📆 Monthly</Option>
                        </Select>
                    </Col>
                </Row>
            </Card>

            <Card style={{ borderRadius: "12px" }}>
                <Table dataSource={filteredBookings} columns={columns} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 10, showTotal: (total) => `${total} bookings` }}
                    locale={{ emptyText: <Empty description="No bookings yet" /> }}
                    scroll={{ x: 1100 }} />
            </Card>

            {/* Detail Drawer */}
            <Drawer title="Booking Details" width={640} open={detailDrawer} onClose={() => setDetailDrawer(false)}>
                {detailLoading ? <div style={{ textAlign: "center", padding: "40px" }}>Loading...</div> : bookingDetail && (
                    <>
                        {/* Booking Type Badge */}
                        <div style={{ marginBottom: "16px" }}>
                            <Tag color={(bookingDetail.bookingType || "session") === "monthly" ? "green" : "purple"} style={{ fontSize: "14px", padding: "4px 12px" }}>
                                {(bookingDetail.bookingType || "session") === "monthly" ? "📆 Monthly Tuition" : "📅 Single Session"}
                            </Tag>
                        </div>

                        {/* Booking Info */}
                        <Descriptions bordered size="small" column={2} title="📅 Booking Info">
                            <Descriptions.Item label="Subject" span={2}><Text strong style={{ fontSize: "16px" }}>{bookingDetail.subject}</Text></Descriptions.Item>

                            {(bookingDetail.bookingType || "session") === "monthly" ? (
                                <>
                                    <Descriptions.Item label="Start Date">{bookingDetail.monthlyDetails?.startDate ? new Date(bookingDetail.monthlyDetails.startDate).toLocaleDateString() : "N/A"}</Descriptions.Item>
                                    <Descriptions.Item label="End Date">{bookingDetail.monthlyDetails?.endDate ? new Date(bookingDetail.monthlyDetails.endDate).toLocaleDateString() : "N/A"}</Descriptions.Item>
                                    <Descriptions.Item label="Duration">{bookingDetail.monthlyDetails?.durationMonths} month(s)</Descriptions.Item>
                                    <Descriptions.Item label="Sessions/Week">{bookingDetail.monthlyDetails?.sessionsPerWeek}</Descriptions.Item>
                                    <Descriptions.Item label="Preferred Days" span={2}>
                                        {bookingDetail.monthlyDetails?.preferredDays?.map((d, i) => <Tag key={i}>{d}</Tag>) || "Not specified"}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Preferred Time">{bookingDetail.monthlyDetails?.preferredTime || "Not specified"}</Descriptions.Item>
                                    <Descriptions.Item label="Monthly Rate">Rs. {bookingDetail.monthlyDetails?.agreedMonthlyRate || 0}</Descriptions.Item>
                                </>
                            ) : (
                                <>
                                    <Descriptions.Item label="Date">{new Date(bookingDetail.date).toLocaleDateString()}</Descriptions.Item>
                                    <Descriptions.Item label="Time">{bookingDetail.timeSlot?.start} - {bookingDetail.timeSlot?.end}</Descriptions.Item>
                                </>
                            )}

                            <Descriptions.Item label="Mode"><Tag color={bookingDetail.mode === "online" ? "cyan" : "orange"}>{bookingDetail.mode}</Tag></Descriptions.Item>
                            <Descriptions.Item label="Status"><Tag color={statusColor[bookingDetail.status]}>{bookingDetail.status.toUpperCase()}</Tag></Descriptions.Item>
                            <Descriptions.Item label="Notes" span={2}>{bookingDetail.notes || "No notes"}</Descriptions.Item>
                            <Descriptions.Item label="Requested">{new Date(bookingDetail.createdAt).toLocaleString()}</Descriptions.Item>
                        </Descriptions>

                        {/* Student Profile */}
                        <Divider>👤 Student Profile</Divider>
                        <Card size="small" style={{ borderRadius: "12px", background: "#f8fafc" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
                                <div style={{
                                    width: "56px", height: "56px", borderRadius: "50%",
                                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    color: "#fff", fontSize: "22px", fontWeight: 700,
                                }}>
                                    {bookingDetail.student?.name?.charAt(0)?.toUpperCase()}
                                </div>
                                <div>
                                    <Text strong style={{ fontSize: "16px" }}>{bookingDetail.student?.name}</Text>
                                    <br />
                                    <Text type="secondary">{bookingDetail.student?.email}</Text>
                                </div>
                            </div>
                            <Row gutter={[16, 8]}>
                                <Col span={12}>
                                    <Text type="secondary"><PhoneOutlined /> Phone</Text><br />
                                    <Text strong>{bookingDetail.student?.phone || "N/A"}</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary"><EnvironmentOutlined /> City</Text><br />
                                    <Text strong>{bookingDetail.student?.city || "N/A"}</Text>
                                </Col>
                            </Row>
                            <Divider style={{ margin: "12px 0" }} />
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Statistic title="Total bookings with you" value={studentStats.totalBookings || 0} valueStyle={{ fontSize: "18px" }} />
                                </Col>
                                <Col span={12}>
                                    <Statistic title="Completed with you" value={studentStats.completedBookings || 0} valueStyle={{ fontSize: "18px", color: "#10b981" }} />
                                </Col>
                            </Row>
                        </Card>

                        {/* Review */}
                        {bookingReview && (
                            <>
                                <Divider>⭐ Student's Review</Divider>
                                <Card size="small" style={{ borderRadius: "8px", background: "#fffbeb" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Text strong>Review</Text>
                                        <span>{"⭐".repeat(bookingReview.rating)}</span>
                                    </div>
                                    <Text style={{ color: "#374151" }}>{bookingReview.comment || "No comment"}</Text>
                                </Card>
                            </>
                        )}

                        {/* Actions */}
                        {(bookingDetail.status === "pending" || bookingDetail.status === "confirmed" || bookingDetail.status === "active") && (
                            <>
                                <Divider>Actions</Divider>
                                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                    {bookingDetail.status === "pending" && (
                                        <>
                                            <Popconfirm title="Confirm?" onConfirm={() => updateStatus(bookingDetail._id, "confirmed")}>
                                                <Button type="primary" icon={<CheckOutlined />}>Accept Booking</Button>
                                            </Popconfirm>
                                            <Popconfirm title="Reject?" onConfirm={() => updateStatus(bookingDetail._id, "cancelled")}>
                                                <Button danger icon={<CloseOutlined />}>Reject Booking</Button>
                                            </Popconfirm>
                                        </>
                                    )}
                                    {(bookingDetail.status === "confirmed" || bookingDetail.status === "active") && (
                                        <Popconfirm title="Mark as completed?" onConfirm={() => completeBooking(bookingDetail._id)}>
                                            <Button type="primary" style={{ background: "#059669" }}>Mark Completed</Button>
                                        </Popconfirm>
                                    )}
                                </div>
                            </>
                        )}
                    </>
                )}
            </Drawer>
        </div>
    );
};

export default TeacherBookings;
