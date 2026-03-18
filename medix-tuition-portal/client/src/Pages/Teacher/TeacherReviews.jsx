import React, { useState, useEffect, useContext } from "react";
import { Card, List, Typography, Rate, Empty, Spin, Tag, Drawer, Descriptions, Row, Col, Statistic, Divider, Select, Input } from "antd";
import { SearchOutlined, UserOutlined, PhoneOutlined, MailOutlined, EnvironmentOutlined, CalendarOutlined } from "@ant-design/icons";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const TeacherReviews = () => {
    const [auth] = useContext(AuthContext);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [ratingFilter, setRatingFilter] = useState("");
    const [search, setSearch] = useState("");

    // Detail drawer
    const [detailDrawer, setDetailDrawer] = useState(false);
    const [selectedReview, setSelectedReview] = useState(null);

    useEffect(() => { fetchReviews(); }, []);

    const fetchReviews = async () => {
        try {
            const { data } = await axios.get(`/api/v1/reviews/teacher/${auth?.user?._id}`);
            if (data.success) setReviews(data.reviews);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading) return <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>;

    const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;

    // Rating distribution
    const ratingDist = [5, 4, 3, 2, 1].map(r => ({
        stars: r,
        count: reviews.filter(rev => rev.rating === r).length,
        pct: reviews.length > 0 ? Math.round((reviews.filter(rev => rev.rating === r).length / reviews.length) * 100) : 0,
    }));

    // Filter
    let filtered = reviews;
    if (ratingFilter) filtered = filtered.filter(r => r.rating === Number(ratingFilter));
    if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(r =>
            r.comment?.toLowerCase().includes(s) ||
            r.booking?.subject?.toLowerCase().includes(s)
        );
    }

    const openDetail = (review) => {
        setSelectedReview(review);
        setDetailDrawer(true);
    };

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>⭐ My Reviews</Title>

            {/* Overview */}
            <Row gutter={[24, 24]} style={{ marginBottom: "24px" }}>
                <Col xs={24} md={8}>
                    <Card style={{ borderRadius: "12px", textAlign: "center", height: "100%" }}>
                        <Text style={{ fontSize: "52px", fontWeight: 700, color: "#4f46e5" }}>{avgRating}</Text>
                        <br />
                        <Rate disabled value={Number(avgRating)} allowHalf style={{ fontSize: "24px" }} />
                        <br />
                        <Text type="secondary">{reviews.length} total reviews</Text>
                    </Card>
                </Col>
                <Col xs={24} md={16}>
                    <Card style={{ borderRadius: "12px", height: "100%" }} title="Rating Distribution">
                        {ratingDist.map((r) => (
                            <div key={r.stars} style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                                <Text style={{ width: "40px" }}>{r.stars} ⭐</Text>
                                <div style={{ flex: 1, height: "10px", borderRadius: "5px", background: "#f3f4f6", overflow: "hidden" }}>
                                    <div style={{ width: `${r.pct}%`, height: "100%", borderRadius: "5px", background: r.stars >= 4 ? "#10b981" : r.stars >= 3 ? "#f59e0b" : "#ef4444", transition: "width 0.5s ease" }} />
                                </div>
                                <Text type="secondary" style={{ width: "60px", textAlign: "right" }}>{r.count} ({r.pct}%)</Text>
                            </div>
                        ))}
                    </Card>
                </Col>
            </Row>

            {/* Filters */}
            <Card style={{ borderRadius: "12px", marginBottom: "16px" }}>
                <Row gutter={[12, 12]} align="middle">
                    <Col xs={24} sm={12}>
                        <Input placeholder="Search by comment or subject..." prefix={<SearchOutlined />}
                            value={search} onChange={(e) => setSearch(e.target.value)} />
                    </Col>
                    <Col xs={12} sm={6}>
                        <Select placeholder="Filter by rating" allowClear style={{ width: "100%" }}
                            value={ratingFilter || undefined} onChange={(v) => setRatingFilter(v || "")}>
                            {[5, 4, 3, 2, 1].map(r => <Option key={r} value={String(r)}>{r} ⭐</Option>)}
                        </Select>
                    </Col>
                </Row>
            </Card>

            {/* Reviews List */}
            <Card style={{ borderRadius: "12px" }}>
                {filtered.length === 0 ? <Empty description="No reviews found" /> : (
                    <List
                        dataSource={filtered}
                        renderItem={(r) => (
                            <List.Item
                                onClick={() => openDetail(r)}
                                style={{ cursor: "pointer", padding: "16px", borderRadius: "8px", transition: "background 0.2s" }}
                                onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                            >
                                <List.Item.Meta
                                    avatar={
                                        <div style={{
                                            width: "44px", height: "44px", borderRadius: "50%",
                                            background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            color: "#fff", fontSize: "20px",
                                        }}>
                                            ⭐
                                        </div>
                                    }
                                    title={
                                        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                                            <Rate disabled value={r.rating} style={{ fontSize: "14px" }} />
                                            {r.booking?.subject && <Tag color="blue">{r.booking.subject}</Tag>}
                                        </div>
                                    }
                                    description={
                                        <div>
                                            <Paragraph style={{ margin: 0, color: "#374151" }}>{r.comment || "No comment"}</Paragraph>
                                            <Text type="secondary" style={{ fontSize: "11px" }}>
                                                {r.booking?.date ? new Date(r.booking.date).toLocaleDateString() + " • " : ""}
                                                {new Date(r.createdAt).toLocaleDateString()}
                                            </Text>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Card>

            {/* Detail Drawer */}
            <Drawer title="Review Details" width={560} open={detailDrawer} onClose={() => setDetailDrawer(false)}>
                {selectedReview && (
                    <>
                        {/* Rating */}
                        <div style={{ textAlign: "center", marginBottom: "24px" }}>
                            <Rate disabled value={selectedReview.rating} style={{ fontSize: "32px" }} />
                            <br />
                            <Text style={{ fontSize: "18px", fontWeight: 600 }}>{selectedReview.rating} out of 5</Text>
                        </div>

                        {/* Comment */}
                        <Card size="small" style={{ borderRadius: "10px", background: "#fffbeb", marginBottom: "20px" }}>
                            <Text style={{ fontSize: "15px", fontStyle: selectedReview.comment ? "normal" : "italic", color: "#374151" }}>
                                {selectedReview.comment ? `"${selectedReview.comment}"` : "No comment provided"}
                            </Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: "12px" }}>
                                Submitted on {new Date(selectedReview.createdAt).toLocaleString()}
                            </Text>
                        </Card>

                        {/* Booking Info */}
                        {selectedReview.booking && (
                            <>
                                <Divider>📅 Session Details</Divider>
                                <Descriptions size="small" column={2}>
                                    <Descriptions.Item label="Subject" span={2}><Tag color="blue">{selectedReview.booking.subject}</Tag></Descriptions.Item>
                                    <Descriptions.Item label="Date">{new Date(selectedReview.booking.date).toLocaleDateString()}</Descriptions.Item>
                                    <Descriptions.Item label="Time">
                                        {selectedReview.booking.timeSlot?.start} - {selectedReview.booking.timeSlot?.end}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Mode">
                                        <Tag color={selectedReview.booking.mode === "online" ? "cyan" : "orange"}>{selectedReview.booking.mode}</Tag>
                                    </Descriptions.Item>
                                </Descriptions>
                            </>
                        )}
                    </>
                )}
            </Drawer>
        </div>
    );
};

export default TeacherReviews;
