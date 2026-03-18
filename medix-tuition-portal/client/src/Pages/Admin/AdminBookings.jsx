import React, { useState, useEffect } from "react";
import { Card, Table, Tag, Typography, Input, Select, DatePicker, Row, Col, Statistic, Drawer, Descriptions, Button, Divider, Empty, message, Popconfirm, Badge } from "antd";
import { SearchOutlined, CalendarOutlined, ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, EyeOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [modeFilter, setModeFilter] = useState("");
    const [dateRange, setDateRange] = useState([]);

    // Detail drawer
    const [detailDrawer, setDetailDrawer] = useState(false);
    const [bookingDetail, setBookingDetail] = useState(null);
    const [teacherProfile, setTeacherProfile] = useState(null);
    const [bookingReview, setBookingReview] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => { fetchBookings(); }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (statusFilter) params.set("status", statusFilter);
            if (modeFilter) params.set("mode", modeFilter);
            if (dateRange.length === 2) {
                params.set("dateFrom", dateRange[0].toISOString());
                params.set("dateTo", dateRange[1].toISOString());
            }

            const { data } = await axios.get(`/api/v1/admin/bookings?${params.toString()}`);
            if (data.success) {
                setBookings(data.bookings);
                setStats(data.stats || {});
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchDetail = async (id) => {
        try {
            setDetailLoading(true);
            const { data } = await axios.get(`/api/v1/admin/bookings/${id}`);
            if (data.success) {
                setBookingDetail(data.booking);
                setTeacherProfile(data.teacherProfile);
                setBookingReview(data.review);
            }
        } catch (err) { console.error(err); }
        finally { setDetailLoading(false); }
    };

    const updateStatus = async (id, status) => {
        try {
            const { data } = await axios.put(`/api/v1/admin/bookings/${id}/status`, { status });
            if (data.success) {
                message.success(`Booking marked as ${status}`);
                fetchBookings();
                if (bookingDetail?._id === id) fetchDetail(id);
            }
        } catch (err) { message.error("Status update failed"); }
    };

    const statusColor = { pending: "orange", confirmed: "blue", active: "cyan", completed: "green", cancelled: "red" };

    const statCards = [
        { title: "Total", value: stats.totalBookings, icon: <CalendarOutlined />, color: "#4f46e5" },
        { title: "Pending", value: stats.pendingCount, icon: <ClockCircleOutlined />, color: "#f59e0b" },
        { title: "Confirmed", value: stats.confirmedCount, icon: <CheckCircleOutlined />, color: "#3b82f6" },
        { title: "Completed", value: stats.completedCount, icon: <CheckCircleOutlined />, color: "#10b981" },
        { title: "Cancelled", value: stats.cancelledCount, icon: <CloseCircleOutlined />, color: "#ef4444" },
    ];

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
        {
            title: "Teacher", key: "teacher", render: (_, r) => (
                <div>
                    <Text strong>{r.teacher?.name}</Text>
                    <br /><Text type="secondary" style={{ fontSize: "11px" }}>{r.teacher?.email}</Text>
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
                    <Text type="secondary" style={{ fontSize: "11px" }}>{r.monthlyDetails?.sessionsPerWeek}x/week • {r.monthlyDetails?.durationMonths}mo</Text>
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
            title: "Actions", key: "actions", width: 140, render: (_, r) => (
                <div style={{ display: "flex", gap: "6px" }}>
                    <Button size="small" icon={<EyeOutlined />} onClick={() => { setDetailDrawer(true); fetchDetail(r._id); }}>Details</Button>
                </div>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📅 All Bookings</Title>

            {/* Stats Bar */}
            <Row gutter={[12, 12]} style={{ marginBottom: "16px" }}>
                {statCards.map((c, i) => (
                    <Col key={i} xs={12} sm={8} md={4}>
                        <Card size="small" style={{ borderRadius: "10px", borderLeft: `4px solid ${c.color}` }}>
                            <Statistic title={<span style={{ fontSize: "11px" }}>{c.title}</span>}
                                value={c.value || 0} valueStyle={{ fontSize: "20px", fontWeight: 700 }}
                                prefix={c.icon} />
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Filters */}
            <Card style={{ borderRadius: "12px", marginBottom: "16px" }}>
                <Row gutter={[12, 12]} align="middle">
                    <Col xs={24} sm={6}>
                        <Input placeholder="Search student/teacher/subject" prefix={<SearchOutlined />}
                            value={search} onChange={(e) => setSearch(e.target.value)} onPressEnter={() => fetchBookings()} />
                    </Col>
                    <Col xs={12} sm={4}>
                        <Select placeholder="Status" allowClear style={{ width: "100%" }}
                            value={statusFilter || undefined} onChange={(v) => setStatusFilter(v || "")}>
                            <Option value="pending">Pending</Option>
                            <Option value="confirmed">Confirmed</Option>
                            <Option value="completed">Completed</Option>
                            <Option value="cancelled">Cancelled</Option>
                        </Select>
                    </Col>
                    <Col xs={12} sm={4}>
                        <Select placeholder="Mode" allowClear style={{ width: "100%" }}
                            value={modeFilter || undefined} onChange={(v) => setModeFilter(v || "")}>
                            <Option value="online">Online</Option>
                            <Option value="physical">Physical</Option>
                        </Select>
                    </Col>
                    <Col xs={24} sm={6}>
                        <RangePicker onChange={(dates) => setDateRange(dates || [])} style={{ width: "100%" }} />
                    </Col>
                    <Col xs={24} sm={3}>
                        <Button type="primary" icon={<SearchOutlined />} onClick={() => fetchBookings()} block>Filter</Button>
                    </Col>
                </Row>
            </Card>

            <Card style={{ borderRadius: "12px" }}>
                <Table dataSource={bookings} columns={columns} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 15, showTotal: (total) => `Total ${total} bookings` }}
                    locale={{ emptyText: <Empty description="No bookings found" /> }}
                    scroll={{ x: 1100 }} />
            </Card>

            {/* Detail Drawer */}
            <Drawer title="Booking Details" width={640} open={detailDrawer} onClose={() => setDetailDrawer(false)}>
                {detailLoading ? <div style={{ textAlign: "center", padding: "40px" }}>Loading...</div> : bookingDetail && (
                    <>
                        <Descriptions bordered size="small" column={2} title="Booking Info">
                            <Descriptions.Item label="Subject" span={2}><Text strong style={{ fontSize: "16px" }}>{bookingDetail.subject}</Text></Descriptions.Item>
                            <Descriptions.Item label="Date">{new Date(bookingDetail.date).toLocaleDateString()}</Descriptions.Item>
                            <Descriptions.Item label="Time">{bookingDetail.timeSlot?.start} - {bookingDetail.timeSlot?.end}</Descriptions.Item>
                            <Descriptions.Item label="Mode"><Tag color={bookingDetail.mode === "online" ? "cyan" : "orange"}>{bookingDetail.mode}</Tag></Descriptions.Item>
                            <Descriptions.Item label="Status"><Tag color={statusColor[bookingDetail.status]}>{bookingDetail.status.toUpperCase()}</Tag></Descriptions.Item>
                            <Descriptions.Item label="Notes" span={2}>{bookingDetail.notes || "No notes"}</Descriptions.Item>
                            <Descriptions.Item label="Created">{new Date(bookingDetail.createdAt).toLocaleString()}</Descriptions.Item>
                            <Descriptions.Item label="Updated">{new Date(bookingDetail.updatedAt).toLocaleString()}</Descriptions.Item>
                        </Descriptions>

                        <Divider>Student</Divider>
                        <Descriptions size="small" column={2}>
                            <Descriptions.Item label="Name"><Text strong>{bookingDetail.student?.name}</Text></Descriptions.Item>
                            <Descriptions.Item label="Email">{bookingDetail.student?.email}</Descriptions.Item>
                            <Descriptions.Item label="Phone">{bookingDetail.student?.phone}</Descriptions.Item>
                            <Descriptions.Item label="City">{bookingDetail.student?.city || "N/A"}</Descriptions.Item>
                        </Descriptions>

                        <Divider>Teacher</Divider>
                        <Descriptions size="small" column={2}>
                            <Descriptions.Item label="Name"><Text strong>{bookingDetail.teacher?.name}</Text></Descriptions.Item>
                            <Descriptions.Item label="Email">{bookingDetail.teacher?.email}</Descriptions.Item>
                            <Descriptions.Item label="Phone">{bookingDetail.teacher?.phone}</Descriptions.Item>
                            <Descriptions.Item label="City">{bookingDetail.teacher?.city || "N/A"}</Descriptions.Item>
                            {teacherProfile && (
                                <>
                                    <Descriptions.Item label="Rate">Rs. {teacherProfile.hourlyRate}/hr</Descriptions.Item>
                                    <Descriptions.Item label="Rating">⭐ {teacherProfile.rating} ({teacherProfile.totalReviews})</Descriptions.Item>
                                </>
                            )}
                        </Descriptions>

                        {bookingReview && (
                            <>
                                <Divider>Review</Divider>
                                <Card size="small" style={{ borderRadius: "8px", background: "#f9fafb" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Text strong>{bookingReview.student?.name}</Text>
                                        <span>{"⭐".repeat(bookingReview.rating)}</span>
                                    </div>
                                    <Text type="secondary">{bookingReview.comment || "No comment"}</Text>
                                </Card>
                            </>
                        )}

                        <Divider>Admin Actions</Divider>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            {bookingDetail.status !== "confirmed" && (
                                <Popconfirm title="Confirm this booking?" onConfirm={() => updateStatus(bookingDetail._id, "confirmed")}>
                                    <Button type="primary">Mark Confirmed</Button>
                                </Popconfirm>
                            )}
                            {bookingDetail.status !== "completed" && (
                                <Popconfirm title="Complete this booking?" onConfirm={() => updateStatus(bookingDetail._id, "completed")}>
                                    <Button style={{ background: "#10b981", color: "#fff" }}>Mark Completed</Button>
                                </Popconfirm>
                            )}
                            {bookingDetail.status !== "cancelled" && (
                                <Popconfirm title="Cancel this booking?" onConfirm={() => updateStatus(bookingDetail._id, "cancelled")}>
                                    <Button danger>Mark Cancelled</Button>
                                </Popconfirm>
                            )}
                            {bookingDetail.status !== "pending" && (
                                <Popconfirm title="Reset to pending?" onConfirm={() => updateStatus(bookingDetail._id, "pending")}>
                                    <Button>Reset to Pending</Button>
                                </Popconfirm>
                            )}
                        </div>
                    </>
                )}
            </Drawer>
        </div>
    );
};

export default AdminBookings;
