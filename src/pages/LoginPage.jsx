import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return (
      <Navigate to={user?.rol === "ADMIN" ? "/admin" : "/inventario"} replace />
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    try {
      setIsSubmitting(true);
      const loggedUser = await login(formData.email.trim(), formData.password);
      navigate(loggedUser?.rol === "ADMIN" ? "/admin" : "/inventario", {
        replace: true,
      });
    } catch (err) {
      setError(err.customMessage || "Credenciales incorrectas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <header className="auth-topbar">
        <div className="auth-brand">
          <div className="auth-logo-box">UTR</div>
          <div>
            <div className="auth-brand-title">
              UTR | <span>Deportes</span>
            </div>
            <span className="auth-brand-sub">
              Sistema de Préstamo de Material Deportivo
            </span>
          </div>
        </div>
        <span className="guest-pill">Acceso Institucional</span>
      </header>

      <main className="auth-main">
        <div className="auth-split-grid">
          <section className="auth-hero-card">
            <div>
              <span className="hero-pill">Coordinación Deportiva UTR</span>
              <h1>Gestiona y solicita equipo deportivo del campus</h1>
              <p>
                Consulta disponibilidad en tiempo real, registra préstamos para
                tus prácticas y mantén el control de entregas en un solo lugar.
              </p>

              <ul className="hero-feature-list">
                <li>
                  <span className="hero-feature-dot">1</span>
                  <span>Catálogo actualizado por disciplina deportiva</span>
                </li>
                <li>
                  <span className="hero-feature-dot">2</span>
                  <span>Registro rápido con folio de seguimiento</span>
                </li>
                <li>
                  <span className="hero-feature-dot">3</span>
                  <span>Control de roles para estudiantes y coordinación</span>
                </li>
              </ul>
            </div>

            <div className="hero-stats-grid">
              <div className="hero-stat-box">
                <strong>100%</strong>
                <span>Digital</span>
              </div>
              <div className="hero-stat-box">
                <strong>24/7</strong>
                <span>Consulta</span>
              </div>
              <div className="hero-stat-box">
                <strong>UTR</strong>
                <span>Campus</span>
              </div>
            </div>
          </section>

          <section className="auth-card">
            <div className="auth-icon-badge">UTR</div>
            <div className="auth-header">
              <h2>Iniciar sesión</h2>
              <p className="auth-subtitle">
                Ingresa con tu correo institucional registrado.
              </p>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Correo Electrónico</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="alumno@utr.edu.mx"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Tu contraseña"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Verificando..." : "Iniciar Sesión"}
              </button>
            </form>

            <div className="auth-footer">
              ¿Aún no tienes cuenta? <Link to="/register">Regístrate aquí</Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
