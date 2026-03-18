import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

const TeacherRoute = () => {
    const [auth] = useContext(AuthContext);

    if (!auth?.token) {
        return <Navigate to="/" replace />;
    }

    if (auth?.user?.role !== 1) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default TeacherRoute;
