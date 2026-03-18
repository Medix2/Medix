import React, { useState, useEffect } from "react";
import { Card, Table, Typography, Button, Input, message, Popconfirm, Empty, Modal, Form, Drawer, Descriptions, List, Tag, Row, Col, Divider, Avatar } from "antd";
import { DeleteOutlined, EyeOutlined, EditOutlined, SearchOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;

const ManageStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Detail drawer
    const [detailDrawer, setDetailDrawer] = useState(false);
    const [studentDetail, setStudentDetail] = useState(null);
    const [detailBookings, setDetailBookings] = useState([]);
    const [detailReviews, setDetailReviews] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);

    // Edit modal
    const [editModal, setEditModal] = useState(false);
    const [editForm] = Form.useForm();
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchStudents(); }, []);

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({ search }).toString();
            const { data } = await axios.get(`/api/v1/admin/students?${queryParams}`);
            if (data.success) setStudents(data.students);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchDetail = async (id) => {
        try {
            setDetailLoading(true);
            const { data } = await axios.get(`/api/v1/admin/students/${id}`);
            if (data.success) {
                setStudentDetail(data.student);
                setDetailBookings(data.bookings || []);
                setDetailReviews(data.reviews || []);
            }
        } catch (err) { console.error(err); }
        finally { setDetailLoading(false); }
    };

    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`/api/v1/admin/users/${id}`);
            if (data.success) {
                message.success("Student deleted");
                setDetailDrawer(false);
                fetchStudents();
            }
        } catch (err) { message.error("Delete failed"); }
    };

    const handleEdit = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.put(`/api/v1/admin/students/${studentDetail._id}`, values);
            if (data.success) {
                message.success("Student updated!");
                setEditModal(false);
                fetchStudents();
                fetchDetail(studentDetail._id);
            }
        } catch (err) { message.error("Update failed"); }
        finally { setSaving(false); }
    };

    const openDetail = (id) => {
        setDetailDrawer(true);
        fetchDetail(id);
    };

    const openEdit = () => {
        editForm.setFieldsValue({
            name: studentDetail.name,
            email: studentDetail.email,
            phone: studentDetail.phone,
            city: studentDetail.city,
        });
        setEditModal(true);
    };

    const statusColor = { pending: "orange", confirmed: "blue", completed: "green", cancelled: "red" };

    const columns = [
        { title: "Name", dataIndex: "name", key: "name", render: (name) => <Text strong>{name}</Text> },
        { title: "Email", dataIndex: "email", key: "email", ellipsis: true },
        { title: "Phone", dataIndex: "phone", key: "phone" },
        { title: "City", dataIndex: "city", key: "city", render: (c) => c || "—" },
        { title: "Bookings", key: "bookings", width: 90, render: (_, r) => r.bookingCount || 0 },
        { title: "Completed", key: "completed", width: 90, render: (_, r) => r.completedCount || 0 },
        { title: "Joined", dataIndex: "createdAt", key: "createdAt", render: (d) => new Date(d).toLocaleDateString() },
        {
            title: "Actions", key: "actions", width: 180, render: (_, r) => (
                <div style={{ display: "flex", gap: "8px" }}>
                    <Button size="small" icon={<EyeOutlined />} onClick={() => openDetail(r._id)}>View</Button>
                    <Popconfirm title="Delete this student and all data?" onConfirm={() => handleDelete(r._id)}>
                        <Button danger size="small" icon={<DeleteOutlined />}>Delete</Button>
                    </Popconfirm>
                </div>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>👨‍🎓 Manage Students</Title>

            {/* Search */}
            <Card style={{ borderRadius: "12px", marginBottom: "16px" }}>
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={16}>
                        <Input placeholder="Search by name, email, or phone..." prefix={<SearchOutlined />}
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            onPressEnter={() => fetchStudents()} />
                    </Col>
                    <Col xs={24} sm={4}>
                        <Button type="primary" icon={<SearchOutlined />} onClick={() => fetchStudents()} block>Search</Button>
                    </Col>
                </Row>
            </Card>

            <Card style={{ borderRadius: "12px" }}>
                <Table dataSource={students} columns={columns} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 10, showTotal: (total) => `Total ${total} students` }}
                    locale={{ emptyText: <Empty description="No students found" /> }}
                    scroll={{ x: 900 }} />
            </Card>

            {/* Detail Drawer */}
            <Drawer title="Student Details" width={640} open={detailDrawer}
                onClose={() => setDetailDrawer(false)}
                extra={<Button icon={<EditOutlined />} onClick={openEdit}>Edit</Button>}>
                {detailLoading ? <div style={{ textAlign: "center", padding: "40px" }}>Loading...</div> : studentDetail && (
                    <>
                        <div style={{ textAlign: "center", marginBottom: "20px" }}>
                            <Avatar size={80}
                                src={studentDetail.photo ? `http://localhost:8081${studentDetail.photo}` : undefined}
                                style={{ backgroundColor: "#4f46e5", fontSize: "32px" }}>
                                {!studentDetail.photo && studentDetail.name?.charAt(0)?.toUpperCase()}
                            </Avatar>
                            <div style={{ marginTop: "8px" }}>
                                <Text strong style={{ fontSize: "18px" }}>{studentDetail.name}</Text>
                            </div>
                        </div>
                        <Descriptions bordered size="small" column={2}>
                            <Descriptions.Item label="Email">{studentDetail.email}</Descriptions.Item>
                            <Descriptions.Item label="Phone">{studentDetail.phone}</Descriptions.Item>
                            <Descriptions.Item label="Gender"><Tag>{studentDetail.gender || "N/A"}</Tag></Descriptions.Item>
                            <Descriptions.Item label="City">{studentDetail.city || "N/A"}</Descriptions.Item>
                            <Descriptions.Item label="NIC Status">
                                <Tag color={studentDetail.nicStatus === "approved" ? "green" : studentDetail.nicStatus === "pending" ? "orange" : studentDetail.nicStatus === "rejected" ? "red" : "default"}>
                                    {studentDetail.nicStatus || "not_submitted"}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Profile Visibility">
                                <Tag color={studentDetail.profileVisibility === "booked_only" ? "purple" : "blue"}>
                                    {studentDetail.profileVisibility === "booked_only" ? "🔒 Booked Only" : "👁️ Everyone"}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Joined" span={2}>{new Date(studentDetail.createdAt).toLocaleString()}</Descriptions.Item>
                        </Descriptions>

                        <Divider>Bookings ({detailBookings.length})</Divider>
                        {detailBookings.length === 0 ? <Empty description="No bookings" /> : (
                            <List size="small" dataSource={detailBookings} renderItem={(b) => (
                                <List.Item>
                                    <List.Item.Meta
                                        title={<Text>{b.subject} — {b.teacher?.name}</Text>}
                                        description={`${new Date(b.date).toLocaleDateString()} • ${b.timeSlot?.start}-${b.timeSlot?.end} • ${b.mode}`}
                                    />
                                    <Tag color={statusColor[b.status]}>{b.status}</Tag>
                                </List.Item>
                            )} />
                        )}

                        <Divider>Reviews ({detailReviews.length})</Divider>
                        {detailReviews.length === 0 ? <Empty description="No reviews" /> : (
                            <List size="small" dataSource={detailReviews} renderItem={(r) => (
                                <List.Item>
                                    <List.Item.Meta
                                        title={<Text>⭐{r.rating} — to {r.teacher?.name}</Text>}
                                        description={r.comment || "No comment"}
                                    />
                                </List.Item>
                            )} />
                        )}
                    </>
                )}
            </Drawer>

            {/* Edit Modal */}
            <Modal title="✏️ Edit Student" open={editModal} onCancel={() => setEditModal(false)} footer={null}>
                <Form form={editForm} layout="vertical" onFinish={handleEdit}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}><Input /></Form.Item>
                    <Form.Item name="phone" label="Phone" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="city" label="City"><Input /></Form.Item>
                    <Button type="primary" htmlType="submit" loading={saving} block>Save Changes</Button>
                </Form>
            </Modal>
        </div>
    );
};

export default ManageStudents;
