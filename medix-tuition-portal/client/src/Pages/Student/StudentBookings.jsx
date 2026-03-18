import React, { useState, useEffect } from "react";
import { Card, Table, Tag, Typography, Spin, Button, Modal, Rate, Input, message, Empty } from "antd";
import axios from "axios";

const { Title, Text } = Typography;
const { TextArea } = Input;

const StudentBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewModal, setReviewModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState("");
    const [reviewLoading, setReviewLoading] = useState(false);

    useEffect(() => { fetchBookings(); }, []);

    const fetchBookings = async () => {
        try {
            const { data } = await axios.get("/api/v1/bookings/student");
            if (data.success) setBookings(data.bookings);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleReview = async () => {
        try {
            setReviewLoading(true);
            const { data } = await axios.post("/api/v1/reviews", {
                booking: selectedBooking._id,
                rating: reviewRating,
                comment: reviewComment,
            });
            if (data.success) {
                message.success("Review submitted!");
                setReviewModal(false);
                setReviewRating(5);
                setReviewComment("");
                fetchBookings();
            }
        } catch (err) {
            message.error(err.response?.data?.message || "Failed to submit review");
        } finally { setReviewLoading(false); }
    };

    const statusColor = { pending: "orange", confirmed: "blue", active: "cyan", completed: "green", cancelled: "red" };

    const columns = [
        {
            title: "Type", key: "type", width: 90,
            render: (_, r) => (
                <Tag color={r.bookingType === "monthly" ? "green" : "purple"}>
                    {r.bookingType === "monthly" ? "📆 Monthly" : "📅 Session"}
                </Tag>
            )
        },
        { title: "Teacher", dataIndex: ["teacher", "name"], key: "teacher", render: (name) => <Text strong>{name}</Text> },
        { title: "Subject", dataIndex: "subject", key: "subject" },
        {
            title: "Schedule", key: "schedule",
            render: (_, r) => r.bookingType === "monthly" ? (
                <div>
                    <Text style={{ fontSize: "12px" }}>
                        {r.monthlyDetails?.startDate ? new Date(r.monthlyDetails.startDate).toLocaleDateString() : ""} →{" "}
                        {r.monthlyDetails?.endDate ? new Date(r.monthlyDetails.endDate).toLocaleDateString() : ""}
                    </Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: "11px" }}>
                        {r.monthlyDetails?.sessionsPerWeek}x/week • {r.monthlyDetails?.durationMonths} month(s)
                    </Text>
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
        {
            title: "Rate", key: "rate",
            render: (_, r) => r.bookingType === "monthly"
                ? <Text type="secondary">Rs.{r.monthlyDetails?.agreedMonthlyRate || 0}/mo</Text>
                : <Text type="secondary">Per session</Text>
        },
        { title: "Status", dataIndex: "status", key: "status", render: (s) => <Tag color={statusColor[s]}>{s.toUpperCase()}</Tag> },
        {
            title: "Action", key: "action", render: (_, r) => (
                r.status === "completed" && (
                    <Button type="link" onClick={() => { setSelectedBooking(r); setReviewModal(true); }}>
                        ⭐ Review
                    </Button>
                )
            )
        },
    ];

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📅 My Bookings</Title>
            <Card style={{ borderRadius: "12px" }}>
                <Table
                    dataSource={bookings}
                    columns={columns}
                    rowKey="_id"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                    locale={{ emptyText: <Empty description="No bookings yet" /> }}
                    scroll={{ x: 1000 }}
                />
            </Card>

            <Modal title="⭐ Leave a Review" open={reviewModal} onCancel={() => setReviewModal(false)} footer={null}>
                <div style={{ textAlign: "center", marginBottom: "16px" }}>
                    <Text>How was your {selectedBooking?.bookingType === "monthly" ? "monthly tuition" : "session"} with <strong>{selectedBooking?.teacher?.name}</strong>?</Text>
                    <br /><br />
                    <Rate value={reviewRating} onChange={setReviewRating} style={{ fontSize: "32px" }} />
                </div>
                <TextArea rows={4} placeholder="Share your experience..." value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)} style={{ marginBottom: "16px" }} />
                <Button type="primary" loading={reviewLoading} onClick={handleReview} block size="large">
                    Submit Review
                </Button>
            </Modal>
        </div>
    );
};

export default StudentBookings;
