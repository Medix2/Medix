import React, { useState, useEffect } from "react";
import { Card, Table, Tag, Typography, Button, message, Popconfirm, Empty, Modal, Input, Image, Row, Col, Statistic } from "antd";
import { CheckOutlined, CloseOutlined, EyeOutlined, IdcardOutlined, UserOutlined } from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;
const { TextArea } = Input;

const ManageNic = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [rejectModal, setRejectModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [rejectReason, setRejectReason] = useState("");
    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewImage, setPreviewImage] = useState("");

    useEffect(() => { fetchPending(); }, []);

    const fetchPending = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get("/api/v1/admin/nic/pending");
            if (data.success) setUsers(data.users);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleApprove = async (id) => {
        try {
            const { data } = await axios.put(`/api/v1/admin/nic/${id}/approve`);
            if (data.success) {
                message.success("NIC approved!");
                fetchPending();
            }
        } catch (err) { message.error("Failed to approve"); }
    };

    const handleReject = async () => {
        if (!selectedUser) return;
        try {
            const { data } = await axios.put(`/api/v1/admin/nic/${selectedUser._id}/reject`, {
                reason: rejectReason || "Your NIC image was rejected. Please upload a clear photo.",
            });
            if (data.success) {
                message.success("NIC rejected");
                setRejectModal(false);
                setRejectReason("");
                setSelectedUser(null);
                fetchPending();
            }
        } catch (err) { message.error("Failed to reject"); }
    };

    const serverBase = axios.defaults.baseURL || "http://localhost:8081";

    const columns = [
        {
            title: "User", key: "user", render: (_, r) => (
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{
                        width: "40px", height: "40px", borderRadius: "50%",
                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#fff", fontWeight: 700, fontSize: "16px",
                    }}>
                        {r.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                        <Text strong>{r.name}</Text>
                        <br /><Text type="secondary" style={{ fontSize: "11px" }}>{r.email}</Text>
                    </div>
                </div>
            )
        },
        { title: "Phone", dataIndex: "phone", key: "phone" },
        { title: "City", dataIndex: "city", key: "city", render: (c) => c || "N/A" },
        {
            title: "Role", key: "role", render: (_, r) => (
                <Tag color={r.role === 0 ? "geekblue" : "green"}>
                    {r.role === 0 ? "Student" : "Teacher"}
                </Tag>
            )
        },
        {
            title: "NIC Image", key: "nic", render: (_, r) => r.nicImage ? (
                <Button type="link" icon={<EyeOutlined />}
                    onClick={() => { setPreviewImage(`${serverBase}${r.nicImage}`); setPreviewVisible(true); }}>
                    View NIC
                </Button>
            ) : <Text type="secondary">N/A</Text>
        },
        {
            title: "Submitted", dataIndex: "createdAt", key: "date",
            render: (d) => new Date(d).toLocaleDateString()
        },
        {
            title: "Actions", key: "actions", width: 220, render: (_, r) => (
                <div style={{ display: "flex", gap: "8px" }}>
                    <Popconfirm title="Approve this NIC?" onConfirm={() => handleApprove(r._id)}>
                        <Button type="primary" size="small" icon={<CheckOutlined />}
                            style={{ background: "#10b981", borderColor: "#10b981" }}>
                            Approve
                        </Button>
                    </Popconfirm>
                    <Button danger size="small" icon={<CloseOutlined />}
                        onClick={() => { setSelectedUser(r); setRejectModal(true); }}>
                        Reject
                    </Button>
                </div>
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>🪪 NIC Verification</Title>

            <Card size="small" style={{ borderRadius: "10px", borderLeft: "4px solid #f59e0b", marginBottom: "16px", maxWidth: "300px" }}>
                <Statistic
                    title={<span style={{ fontSize: "11px" }}>Pending NIC Reviews</span>}
                    value={users.length}
                    valueStyle={{ fontSize: "24px", fontWeight: 700, color: "#f59e0b" }}
                    prefix={<IdcardOutlined />}
                />
            </Card>

            <Card style={{ borderRadius: "12px" }}>
                <Table
                    dataSource={users}
                    columns={columns}
                    rowKey="_id"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="No pending NIC verifications" /> }}
                    scroll={{ x: 900 }}
                />
            </Card>

            {/* Reject Modal */}
            <Modal
                title="❌ Reject NIC"
                open={rejectModal}
                onCancel={() => { setRejectModal(false); setSelectedUser(null); setRejectReason(""); }}
                footer={null}
            >
                <Text>Rejecting NIC for <strong>{selectedUser?.name}</strong></Text>
                <TextArea
                    rows={3}
                    placeholder="Reason for rejection (optional)..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    style={{ marginTop: "12px", marginBottom: "16px" }}
                />
                <Button danger onClick={handleReject} block size="large">
                    Confirm Rejection
                </Button>
            </Modal>

            {/* Image Preview */}
            <Image
                style={{ display: "none" }}
                preview={{
                    visible: previewVisible,
                    src: previewImage,
                    onVisibleChange: (v) => setPreviewVisible(v),
                }}
            />
        </div>
    );
};

export default ManageNic;
