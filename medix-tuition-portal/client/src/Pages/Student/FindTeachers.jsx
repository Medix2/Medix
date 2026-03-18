import React, { useState, useEffect } from "react";
import { Card, Row, Col, Input, Select, Slider, Typography, Tag, Rate, Button, Spin, Empty, Badge } from "antd";
import { SearchOutlined, EnvironmentOutlined, BookOutlined, DollarOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const FindTeachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [subjects, setSubjects] = useState([]);
    const [filters, setFilters] = useState({ subject: "", city: "", mode: "", sort: "rating" });
    const navigate = useNavigate();

    useEffect(() => {
        fetchSubjects();
        fetchTeachers();
    }, []);

    const fetchSubjects = async () => {
        try {
            const { data } = await axios.get("/api/v1/subjects");
            if (data.success) setSubjects(data.subjects);
        } catch (err) { console.error(err); }
    };

    const fetchTeachers = async (params = {}) => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({ ...filters, ...params }).toString();
            const { data } = await axios.get(`/api/v1/teachers?${queryParams}`);
            if (data.success) setTeachers(data.teachers);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleSearch = () => fetchTeachers();

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>🔍 Find Teachers</Title>

            {/* Filters */}
            <Card style={{ borderRadius: "12px", marginBottom: "24px" }}>
                <Row gutter={[16, 16]} align="middle">
                    <Col xs={24} sm={12} md={6}>
                        <Select
                            placeholder="Subject"
                            allowClear
                            style={{ width: "100%" }}
                            onChange={(v) => setFilters(p => ({ ...p, subject: v || "" }))}
                            prefix={<BookOutlined />}
                        >
                            {subjects.map(s => <Option key={s._id} value={s.name}>{s.icon} {s.name}</Option>)}
                        </Select>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Input
                            placeholder="City"
                            prefix={<EnvironmentOutlined />}
                            onChange={(e) => setFilters(p => ({ ...p, city: e.target.value }))}
                        />
                    </Col>
                    <Col xs={24} sm={12} md={4}>
                        <Select
                            placeholder="Mode"
                            allowClear
                            style={{ width: "100%" }}
                            onChange={(v) => setFilters(p => ({ ...p, mode: v || "" }))}
                        >
                            <Option value="online">🌐 Online</Option>
                            <Option value="physical">📍 Physical</Option>
                            <Option value="both">🔄 Both</Option>
                        </Select>
                    </Col>
                    <Col xs={24} sm={12} md={4}>
                        <Select
                            value={filters.sort}
                            style={{ width: "100%" }}
                            onChange={(v) => setFilters(p => ({ ...p, sort: v }))}
                        >
                            <Option value="rating">⭐ Top Rated</Option>
                            <Option value="price-low">💰 Price: Low</Option>
                            <Option value="price-high">💰 Price: High</Option>
                            <Option value="experience">🏆 Experience</Option>
                        </Select>
                    </Col>
                    <Col xs={24} sm={12} md={4}>
                        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} block>
                            Search
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* Results */}
            {loading ? (
                <div style={{ textAlign: "center", padding: "60px" }}><Spin size="large" /></div>
            ) : teachers.length === 0 ? (
                <Empty description="No teachers found. Try adjusting your filters." />
            ) : (
                <Row gutter={[16, 16]}>
                    {teachers.map((t) => (
                        <Col key={t._id} xs={24} sm={12} lg={8}>
                            <Card
                                hoverable
                                style={{ borderRadius: "12px", overflow: "hidden" }}
                                onClick={() => navigate(`/student/teacher/${t.userId?._id}`)}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
                                    <div style={{
                                        width: "56px", height: "56px", borderRadius: "50%",
                                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        color: "#fff", fontSize: "22px", fontWeight: 700,
                                    }}>
                                        {t.userId?.name?.charAt(0)?.toUpperCase()}
                                    </div>
                                    <div>
                                        <Text strong style={{ fontSize: "16px" }}>{t.userId?.name}</Text>
                                        <br />
                                        <Text type="secondary"><EnvironmentOutlined /> {t.userId?.city || "N/A"}</Text>
                                    </div>
                                </div>

                                <div style={{ marginBottom: "12px" }}>
                                    {t.subjects?.slice(0, 3).map((s, i) => (
                                        <Tag key={i} color="blue" style={{ marginBottom: "4px" }}>{s}</Tag>
                                    ))}
                                </div>

                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <Rate disabled value={t.rating} allowHalf style={{ fontSize: "14px" }} />
                                        <Text type="secondary" style={{ marginLeft: "8px" }}>({t.totalReviews})</Text>
                                    </div>
                                    <Text strong style={{ fontSize: "16px", color: "#4f46e5" }}>
                                        Rs. {t.hourlyRate}/hr
                                    </Text>
                                </div>

                                <div style={{ marginTop: "8px", display: "flex", gap: "8px" }}>
                                    <Tag color={t.teachingMode === "online" ? "cyan" : t.teachingMode === "physical" ? "orange" : "purple"}>
                                        {t.teachingMode}
                                    </Tag>
                                    <Text type="secondary">{t.experience} yrs exp</Text>
                                </div>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </div>
    );
};

export default FindTeachers;
