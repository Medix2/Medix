import React, { useState, useEffect } from "react";
import { Card, Table, Typography, Button, Input, Modal, Form, message, Popconfirm, Empty, Tag, Row, Col, Collapse, Spin } from "antd";
import { PlusOutlined, DeleteOutlined, EditOutlined, BookOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

const ManageClasses = () => {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [selectedClass, setSelectedClass] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();
    const [editForm] = Form.useForm();

    // Subject states
    const [subjectModal, setSubjectModal] = useState(false);
    const [subjectEditModal, setSubjectEditModal] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [subjectForm] = Form.useForm();
    const [subjectEditForm] = Form.useForm();
    const [expandedClass, setExpandedClass] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [subjectsLoading, setSubjectsLoading] = useState(false);

    useEffect(() => { fetchClasses(); }, []);

    const fetchClasses = async () => {
        try {
            const { data } = await axios.get("/api/v1/classes");
            if (data.success) setClasses(data.classes);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const fetchSubjects = async (classId) => {
        try {
            setSubjectsLoading(true);
            const { data } = await axios.get(`/api/v1/subjects?classId=${classId}`);
            if (data.success) setSubjects(data.subjects);
        } catch (err) { console.error(err); }
        finally { setSubjectsLoading(false); }
    };

    // ─── Class CRUD ───
    const handleCreate = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.post("/api/v1/classes", values);
            if (data.success) {
                message.success("Class created!");
                setModalVisible(false);
                form.resetFields();
                fetchClasses();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to create class");
        } finally { setSaving(false); }
    };

    const handleEdit = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.put(`/api/v1/classes/${selectedClass._id}`, values);
            if (data.success) {
                message.success("Class updated!");
                setEditModal(false);
                fetchClasses();
            }
        } catch (err) {
            message.error("Failed to update class");
        } finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`/api/v1/classes/${id}`);
            if (data.success) {
                message.success("Class deleted");
                fetchClasses();
            }
        } catch (err) { message.error("Delete failed"); }
    };

    // ─── Subject CRUD ───
    const handleCreateSubject = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.post("/api/v1/subjects", { ...values, classId: expandedClass });
            if (data.success) {
                message.success("Subject created!");
                setSubjectModal(false);
                subjectForm.resetFields();
                fetchSubjects(expandedClass);
                fetchClasses();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to create subject");
        } finally { setSaving(false); }
    };

    const handleEditSubject = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.put(`/api/v1/subjects/${selectedSubject._id}`, { ...values, classId: expandedClass });
            if (data.success) {
                message.success("Subject updated!");
                setSubjectEditModal(false);
                fetchSubjects(expandedClass);
            }
        } catch (err) {
            message.error("Failed to update subject");
        } finally { setSaving(false); }
    };

    const handleDeleteSubject = async (id) => {
        try {
            const { data } = await axios.delete(`/api/v1/subjects/${id}`);
            if (data.success) {
                message.success("Subject deleted");
                fetchSubjects(expandedClass);
                fetchClasses();
            }
        } catch (err) { message.error("Delete failed"); }
    };

    const openEditClass = (cls) => {
        setSelectedClass(cls);
        editForm.setFieldsValue({ name: cls.name, description: cls.description, icon: cls.icon, order: cls.order });
        setEditModal(true);
    };

    const openEditSubject = (sub) => {
        setSelectedSubject(sub);
        subjectEditForm.setFieldsValue({ name: sub.name, description: sub.description, icon: sub.icon, order: sub.order });
        setSubjectEditModal(true);
    };

    const subjectColumns = [
        { title: "Icon", dataIndex: "icon", key: "icon", width: 50, render: (i) => <span style={{ fontSize: "20px" }}>{i}</span> },
        { title: "Name", dataIndex: "name", key: "name", render: (n) => <Text strong>{n}</Text> },
        { title: "Description", dataIndex: "description", key: "description", ellipsis: true, render: (d) => d || <Text type="secondary">—</Text> },
        { title: "Slug", dataIndex: "slug", key: "slug", render: (s) => <Tag>{s}</Tag> },
        {
            title: "Actions", key: "actions", width: 160, render: (_, r) => (
                <div style={{ display: "flex", gap: "8px" }}>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditSubject(r)}>Edit</Button>
                    <Popconfirm title="Delete this subject?" onConfirm={() => handleDeleteSubject(r._id)}>
                        <Button danger size="small" icon={<DeleteOutlined />} />
                    </Popconfirm>
                </div>
            )
        },
    ];

    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
                <Title level={3} style={{ margin: 0 }}>🏫 Manage Classes & Subjects</Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)} size="large">
                    Add Class
                </Button>
            </div>

            {loading ? <Spin /> : classes.length === 0 ? <Empty description="No classes created yet" /> : (
                <Collapse
                    accordion
                    onChange={(key) => {
                        setExpandedClass(key);
                        if (key) fetchSubjects(key);
                    }}
                    activeKey={expandedClass}
                >
                    {classes.map((cls) => (
                        <Panel
                            key={cls._id}
                            header={
                                <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%" }}>
                                    <span style={{ fontSize: "24px" }}>{cls.icon}</span>
                                    <div style={{ flex: 1 }}>
                                        <Text strong style={{ fontSize: "16px" }}>{cls.name}</Text>
                                        {cls.description && <Paragraph type="secondary" style={{ margin: 0, fontSize: "12px" }}>{cls.description}</Paragraph>}
                                    </div>
                                    <Tag color="blue"><BookOutlined /> {cls.subjectCount} subjects</Tag>
                                </div>
                            }
                            extra={
                                <div style={{ display: "flex", gap: "8px" }} onClick={(e) => e.stopPropagation()}>
                                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditClass(cls)}>Edit</Button>
                                    <Popconfirm title="Delete class and all its subjects?" onConfirm={() => handleDelete(cls._id)}>
                                        <Button danger size="small" icon={<DeleteOutlined />} />
                                    </Popconfirm>
                                </div>
                            }
                        >
                            <div style={{ marginBottom: "16px" }}>
                                <Button type="primary" icon={<PlusOutlined />} onClick={() => setSubjectModal(true)}>
                                    Add Subject to {cls.name}
                                </Button>
                            </div>
                            <Table
                                dataSource={subjects}
                                columns={subjectColumns}
                                rowKey="_id"
                                loading={subjectsLoading}
                                size="small"
                                pagination={false}
                                locale={{ emptyText: <Empty description="No subjects in this class" /> }}
                            />
                        </Panel>
                    ))}
                </Collapse>
            )}

            {/* Create Class Modal */}
            <Modal title="🏫 Add New Class" open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="name" label="Class Name" rules={[{ required: true, message: "Enter class name" }]}>
                        <Input placeholder="e.g., Class 9, Class 10, MDCAT Prep, O-Levels" />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={2} placeholder="Brief description of this class..." />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="icon" label="Icon (emoji)">
                                <Input placeholder="e.g., 🏫, 📖, 🎓" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="order" label="Display Order">
                                <Input type="number" placeholder="0" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Button type="primary" htmlType="submit" loading={saving} block>Create Class</Button>
                </Form>
            </Modal>

            {/* Edit Class Modal */}
            <Modal title="✏️ Edit Class" open={editModal} onCancel={() => setEditModal(false)} footer={null}>
                <Form form={editForm} layout="vertical" onFinish={handleEdit}>
                    <Form.Item name="name" label="Class Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={2} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="icon" label="Icon"><Input /></Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="order" label="Order"><Input type="number" /></Form.Item>
                        </Col>
                    </Row>
                    <Button type="primary" htmlType="submit" loading={saving} block>Update Class</Button>
                </Form>
            </Modal>

            {/* Create Subject Modal */}
            <Modal title="📚 Add Subject" open={subjectModal} onCancel={() => setSubjectModal(false)} footer={null}>
                <Form form={subjectForm} layout="vertical" onFinish={handleCreateSubject}>
                    <Form.Item name="name" label="Subject Name" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Biology, Chemistry, Physics, Math" />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={2} placeholder="What does this subject cover?" />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="icon" label="Icon"><Input placeholder="e.g., 🧬, ⚗️" /></Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="order" label="Display Order"><Input type="number" placeholder="0" /></Form.Item>
                        </Col>
                    </Row>
                    <Button type="primary" htmlType="submit" loading={saving} block>Create Subject</Button>
                </Form>
            </Modal>

            {/* Edit Subject Modal */}
            <Modal title="✏️ Edit Subject" open={subjectEditModal} onCancel={() => setSubjectEditModal(false)} footer={null}>
                <Form form={subjectEditForm} layout="vertical" onFinish={handleEditSubject}>
                    <Form.Item name="name" label="Subject Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <TextArea rows={2} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="icon" label="Icon"><Input /></Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="order" label="Order"><Input type="number" /></Form.Item>
                        </Col>
                    </Row>
                    <Button type="primary" htmlType="submit" loading={saving} block>Update Subject</Button>
                </Form>
            </Modal>
        </div>
    );
};

export default ManageClasses;
