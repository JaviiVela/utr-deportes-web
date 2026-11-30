import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="app-navbar">
      <div className="navbar-left">
        <Link to={isAdmin ? "/admin" : "/inventario"} className="navbar-brand">
          <div className="navbar-logo">UTR</div>
          <span className="navbar-title">
            UTR | <span>Deportes</span>
          </span>
        </Link>

        <nav className="navbar-links">
          {isAdmin ? (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              Panel Coordinación
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/inventario"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                Inventario
              </NavLink>
              <NavLink
                to="/mis-prestamos"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                Mis préstamos
              </NavLink>
            </>
          )}
        </nav>
      </div>

      <div className="navbar-right">
        <span className="user-role-info">{user?.nombre}</span>
        <span className={`role-badge-pill ${isAdmin ? "admin" : ""}`}>
          Rol activo: {user?.rol}
        </span>
        <button type="button" className="btn-logout" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>
    </header>
  );
};

export default Navbar;
