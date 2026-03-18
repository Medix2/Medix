import React, { useState, useEffect, useContext } from "react";
import { Card, Button, Form, Select, TimePicker, Typography, List, Tag, message, Empty, Popconfirm } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const TeacherAvailability = () => {
    const [auth] = useContext(AuthContext);
    const [availability, setAvailability] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await axios.get(`/api/v1/teachers/profile/${auth?.user?._id}`);
            if (data.success) setAvailability(data.teacher.availability || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const addSlot = (values) => {
        const newSlot = {
            day: values.day,
            startTime: values.startTime.format("HH:mm"),
            endTime: values.endTime.format("HH:mm"),
        };
        setAvailability(prev => [...prev, newSlot]);
        form.resetFields();
    };

    const removeSlot = (index) => {
        setAvailability(prev => prev.filter((_, i) => i !== index));
    };

    const saveAvailability = async () => {
        try {
            setSaving(true);
            const { data } = await axios.put("/api/v1/teachers/availability", { availability });
            if (data.success) message.success("Availability updated!");
        } catch (err) {
            message.error("Failed to update availability");
        } finally { setSaving(false); }
    };

    const dayColor = { Monday: "blue", Tuesday: "purple", Wednesday: "green", Thursday: "orange", Friday: "red", Saturday: "cyan", Sunday: "magenta" };

    return (
        <div>
            <Title level={3} style={{ marginBottom: "24px" }}>📅 Set Availability</Title>

            <Card style={{ borderRadius: "12px", maxWidth: "700px", marginBottom: "24px" }} title="Add Time Slot">
                <Form form={form} layout="inline" onFinish={addSlot}>
                    <Form.Item name="day" rules={[{ required: true }]}>
                        <Select placeholder="Day" style={{ width: "140px" }}>
                            {DAYS.map(d => <Option key={d} value={d}>{d}</Option>)}
                        </Select>
                    </Form.Item>
                    <Form.Item name="startTime" rules={[{ required: true }]}>
                        <TimePicker format="HH:mm" placeholder="Start" />
                    </Form.Item>
                    <Form.Item name="endTime" rules={[{ required: true }]}>
                        <TimePicker format="HH:mm" placeholder="End" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>Add</Button>
                </Form>
            </Card>

            <Card style={{ borderRadius: "12px", maxWidth: "700px" }} title="Current Schedule"
                extra={<Button type="primary" onClick={saveAvailability} loading={saving}>Save All</Button>}>
                {availability.length === 0 ? <Empty description="No slots added" /> : (
                    <List
                        dataSource={availability}
                        renderItem={(slot, index) => (
                            <List.Item actions={[
                                <Popconfirm title="Remove this slot?" onConfirm={() => removeSlot(index)}>
                                    <Button type="text" danger icon={<DeleteOutlined />} />
                                </Popconfirm>
                            ]}>
                                <List.Item.Meta
                                    title={<Tag color={dayColor[slot.day]}>{slot.day}</Tag>}
                                    description={`${slot.startTime} — ${slot.endTime}`}
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Card>
        </div>
    );
};

export default TeacherAvailability;
