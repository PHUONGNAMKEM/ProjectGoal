import { useContext } from "react"
import { AuthContext } from "../components/context/auth.context"
import { Navigate, useLocation } from "react-router-dom";
import { IPrivateRouteProps } from "../interface/IPrivateRouteProps";

// Pages for logged-in users only: others go to /login and come back after logging in
const PrivateRoute = (props: IPrivateRouteProps) => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    if (user && user.idUser) {
        return <>{props.children}</>;
    }

    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}

export default PrivateRoute;
