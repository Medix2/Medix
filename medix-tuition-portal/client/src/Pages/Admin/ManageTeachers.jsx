import React, { useState, useEffect } from "react";
import { Card, Table, Tag, Typography, Button, Input, Select, message, Popconfirm, Empty, Badge, Modal, Form, Drawer, Descriptions, List, Rate, Row, Col, Statistic, Divider, Avatar } from "antd";
import { CheckOutlined, CloseOutlined, DeleteOutlined, EyeOutlined, EditOutlined, SearchOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const ManageTeachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    // Detail drawer
    const [detailDrawer, setDetailDrawer] = useState(false);
    const [teacherDetail, setTeacherDetail] = useState(null);
    const [detailBookings, setDetailBookings] = useState([]);
    const [detailReviews, setDetailReviews] = useState([]);
    const [detailProfile, setDetailProfile] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // Edit modals
    const [editModal, setEditModal] = useState(false);
    const [editProfileModal, setEditProfileModal] = useState(false);
    const [editForm] = Form.useForm();
    const [profileForm] = Form.useForm();
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchTeachers(); }, []);

    const fetchTeachers = async (params = {}) => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({ search, status: statusFilter, ...params }).toString();
            const { data } = await axios.get(`/api/v1/admin/teachers?${queryParams}`);
            if (data.success) setTeachers(data.teachers);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchDetail = async (id) => {
        try {
            setDetailLoading(true);
            const { data } = await axios.get(`/api/v1/admin/teachers/${id}`);
            if (data.success) {
                setTeacherDetail(data.teacher);
                setDetailProfile(data.profile);
                setDetailBookings(data.bookings || []);
                setDetailReviews(data.reviews || []);
            }
        } catch (err) { console.error(err); }
        finally { setDetailLoading(false); }
    };

    const handleApprove = async (id, isApproved) => {
        try {
            const { data } = await axios.put(`/api/v1/admin/teachers/${id}/approve`, { isApproved });
            if (data.success) {
                message.success(isApproved ? "Teacher approved!" : "Teacher rejected");
                fetchTeachers();
                if (teacherDetail?._id === id) fetchDetail(id);
            }
        } catch (err) { message.error("Action failed"); }
    };

    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`/api/v1/admin/users/${id}`);
            if (data.success) {
                message.success("Teacher deleted");
                setDetailDrawer(false);
                fetchTeachers();
            }
        } catch (err) { message.error("Delete failed"); }
    };

    const handleEditUser = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.put(`/api/v1/admin/teachers/${teacherDetail._id}`, values);
            if (data.success) {
                message.success("Teacher info updated!");
                setEditModal(false);
                fetchTeachers();
                fetchDetail(teacherDetail._id);
            }
        } catch (err) { message.error("Update failed"); }
        finally { setSaving(false); }
    };

    const handleEditProfile = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.put(`/api/v1/admin/teachers/${teacherDetail._id}/profile`, values);
            if (data.success) {
                message.success("Teacher profile updated!");
                setEditProfileModal(false);
                fetchDetail(teacherDetail._id);
            }
        } catch (err) { message.error("Update failed"); }
        finally { setSaving(false); }
    };

    const openDetail = (id) => {
        setDetailDrawer(true);
        fetchDetail(id);
    };

    const openEditUser = () => {
        editForm.setFieldsValue({
            name: teacherDetail.name,
            email: teacherDetail.email,
            phone: teacherDetail.phone,
            city: teacherDetail.city,
        });
        setEditModal(true);
    };

    const openEditProfile = () => {
        profileForm.setFieldsValue({
            bio: detailProfile?.bio,
            subjects: detailProfile?.subjects,
            qualifications: detailProfile?.qualifications,
            experience: detailProfile?.experience,
            hourlyRate: detailProfile?.hourlyRate,
            teachingMode: detailProfile?.teachingMode,
            location: detailProfile?.location,
        });
        setEditProfileModal(true);
    };

    const statusColor = { pending: "orange", confirmed: "blue", completed: "green", cancelled: "red" };

    const columns = [
        { title: "Name", dataIndex: "name", key: "name", render: (name) => <Text strong>{name}</Text> },
        { title: "Email", dataIndex: "email", key: "email", ellipsis: true },
        { title: "Phone", dataIndex: "phone", key: "phone" },
        { title: "City", dataIndex: "city", key: "city" },
        {
            title: "Status", key: "status", width: 110,
            render: (_, r) => r.isApproved ? <Badge status="success" text="Approved" /> : <Badge status="warning" text="Pending" />
        },
        { title: "Subjects", key: "subjects", ellipsis: true, render: (_, r) => r.profile?.subjects?.slice(0, 2).map((s, i) => <Tag key={i} color="blue">{s}</Tag>) || "—" },
        { title: "Rate", key: "rate", width: 100, render: (_, r) => `Rs.${r.profile?.hourlyRate || 0}/hr` },
        { title: "⭐", key: "rating", width: 60, render: (_, r) => r.profile?.rating || 0 },
        { title: "Bookings", key: "bookings", width: 80, render: (_, r) => r.bookingCount || 0 },
        {
            title: "Actions", key: "actions", width: 220, render: (_, r) => (
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <Button size="small" icon={<EyeOutlined />} onClick={() => openDetail(r._id)}>View</Button>
                    {!r.isApproved ? (
                        <Button type="primary" size="small" icon={<CheckOutlined />} onClick={() => handleApprove(r._id, true)}>Approve</Button>
                    ) : (
                        <Button size="small" onClick={() => handleApprove(r._id, false)}>Revoke</Button>
                    )}
                    <Popconfirm title="Delete teacher and all data?" onConfirm={() => handleDelete(r._id)}>
                        <Button danger size="small" icon={<DeleteOutlined />} />
                    </Popconfirm>
                </div>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>👨‍🏫 Manage Teachers</Title>

            {/* Filters */}
            <Card style={{ borderRadius: "12px", marginBottom: "16px" }}>
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={10}>
                        <Input placeholder="Search by name, email, or phone..." prefix={<SearchOutlined />}
                            value={search} onChange={(e) => setSearch(e.target.value)}
                            onPressEnter={() => fetchTeachers()} />
                    </Col>
                    <Col xs={12} sm={6}>
                        <Select placeholder="Status" allowClear style={{ width: "100%" }}
                            value={statusFilter || undefined} onChange={(v) => setStatusFilter(v || "")}>
                            <Option value="approved">Approved</Option>
                            <Option value="pending">Pending</Option>
                        </Select>
                    </Col>
                    <Col xs={12} sm={4}>
                        <Button type="primary" icon={<SearchOutlined />} onClick={() => fetchTeachers()} block>Search</Button>
                    </Col>
                </Row>
            </Card>

            <Card style={{ borderRadius: "12px" }}>
                <Table dataSource={teachers} columns={columns} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 10, showTotal: (total) => `Total ${total} teachers` }}
                    locale={{ emptyText: <Empty description="No teachers found" /> }}
                    scroll={{ x: 1200 }} />
            </Card>

            {/* Detail Drawer */}
            <Drawer title="Teacher Details" width={700} open={detailDrawer}
                onClose={() => setDetailDrawer(false)}
                extra={
                    <div style={{ display: "flex", gap: "8px" }}>
                        <Button icon={<EditOutlined />} onClick={openEditUser}>Edit Info</Button>
                        <Button icon={<EditOutlined />} onClick={openEditProfile}>Edit Profile</Button>
                    </div>
                }>
                {detailLoading ? <div style={{ textAlign: "center", padding: "40px" }}><span>Loading...</span></div> : teacherDetail && (
                    <>
                        <div style={{ textAlign: "center", marginBottom: "20px" }}>
                            <Avatar size={80}
                                src={teacherDetail.photo ? `http://localhost:8081${teacherDetail.photo}` : undefined}
                                style={{ backgroundColor: "#059669", fontSize: "32px" }}>
                                {!teacherDetail.photo && teacherDetail.name?.charAt(0)?.toUpperCase()}
                            </Avatar>
                            <div style={{ marginTop: "8px" }}>
                                <Text strong style={{ fontSize: "18px" }}>{teacherDetail.name}</Text>
                            </div>
                        </div>
                        <Descriptions bordered size="small" column={2}>
                            <Descriptions.Item label="Email">{teacherDetail.email}</Descriptions.Item>
                            <Descriptions.Item label="Phone">{teacherDetail.phone}</Descriptions.Item>
                            <Descriptions.Item label="Gender"><Tag>{teacherDetail.gender || "N/A"}</Tag></Descriptions.Item>
                            <Descriptions.Item label="City">{teacherDetail.city || "N/A"}</Descriptions.Item>
                            <Descriptions.Item label="Status">
                                {teacherDetail.isApproved ? <Badge status="success" text="Approved" /> : <Badge status="warning" text="Pending" />}
                            </Descriptions.Item>
                            <Descriptions.Item label="NIC Status">
                                <Tag color={teacherDetail.nicStatus === "approved" ? "green" : teacherDetail.nicStatus === "pending" ? "orange" : teacherDetail.nicStatus === "rejected" ? "red" : "default"}>
                                    {teacherDetail.nicStatus || "not_submitted"}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Profile Visibility">
                                <Tag color={teacherDetail.profileVisibility === "booked_only" ? "purple" : "blue"}>
                                    {teacherDetail.profileVisibility === "booked_only" ? "🔒 Booked Only" : "👁️ Everyone"}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Joined">{new Date(teacherDetail.createdAt).toLocaleString()}</Descriptions.Item>
                        </Descriptions>

                        {detailProfile && (
                            <>
                                <Divider>Teaching Profile</Divider>
                                <Descriptions bordered size="small" column={2}>
                                    <Descriptions.Item label="Bio" span={2}>{detailProfile.bio || "—"}</Descriptions.Item>
                                    <Descriptions.Item label="Subjects" span={2}>{detailProfile.subjects?.map((s, i) => <Tag key={i} color="blue">{s}</Tag>) || "—"}</Descriptions.Item>
                                    <Descriptions.Item label="Qualifications" span={2}>{detailProfile.qualifications?.map((q, i) => <Tag key={i}>{q}</Tag>) || "—"}</Descriptions.Item>
                                    <Descriptions.Item label="Experience">{detailProfile.experience} years</Descriptions.Item>
                                    <Descriptions.Item label="Rate">Rs. {detailProfile.hourlyRate}/hr</Descriptions.Item>
                                    <Descriptions.Item label="Mode"><Tag color="purple">{detailProfile.teachingMode}</Tag></Descriptions.Item>
                                    <Descriptions.Item label="Location">{detailProfile.location || "—"}</Descriptions.Item>
                                    <Descriptions.Item label="Rating">⭐ {detailProfile.rating} ({detailProfile.totalReviews} reviews)</Descriptions.Item>
                                </Descriptions>
                            </>
                        )}

                        <Divider>Bookings ({detailBookings.length})</Divider>
                        <List size="small" dataSource={detailBookings.slice(0, 10)} renderItem={(b) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<Text>{b.subject} — {b.student?.name}</Text>}
                                    description={`${new Date(b.date).toLocaleDateString()} • ${b.timeSlot?.start}-${b.timeSlot?.end}`}
                                />
                                <Tag color={statusColor[b.status]}>{b.status}</Tag>
                            </List.Item>
                        )} />

                        <Divider>Reviews ({detailReviews.length})</Divider>
                        <List size="small" dataSource={detailReviews.slice(0, 5)} renderItem={(r) => (
                            <List.Item>
                                <List.Item.Meta
                                    title={<><Text strong>{r.student?.name}</Text> <Rate disabled value={r.rating} style={{ fontSize: "12px", marginLeft: "8px" }} /></>}
                                    description={r.comment || "No comment"}
                                />
                            </List.Item>
                        )} />
                    </>
                )}
            </Drawer>

            {/* Edit User Modal */}
            <Modal title="✏️ Edit Teacher Info" open={editModal} onCancel={() => setEditModal(false)} footer={null}>
                <Form form={editForm} layout="vertical" onFinish={handleEditUser}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}><Input /></Form.Item>
                    <Form.Item name="phone" label="Phone" rules={[{ required: true }]}><Input /></Form.Item>
                    <Form.Item name="city" label="City"><Input /></Form.Item>
                    <Button type="primary" htmlType="submit" loading={saving} block>Save Changes</Button>
                </Form>
            </Modal>

            {/* Edit Profile Modal */}
            <Modal title="✏️ Edit Teaching Profile" open={editProfileModal} onCancel={() => setEditProfileModal(false)} footer={null} width={600}>
                <Form form={profileForm} layout="vertical" onFinish={handleEditProfile}>
                    <Form.Item name="bio" label="Bio"><TextArea rows={2} /></Form.Item>
                    <Form.Item name="subjects" label="Subjects">
                        <Select mode="tags" placeholder="Add subjects" tokenSeparators={[","]} />
                    </Form.Item>
                    <Form.Item name="qualifications" label="Qualifications">
                        <Select mode="tags" placeholder="Add qualifications" tokenSeparators={[","]} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={8}><Form.Item name="experience" label="Experience (yrs)"><Input type="number" /></Form.Item></Col>
                        <Col span={8}><Form.Item name="hourlyRate" label="Rate (PKR/hr)"><Input type="number" /></Form.Item></Col>
                        <Col span={8}>
                            <Form.Item name="teachingMode" label="Mode">
                                <Select><Option value="online">Online</Option><Option value="physical">Physical</Option><Option value="both">Both</Option></Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="location" label="Location"><Input /></Form.Item>
                    <Button type="primary" htmlType="submit" loading={saving} block>Save Profile</Button>
                </Form>
            </Modal>
        </div>
    );
};

export default ManageTeachers;
