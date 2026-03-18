import React, { useState, useEffect } from "react";
import { Card, Typography, Rate, Tag, Button, Row, Col, Divider, Modal, Form, Input, DatePicker, Select, TimePicker, InputNumber, Checkbox, message, Spin, List, Empty, Segmented } from "antd";
import { EnvironmentOutlined, BookOutlined, ClockCircleOutlined, StarOutlined, CalendarOutlined, ScheduleOutlined } from "@ant-design/icons";
import { useParams } from "react-router-dom";
import axios from "axios";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const TeacherProfile = () => {
    const { id } = useParams();
    const [teacher, setTeacher] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    // Session booking
    const [sessionModal, setSessionModal] = useState(false);
    const [sessionLoading, setSessionLoading] = useState(false);
    const [sessionForm] = Form.useForm();

    // Monthly booking
    const [monthlyModal, setMonthlyModal] = useState(false);
    const [monthlyLoading, setMonthlyLoading] = useState(false);
    const [monthlyForm] = Form.useForm();

    useEffect(() => { fetchTeacher(); }, [id]);

    const fetchTeacher = async () => {
        try {
            const { data } = await axios.get(`/api/v1/teachers/profile/${id}`);
            if (data.success) {
                setTeacher(data.teacher);
                setReviews(data.reviews);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    // Session booking handler
    const handleSessionBooking = async (values) => {
        try {
            setSessionLoading(true);
            const { data } = await axios.post("/api/v1/bookings", {
                teacher: id,
                bookingType: "session",
                subject: values.subject,
                date: values.date.toISOString(),
                timeSlot: {
                    start: values.startTime.format("HH:mm"),
                    end: values.endTime.format("HH:mm"),
                },
                mode: values.mode,
                notes: values.notes || "",
            });
            if (data.success) {
                message.success("Session booking request sent!");
                setSessionModal(false);
                sessionForm.resetFields();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Booking failed");
        } finally { setSessionLoading(false); }
    };

    // Monthly booking handler
    const handleMonthlyBooking = async (values) => {
        try {
            setMonthlyLoading(true);
            const { data } = await axios.post("/api/v1/bookings", {
                teacher: id,
                bookingType: "monthly",
                subject: values.subject,
                startDate: values.startDate.toISOString(),
                sessionsPerWeek: values.sessionsPerWeek,
                preferredDays: values.preferredDays,
                preferredTime: values.preferredTime || "",
                durationMonths: values.durationMonths,
                agreedMonthlyRate: teacher?.monthlyRate || 0,
                mode: values.mode,
                notes: values.notes || "",
            });
            if (data.success) {
                message.success("Monthly tuition request sent!");
                setMonthlyModal(false);
                monthlyForm.resetFields();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Booking failed");
        } finally { setMonthlyLoading(false); }
    };

    if (loading) return <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>;
    if (!teacher) return <Empty description="Teacher not found" />;

    const t = teacher;
    const offersSession = !t.serviceType || t.serviceType === "hourly" || t.serviceType === "both";
    const offersMonthly = t.serviceType === "monthly" || t.serviceType === "both";

    return (
        <div>
            {/* Profile Header */}
            <Card style={{ borderRadius: "16px", marginBottom: "24px" }}>
                <Row gutter={[24, 24]} align="middle">
                    <Col xs={24} md={4}>
                        <div style={{
                            width: "100px", height: "100px", borderRadius: "50%",
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: "#fff", fontSize: "36px", fontWeight: 700, margin: "0 auto",
                        }}>
                            {t.userId?.name?.charAt(0)?.toUpperCase()}
                        </div>
                    </Col>
                    <Col xs={24} md={12}>
                        <Title level={3} style={{ marginBottom: "4px" }}>{t.userId?.name}</Title>
                        <Text type="secondary"><EnvironmentOutlined /> {t.userId?.city || "N/A"}</Text>
                        <div style={{ margin: "8px 0" }}>
                            <Rate disabled value={t.rating} allowHalf />
                            <Text type="secondary" style={{ marginLeft: "8px" }}>({t.totalReviews} reviews)</Text>
                        </div>
                        <Paragraph>{t.bio || "No bio yet."}</Paragraph>
                        <div>
                            {t.subjects?.map((s, i) => <Tag key={i} color="blue">{s}</Tag>)}
                        </div>
                        <div style={{ marginTop: "8px" }}>
                            <Tag color="purple">{t.serviceType === "hourly" ? "Per Session" : t.serviceType === "monthly" ? "Monthly" : "Session & Monthly"}</Tag>
                        </div>
                    </Col>
                    <Col xs={24} md={8} style={{ textAlign: "center" }}>
                        {/* Pricing */}
                        <div style={{ marginBottom: "20px" }}>
                            {offersSession && (
                                <div style={{ marginBottom: "8px" }}>
                                    <Text style={{ fontSize: "26px", fontWeight: 700, color: "#4f46e5" }}>Rs. {t.hourlyRate}</Text>
                                    <Text type="secondary"> / session</Text>
                                </div>
                            )}
                            {offersMonthly && (
                                <div>
                                    <Text style={{ fontSize: "22px", fontWeight: 700, color: "#10b981" }}>Rs. {t.monthlyRate || 0}</Text>
                                    <Text type="secondary"> / month</Text>
                                </div>
                            )}
                        </div>

                        {/* Booking Buttons */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            {offersSession && (
                                <Button type="primary" size="large" icon={<CalendarOutlined />}
                                    onClick={() => setSessionModal(true)} block
                                    style={{ background: "#4f46e5", borderColor: "#4f46e5" }}>
                                    📅 Book a Session
                                </Button>
                            )}
                            {offersMonthly && (
                                <Button type="primary" size="large" icon={<ScheduleOutlined />}
                                    onClick={() => setMonthlyModal(true)} block
                                    style={{ background: "#10b981", borderColor: "#10b981" }}>
                                    📆 Hire Monthly
                                </Button>
                            )}
                        </div>
                    </Col>
                </Row>
            </Card>

            <Row gutter={[24, 24]}>
                <Col xs={24} md={12}>
                    <Card title="📋 Details" style={{ borderRadius: "12px" }}>
                        <p><strong>Experience:</strong> {t.experience} years</p>
                        <p><strong>Teaching Mode:</strong> <Tag color="purple">{t.teachingMode}</Tag></p>
                        <p><strong>Location:</strong> {t.location || t.userId?.city || "N/A"}</p>
                        <p><strong>Qualifications:</strong></p>
                        <div>{t.qualifications?.map((q, i) => <Tag key={i} style={{ marginBottom: "4px" }}>{q}</Tag>)}</div>
                    </Card>
                </Col>
                <Col xs={24} md={12}>
                    <Card title="📅 Availability" style={{ borderRadius: "12px" }}>
                        {t.availability?.length > 0 ? (
                            <List dataSource={t.availability} renderItem={(slot) => (
                                <List.Item>
                                    <Text strong>{slot.day}</Text>
                                    <Text>{slot.startTime} - {slot.endTime}</Text>
                                </List.Item>
                            )} />
                        ) : <Empty description="No availability set" />}
                    </Card>
                </Col>
            </Row>

            {/* Reviews */}
            <Card title="⭐ Reviews" style={{ borderRadius: "12px", marginTop: "24px" }}>
                {reviews.length === 0 ? <Empty description="No reviews yet" /> : (
                    <List dataSource={reviews} renderItem={(r) => (
                        <List.Item>
                            <List.Item.Meta
                                title={<><Text strong>{r.student?.name}</Text> <Rate disabled value={r.rating} style={{ fontSize: "12px", marginLeft: "8px" }} /></>}
                                description={r.comment || "No comment"}
                            />
                            <Text type="secondary">{new Date(r.createdAt).toLocaleDateString()}</Text>
                        </List.Item>
                    )} />
                )}
            </Card>

            {/* ── Session Booking Modal ── */}
            <Modal title="📅 Book a Session" open={sessionModal} onCancel={() => setSessionModal(false)} footer={null} width={520}>
                <Card size="small" style={{ marginBottom: "16px", borderRadius: "8px", background: "#f0f4ff" }}>
                    <Text type="secondary">One-time session at <Text strong>Rs. {t.hourlyRate}/hour</Text></Text>
                </Card>
                <Form form={sessionForm} layout="vertical" onFinish={handleSessionBooking}>
                    <Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
                        <Select placeholder="Select subject">
                            {t.subjects?.map((s, i) => <Option key={i} value={s}>{s}</Option>)}
                        </Select>
                    </Form.Item>
                    <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                        <DatePicker style={{ width: "100%" }} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="startTime" label="Start Time" rules={[{ required: true }]}>
                                <TimePicker format="HH:mm" style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="endTime" label="End Time" rules={[{ required: true }]}>
                                <TimePicker format="HH:mm" style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="mode" label="Mode" rules={[{ required: true }]}>
                        <Select placeholder="Teaching mode">
                            <Option value="online">🌐 Online</Option>
                            <Option value="physical">📍 Physical</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="notes" label="Notes (optional)">
                        <TextArea rows={2} placeholder="Any specific topics you want to cover?" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={sessionLoading} block size="large">
                        Send Session Request
                    </Button>
                </Form>
            </Modal>

            {/* ── Monthly Booking Modal ── */}
            <Modal title="📆 Hire for Monthly Tuition" open={monthlyModal} onCancel={() => setMonthlyModal(false)} footer={null} width={560}>
                <Card size="small" style={{ marginBottom: "16px", borderRadius: "8px", background: "#ecfdf5" }}>
                    <Text type="secondary">Monthly tuition at <Text strong style={{ color: "#10b981" }}>Rs. {t.monthlyRate || 0}/month</Text></Text>
                </Card>
                <Form form={monthlyForm} layout="vertical" onFinish={handleMonthlyBooking}
                    initialValues={{ durationMonths: 1, sessionsPerWeek: 3 }}>
                    <Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
                        <Select placeholder="Select subject">
                            {t.subjects?.map((s, i) => <Option key={i} value={s}>{s}</Option>)}
                        </Select>
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="startDate" label="Start Date" rules={[{ required: true }]}>
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="durationMonths" label="Duration (Months)" rules={[{ required: true }]}>
                                <Select>
                                    {[1, 2, 3, 4, 5, 6].map(m => <Option key={m} value={m}>{m} {m === 1 ? "Month" : "Months"}</Option>)}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="sessionsPerWeek" label="Sessions per Week" rules={[{ required: true }]}>
                        <Select>
                            {[1, 2, 3, 4, 5, 6, 7].map(n => <Option key={n} value={n}>{n} sessions/week</Option>)}
                        </Select>
                    </Form.Item>
                    <Form.Item name="preferredDays" label="Preferred Days">
                        <Checkbox.Group>
                            <Row>
                                {daysOfWeek.map((d) => (
                                    <Col span={8} key={d}><Checkbox value={d}>{d.slice(0, 3)}</Checkbox></Col>
                                ))}
                            </Row>
                        </Checkbox.Group>
                    </Form.Item>
                    <Form.Item name="preferredTime" label="Preferred Time">
                        <Input placeholder="e.g., 4:00 PM - 5:00 PM, Evening..." />
                    </Form.Item>
                    <Form.Item name="mode" label="Mode" rules={[{ required: true }]}>
                        <Select placeholder="Teaching mode">
                            <Option value="online">🌐 Online</Option>
                            <Option value="physical">📍 Physical</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="notes" label="Notes (optional)">
                        <TextArea rows={2} placeholder="Any expectations, syllabus requirements, etc." />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={monthlyLoading} block size="large"
                        style={{ background: "#10b981", borderColor: "#10b981" }}>
                        Send Monthly Tuition Request
                    </Button>
                </Form>
            </Modal>
        </div>
    );
};

export default TeacherProfile;
