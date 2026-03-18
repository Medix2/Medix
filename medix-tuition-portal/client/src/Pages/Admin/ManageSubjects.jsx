import React, { useState, useEffect } from "react";
import { Card, Table, Typography, Button, Input, Modal, Form, message, Popconfirm, Empty, Tag } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;

const ManageSubjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => { fetchSubjects(); }, []);

    const fetchSubjects = async () => {
        try {
            const { data } = await axios.get("/api/v1/subjects");
            if (data.success) setSubjects(data.subjects);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleCreate = async (values) => {
        try {
            setSaving(true);
            const { data } = await axios.post("/api/v1/subjects", values);
            if (data.success) {
                message.success("Subject created!");
                setModalVisible(false);
                form.resetFields();
                fetchSubjects();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to create subject");
        } finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        try {
            const { data } = await axios.delete(`/api/v1/subjects/${id}`);
            if (data.success) {
                message.success("Subject deleted");
                fetchSubjects();
            }
        } catch (err) { message.error("Delete failed"); }
    };

    const columns = [
        { title: "Icon", dataIndex: "icon", key: "icon", width: 60, render: (i) => <span style={{ fontSize: "24px" }}>{i}</span> },
        { title: "Name", dataIndex: "name", key: "name", render: (n) => <Text strong>{n}</Text> },
        { title: "Slug", dataIndex: "slug", key: "slug", render: (s) => <Tag>{s}</Tag> },
        {
            title: "Actions", key: "actions", render: (_, r) => (
                <Popconfirm title="Delete this subject?" onConfirm={() => handleDelete(r._id)}>
                    <Button danger size="small" icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📚 Manage Subjects</Title>
            <Card style={{ borderRadius: "12px" }}
                extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>Add Subject</Button>}>
                <Table dataSource={subjects} columns={columns} rowKey="_id" loading={loading}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="No subjects" /> }} />
            </Card>

            <Modal title="📚 Add Subject" open={modalVisible} onCancel={() => setModalVisible(false)} footer={null}>
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item name="name" label="Subject Name" rules={[{ required: true }]}>
                        <Input placeholder="e.g., Biology, Chemistry, Physics" />
                    </Form.Item>
                    <Form.Item name="icon" label="Icon (emoji)">
                        <Input placeholder="e.g., 🧬, ⚗️, ⚡" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={saving} block>
                        Create Subject
                    </Button>
                </Form>
            </Modal>
        </div>
    );
};

export default ManageSubjects;
