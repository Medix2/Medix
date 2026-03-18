import React, { useState, useEffect, useContext } from "react";
import { Card, Table, Tag, Typography, Button, Modal, Form, Input, Select, message, Empty, Spin, Row, Col, Statistic } from "antd";
import { VideoCameraOutlined, PlayCircleOutlined, StopOutlined, CopyOutlined, LinkOutlined } from "@ant-design/icons";
import { AuthContext } from "../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { Title, Text } = Typography;
const { Option } = Select;

const TeacherLiveClasses = () => {
    const [auth] = useContext(AuthContext);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [createModal, setCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    // Teacher's subjects
    const [subjects, setSubjects] = useState([]);

    useEffect(() => {
        fetchClasses();
        fetchProfile();
    }, []);

    const fetchClasses = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get("/api/v1/live-class/my-classes");
            if (data.success) setClasses(data.classes);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchProfile = async () => {
        try {
            const { data } = await axios.get(`/api/v1/teachers/profile/${auth?.user?._id}`);
            if (data.success) setSubjects(data.teacher.subjects || []);
        } catch (err) { console.error(err); }
    };

    const handleCreate = async (values) => {
        try {
            setCreating(true);
            const { data } = await axios.post("/api/v1/live-class/create", values);
            if (data.success) {
                message.success("Live class created!");
                setCreateModal(false);
                form.resetFields();
                fetchClasses();
                // Auto-navigate to the class
                navigate(`/live-class/${data.liveClass.roomId}`);
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to create class");
        } finally { setCreating(false); }
    };

    const copyLink = (roomId) => {
        const link = `${window.location.origin}/live-class/${roomId}`;
        navigator.clipboard.writeText(link);
        message.success("Class link copied! Share it with students.");
    };

    const statusColor = { waiting: "orange", live: "red", ended: "default" };
    const liveCount = classes.filter(c => c.status === "live" || c.status === "waiting").length;

    const columns = [
        {
            title: "Class", key: "class", render: (_, r) => (
                <div>
                    <Text strong>{r.title || r.subject}</Text>
                    <br /><Tag color="purple" style={{ marginTop: "4px" }}>{r.subject}</Tag>
                </div>
            )
        },
        {
            title: "Status", key: "status",
            render: (_, r) => (
                <Tag color={statusColor[r.status]} style={{ fontWeight: 600 }}>
                    {r.status === "live" ? "● LIVE" : r.status === "waiting" ? "⏳ Waiting" : "Ended"}
                </Tag>
            )
        },
        {
            title: "Participants", key: "participants",
            render: (_, r) => <Text>{r.participants?.length || 0} / {r.maxParticipants}</Text>
        },
        {
            title: "Created", key: "date",
            render: (_, r) => new Date(r.createdAt).toLocaleString()
        },
        {
            title: "Actions", key: "actions", width: 280,
            render: (_, r) => (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {r.status !== "ended" && (
                        <>
                            <Button type="primary" size="small" icon={<PlayCircleOutlined />}
                                onClick={() => navigate(`/live-class/${r.roomId}`)}
                                style={{ background: "#10b981", borderColor: "#10b981" }}>
                                {r.status === "live" ? "Rejoin" : "Start"}
                            </Button>
                            <Button size="small" icon={<CopyOutlined />} onClick={() => copyLink(r.roomId)}>
                                Copy Link
                            </Button>
                        </>
                    )}
                    {r.status === "ended" && (
                        <Text type="secondary" style={{ fontSize: "12px" }}>
                            {r.endedAt ? new Date(r.endedAt).toLocaleString() : ""}
                        </Text>
                    )}
                </div>
            )
        },
    ];

    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                <Title level={3} style={{ margin: 0 }}>🎥 Live Classes</Title>
                <Button type="primary" icon={<VideoCameraOutlined />} size="large"
                    onClick={() => setCreateModal(true)}
                    style={{ background: "linear-gradient(135deg, #ef4444, #f97316)", border: "none", fontWeight: 600 }}>
                    Start New Class
                </Button>
            </div>

            <Row gutter={[12, 12]} style={{ marginBottom: "16px" }}>
                <Col xs={8}>
                    <Card size="small" style={{ borderRadius: "10px", borderLeft: "4px solid #4f46e5" }}>
                        <Statistic title={<span style={{ fontSize: "11px" }}>Total Classes</span>}
                            value={classes.length} valueStyle={{ fontSize: "20px", fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col xs={8}>
                    <Card size="small" style={{ borderRadius: "10px", borderLeft: "4px solid #ef4444" }}>
                        <Statistic title={<span style={{ fontSize: "11px" }}>Active</span>}
                            value={liveCount} valueStyle={{ fontSize: "20px", fontWeight: 700, color: "#ef4444" }} />
                    </Card>
                </Col>
                <Col xs={8}>
                    <Card size="small" style={{ borderRadius: "10px", borderLeft: "4px solid #10b981" }}>
                        <Statistic title={<span style={{ fontSize: "11px" }}>Completed</span>}
                            value={classes.filter(c => c.status === "ended").length}
                            valueStyle={{ fontSize: "20px", fontWeight: 700 }} />
                    </Card>
                </Col>
            </Row>

            <Card style={{ borderRadius: "12px" }}>
                <Table dataSource={classes} columns={columns} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="No live classes yet. Start your first one!" /> }}
                    scroll={{ x: 800 }} />
            </Card>

            {/* Create Modal */}
            <Modal title="🎥 Start a Live Class" open={createModal}
                onCancel={() => setCreateModal(false)} footer={null}>
                <Form form={form} layout="vertical" onFinish={handleCreate} size="large">
                    <Form.Item name="subject" label="Subject" rules={[{ required: true, message: "Select a subject" }]}>
                        <Select placeholder="Choose subject">
                            {subjects.map((s, i) => <Option key={i} value={s}>{s}</Option>)}
                        </Select>
                    </Form.Item>
                    <Form.Item name="title" label="Class Title (optional)">
                        <Input placeholder="e.g. Chapter 5 - Quadratic Equations" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={creating} block size="large"
                        style={{ background: "linear-gradient(135deg, #ef4444, #f97316)", border: "none", fontWeight: 600, height: "48px" }}>
                        <VideoCameraOutlined /> Create & Start Class
                    </Button>
                </Form>
            </Modal>
        </div>
    );
};

export default TeacherLiveClasses;
