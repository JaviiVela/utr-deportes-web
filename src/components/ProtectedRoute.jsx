import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
        Verificando sesión...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.rol)) {
    const fallbackRoute = user?.rol === "ADMIN" ? "/admin" : "/inventario";
    const fallbackLabel =
      user?.rol === "ADMIN"
        ? "Volver al Panel Coordinación"
        : "Volver al Inventario";

    return (
      <div className="auth-wrapper">
        <div className="auth-card forbidden-card">
          <div className="forbidden-badge">403</div>
          <h2>Acceso Restringido</h2>
          <p className="auth-subtitle">
            Tu rol actual (<strong>{user?.rol}</strong>) no tiene permisos para
            acceder a esta vista.
          </p>
          <Link
            to={fallbackRoute}
            className="btn-primary"
            style={{
              textDecoration: "none",
              display: "inline-block",
              marginTop: "1rem",
            }}
          >
            {fallbackLabel}
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
