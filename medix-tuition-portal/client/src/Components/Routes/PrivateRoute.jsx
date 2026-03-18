import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
    const [auth] = useContext(AuthContext);

    if (!auth?.token) {
        return <Navigate to="/" replace />;
    }

    // Students (role=0)
    if (auth?.user?.role !== 0) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;
