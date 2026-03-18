import React, { useContext } from "react";
import { Layout, Menu, Avatar, Dropdown, Typography } from "antd";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";
import {
    DashboardOutlined,
    UserOutlined,
    CalendarOutlined,
    ScheduleOutlined,
    StarOutlined,
    LogoutOutlined,
    SettingOutlined,
    VideoCameraOutlined,
} from "@ant-design/icons";

const { Sider, Content, Header } = Layout;
const { Text } = Typography;

const TeacherLayout = () => {
    const [auth, setAuth] = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        setAuth({ user: null, token: "" });
        localStorage.removeItem("auth");
        navigate("/");
    };

    const menuItems = [
        { key: "/teacher/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
        { key: "/teacher/profile", icon: <UserOutlined />, label: "My Profile" },
        { key: "/teacher/availability", icon: <ScheduleOutlined />, label: "Availability" },
        { key: "/teacher/bookings", icon: <CalendarOutlined />, label: "Bookings" },
        { key: "/teacher/reviews", icon: <StarOutlined />, label: "Reviews" },
        { key: "/teacher/live-classes", icon: <VideoCameraOutlined />, label: "Live Classes" },
    ];

    const dropdownItems = {
        items: [
            { key: "profile", icon: <SettingOutlined />, label: "Profile Settings", onClick: () => navigate("/teacher/profile") },
            { key: "logout", icon: <LogoutOutlined />, label: "Logout", danger: true, onClick: handleLogout },
        ],
    };

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sider
                breakpoint="lg"
                collapsedWidth="80"
                style={{
                    background: "linear-gradient(180deg, #0d2137 0%, #1a3a5c 100%)",
                    boxShadow: "2px 0 12px rgba(0,0,0,0.15)",
                }}
            >
                <div style={{ padding: "24px 16px", textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                    <Text style={{ color: "#fff", fontSize: "20px", fontWeight: 700, letterSpacing: "1px" }}>
                        🎓 MEDIX
                    </Text>
                    <br />
                    <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: "11px", letterSpacing: "2px" }}>
                        TEACHER PANEL
                    </Text>
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{ background: "transparent", borderRight: "none", marginTop: "16px" }}
                />
            </Sider>
            <Layout>
                <Header
                    style={{
                        background: "#fff",
                        padding: "0 24px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}
                >
                    <Text strong style={{ fontSize: "16px" }}>
                        Welcome, {auth?.user?.name || "Teacher"} 👋
                    </Text>
                    <Dropdown menu={dropdownItems} placement="bottomRight">
                        <Avatar
                            size="large"
                            style={{ backgroundColor: "#059669", cursor: "pointer" }}
                            src={auth?.user?.photo ? `http://localhost:8081${auth.user.photo}` : undefined}
                            icon={!auth?.user?.photo ? <UserOutlined /> : undefined}
                        />
                    </Dropdown>
                </Header>
                <Content style={{ margin: "24px", minHeight: "calc(100vh - 112px)" }}>
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    );
};

export default TeacherLayout;
