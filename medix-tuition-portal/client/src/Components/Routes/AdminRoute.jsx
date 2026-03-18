import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

const AdminRoute = () => {
    const [auth] = useContext(AuthContext);

    if (!auth?.token) {
        return <Navigate to="/" replace />;
    }

    if (auth?.user?.role !== 2) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;
