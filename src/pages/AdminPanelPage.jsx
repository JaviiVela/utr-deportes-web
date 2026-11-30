import { useState, useEffect } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import "./Inventory.css";
import "./AdminPanel.css";

const INITIAL_ITEM_FORM = {
  codigo: "",
  nombre: "",
  deporte: "",
  estadoFisico: "NUEVO",
  cantidadTotal: "10",
};

const AdminPanelPage = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("ITEMS");

  // Estados de datos
  const [items, setItems] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);

  // Estados de carga y mensajes globales
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Sección 1: Alta y Edición de Ítems
  const [itemForm, setItemForm] = useState(INITIAL_ITEM_FORM);
  const [editingItemId, setEditingItemId] = useState(null);
  const [itemSearch, setItemSearch] = useState("");
  const [submittingItem, setSubmittingItem] = useState(false);

  // Sección 2: Recepción de Material (estadoDevolucion y notas por cada loanId)
  const [returnInputs, setReturnInputs] = useState({});
  const [processingLoanId, setProcessingLoanId] = useState(null);

  // Sección 3: Gestión de Usuarios
  const [userSearch, setUserSearch] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const showFeedback = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const fetchAllAdminData = async () => {
    try {
      setLoading(true);
      setError("");

      const [itemsRes, loansRes, usersRes] = await Promise.all([
        api.get("/api/sports/items"),
        api.get("/api/sports/loans"),
        api.get("/api/users"),
      ]);

      const itemsList = Array.isArray(itemsRes.data)
        ? itemsRes.data
        : itemsRes.data.items || [];
      const loansList = Array.isArray(loansRes.data)
        ? loansRes.data
        : loansRes.data.loans || [];
      const usersList = Array.isArray(usersRes.data)
        ? usersRes.data
        : usersRes.data.users || [];

      setItems(itemsList);
      setLoans(loansList);
      setUsers(usersList);
    } catch (err) {
      setError(
        err.customMessage ||
          "Error al cargar los datos de Coordinación Deportiva.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  // --- MANEJADORES SECCIÓN 1: ALTA Y EDICIÓN DE ÍTEMS ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setItemForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelect = (item) => {
    setError("");
    setEditingItemId(item.id);
    setItemForm({
      codigo: item.codigo || "",
      nombre: item.nombre || "",
      deporte: item.deporte || "",
      estadoFisico: item.estadoFisico || "BUENO",
      cantidadTotal: String(item.cantidadTotal ?? item.disponibles ?? 1),
    });
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setItemForm(INITIAL_ITEM_FORM);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const total = Number(itemForm.cantidadTotal);
    if (
      !itemForm.codigo.trim() ||
      !itemForm.nombre.trim() ||
      !itemForm.deporte.trim()
    ) {
      setError("Código, nombre y disciplina deportiva son obligatorios.");
      return;
    }
    if (!total || total < 1) {
      setError("La cantidad total debe ser mayor o igual a 1.");
      return;
    }

    try {
      setSubmittingItem(true);
      if (editingItemId) {
        await api.patch(`/api/sports/items/${editingItemId}`, {
          nombre: itemForm.nombre.trim(),
          deporte: itemForm.deporte.trim(),
          estadoFisico: itemForm.estadoFisico,
          cantidadTotal: total,
        });
        showFeedback(
          `Artículo "${itemForm.nombre.trim()}" actualizado correctamente.`,
        );
      } else {
        await api.post("/api/sports/items", {
          codigo: itemForm.codigo.trim().toUpperCase(),
          nombre: itemForm.nombre.trim(),
          deporte: itemForm.deporte.trim(),
          estadoFisico: itemForm.estadoFisico,
          cantidadTotal: total,
        });
        showFeedback(
          `Artículo "${itemForm.nombre.trim()}" registrado en el inventario.`,
        );
      }

      setEditingItemId(null);
      setItemForm(INITIAL_ITEM_FORM);
      await fetchAllAdminData();
    } catch (err) {
      setError(
        err.customMessage || "No se pudo guardar el artículo deportivo.",
      );
    } finally {
      setSubmittingItem(false);
    }
  };

  // --- MANEJADORES SECCIÓN 2: RECEPCIÓN DE MATERIAL ---
  const handleReturnFieldChange = (loanId, field, value) => {
    setReturnInputs((prev) => ({
      ...prev,
      [loanId]: {
        estadoDevolucion: prev[loanId]?.estadoDevolucion || "BUENO",
        notas: prev[loanId]?.notas || "",
        [field]: value,
      },
    }));
  };

  const handleReturn = async (loanId) => {
    setError("");
    const currentInput = returnInputs[loanId] || {
      estadoDevolucion: "BUENO",
      notas: "",
    };

    try {
      setProcessingLoanId(loanId);
      await api.patch(`/api/sports/loans/${loanId}/return`, {
        estadoDevolucion: currentInput.estadoDevolucion,
        notas: currentInput.notas.trim() || "Entregado sin observaciones",
      });

      showFeedback(
        `Devolución del préstamo #${loanId} registrada correctamente.`,
      );
      await fetchAllAdminData();
    } catch (err) {
      setError(
        err.customMessage || "No se pudo procesar la recepción del material.",
      );
    } finally {
      setProcessingLoanId(null);
    }
  };

  // --- MANEJADORES SECCIÓN 3: GESTIÓN DE USUARIOS ---
  const handleRoleChange = async (userId, newRole) => {
    setError("");
    try {
      setUpdatingUserId(userId);
      await api.patch(`/api/users/${userId}/role`, { rol: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, rol: newRole } : u)),
      );
      showFeedback(`Rol actualizado a ${newRole}.`);
    } catch (err) {
      setError(
        err.customMessage || "No se pudo actualizar el rol del usuario.",
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleRemoveUser = async (targetUser) => {
    const isSelf = Number(targetUser.id) === Number(currentUser?.id);
    if (isSelf) return;

    const confirmed = window.confirm(
      `¿Seguro que deseas dar de baja o eliminar al usuario "${targetUser.nombre}" (${targetUser.email})?`,
    );
    if (!confirmed) return;

    setError("");
    try {
      setUpdatingUserId(targetUser.id);
      const { data } = await api.delete(`/api/users/${targetUser.id}`);

      if (data?.user && data.user.activo === false) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === targetUser.id ? { ...u, activo: false } : u,
          ),
        );
      } else {
        setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
      }

      showFeedback(
        `Usuario "${targetUser.nombre}" dado de baja correctamente.`,
      );
    } catch (err) {
      setError(
        err.customMessage ||
          "No se pudo dar de baja al usuario. Verifica que no tenga préstamos activos.",
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Filtros locales
  const filteredItems = items.filter((item) => {
    const q = itemSearch.toLowerCase();
    return (
      item.codigo?.toLowerCase().includes(q) ||
      item.nombre?.toLowerCase().includes(q) ||
      item.deporte?.toLowerCase().includes(q)
    );
  });

  const activeLoans = loans.filter((l) => l.estatus === "ACTIVO");

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase();
    return (
      u.nombre?.toLowerCase().includes(q) ||
      u.matricula?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  const formatDateTime = (isoString) => {
    if (!isoString) return "Reciente";
    return new Date(isoString).toLocaleString("es-MX", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      <Navbar />

      <main className="page-container">
        <div className="page-header-row">
          <div>
            <span className="section-kicker">
              Panel de Coordinación Deportiva
            </span>
            <h1>Administración de recursos</h1>
            <p className="page-header-sub">
              Gestiona inventario, recepción de devoluciones y permisos de
              usuarios UTR.
            </p>
          </div>
        </div>

        {successMsg && (
          <div className="alert-success" style={{ marginBottom: "1rem" }}>
            {successMsg}
          </div>
        )}
        {error && (
          <div className="alert-error" style={{ marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {/* Navegación de 3 Pestañas (Pantalla B4) */}
        <div className="admin-tabs-row">
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === "ITEMS" ? "active" : ""}`}
            onClick={() => setActiveTab("ITEMS")}
          >
            <span>1. Inventario y Alta</span>
            <span className="tab-count-pill">{items.length}</span>
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === "RETURNS" ? "active" : ""}`}
            onClick={() => setActiveTab("RETURNS")}
          >
            <span>2. Recepción de Material</span>
            <span className="tab-count-pill">{activeLoans.length}</span>
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === "USERS" ? "active" : ""}`}
            onClick={() => setActiveTab("USERS")}
          >
            <span>3. Gestión de Usuarios</span>
            <span className="tab-count-pill">{users.length}</span>
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
            Cargando datos administrativos...
          </p>
        ) : null}

        {/* SECCIÓN B4.1: ALTA Y EDICIÓN DE ÍTEMS */}
        {!loading && activeTab === "ITEMS" && (
          <section className="admin-split-layout">
            <div
              className={`admin-form-card ${editingItemId ? "editing" : ""}`}
            >
              <span className="section-kicker">
                {editingItemId
                  ? `Editando ítem #${editingItemId}`
                  : "Nuevo / Edición"}
              </span>
              <h2>Datos del ítem</h2>

              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="codigo">Código</label>
                  <input
                    id="codigo"
                    type="text"
                    name="codigo"
                    placeholder="Ej. DEP-13"
                    value={itemForm.codigo}
                    onChange={handleChange}
                    disabled={Boolean(editingItemId)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="nombre">Nombre</label>
                  <input
                    id="nombre"
                    type="text"
                    name="nombre"
                    placeholder="Ej. Balón medicinal"
                    value={itemForm.nombre}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="deporte">Deporte / Disciplina</label>
                  <input
                    id="deporte"
                    type="text"
                    name="deporte"
                    placeholder="Ej. Fútbol, Básquetbol, Atletismo"
                    value={itemForm.deporte}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="estadoFisico">Estado Físico</label>
                  <select
                    id="estadoFisico"
                    name="estadoFisico"
                    className="admin-select"
                    value={itemForm.estadoFisico}
                    onChange={handleChange}
                  >
                    <option value="NUEVO">NUEVO</option>
                    <option value="BUENO">BUENO</option>
                    <option value="DESGASTADO">DESGASTADO</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="cantidadTotal">Cantidad Total</label>
                  <input
                    id="cantidadTotal"
                    type="number"
                    name="cantidadTotal"
                    min="1"
                    value={itemForm.cantidadTotal}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-form-actions">
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={submittingItem}
                  >
                    {submittingItem
                      ? "Guardando..."
                      : editingItemId
                        ? "Actualizar Ítem"
                        : "Guardar Ítem"}
                  </button>

                  {editingItemId && (
                    <button
                      type="button"
                      className="btn-cancel-edit"
                      onClick={handleCancelEdit}
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-table-card">
              <div className="admin-table-header">
                <div>
                  <h2>Ítems existentes</h2>
                  <p className="admin-table-sub">
                    {filteredItems.length} artículos registrados
                  </p>
                </div>

                <input
                  type="text"
                  className="search-input"
                  placeholder="Buscar por código o nombre..."
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                />
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Artículo / Deporte</th>
                      <th>Estado Físico</th>
                      <th>Disponibles</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const statusClass = (
                        item.estadoFisico || "BUENO"
                      ).toLowerCase();
                      return (
                        <tr key={item.id}>
                          <td className="code-mono">{item.codigo}</td>
                          <td>
                            <span className="cell-primary">{item.nombre}</span>
                            <span className="cell-secondary">
                              {item.deporte}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${statusClass}`}>
                              {item.estadoFisico || "BUENO"}
                            </span>
                          </td>
                          <td>
                            <strong>
                              {item.disponibles}
                              {item.cantidadTotal != null
                                ? ` / ${item.cantidadTotal}`
                                : ""}
                            </strong>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-table-edit"
                              onClick={() => handleSelect(item)}
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* SECCIÓN B4.2: RECEPCIÓN DE MATERIAL */}
        {!loading && activeTab === "RETURNS" && (
          <section className="admin-table-card">
            <div className="admin-table-header">
              <div>
                <h2>Préstamos activos de estudiantes</h2>
                <p className="admin-table-sub">
                  Confirma condición física y registra la devolución del
                  material.
                </p>
              </div>
              <span className="pending-counter-pill">
                {activeLoans.length} por recibir
              </span>
            </div>

            {activeLoans.length === 0 ? (
              <p
                style={{
                  textAlign: "center",
                  padding: "3rem",
                  color: "#64748b",
                }}
              >
                No hay préstamos activos pendientes de devolución.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Estudiante</th>
                      <th>Artículo / Cantidad</th>
                      <th>Cancha / Actividad</th>
                      <th>Estado de Devolución</th>
                      <th>Notas / Observaciones</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeLoans.map((loan) => {
                      const id = loan.loanId ?? loan.id;
                      const itemName =
                        typeof loan.item === "object"
                          ? loan.item?.nombre
                          : loan.item;
                      const userName =
                        typeof loan.usuario === "object"
                          ? loan.usuario?.nombre
                          : loan.usuario;
                      const rowState = returnInputs[id] || {
                        estadoDevolucion: "BUENO",
                        notas: "",
                      };

                      return (
                        <tr key={id}>
                          <td>
                            <span className="cell-primary">
                              {userName || "Estudiante UTR"}
                            </span>
                            <span className="cell-secondary">Folio #{id}</span>
                          </td>
                          <td>
                            <span className="cell-primary">
                              {itemName} (x{loan.cantidad})
                            </span>
                            <span className="cell-secondary">
                              {formatDateTime(loan.horaSalida)}
                            </span>
                          </td>
                          <td>{loan.canchaOActividad || "Campus UTR"}</td>
                          <td>
                            <select
                              className={`return-select ${
                                rowState.estadoDevolucion === "DANADO"
                                  ? "damaged"
                                  : ""
                              }`}
                              value={rowState.estadoDevolucion}
                              onChange={(e) =>
                                handleReturnFieldChange(
                                  id,
                                  "estadoDevolucion",
                                  e.target.value,
                                )
                              }
                            >
                              <option value="BUENO">BUENO</option>
                              <option value="DANADO">DAÑADO</option>
                            </select>
                          </td>
                          <td>
                            <input
                              type="text"
                              className="return-notes-input"
                              placeholder="Sin observaciones"
                              value={rowState.notas}
                              onChange={(e) =>
                                handleReturnFieldChange(
                                  id,
                                  "notas",
                                  e.target.value,
                                )
                              }
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-receive"
                              disabled={processingLoanId === id}
                              onClick={() => handleReturn(id)}
                            >
                              {processingLoanId === id
                                ? "Procesando..."
                                : "Recibir Material"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* SECCIÓN B4.3: GESTIÓN DE USUARIOS */}
        {!loading && activeTab === "USERS" && (
          <section className="admin-table-card">
            <div className="admin-table-header">
              <div>
                <h2>Usuarios registrados · {filteredUsers.length}</h2>
                <p className="admin-table-sub">
                  Busca por Nombre o Matrícula y gestiona los permisos o bajas
                  en UTR.
                </p>
              </div>

              <input
                type="text"
                className="search-input"
                placeholder="Nombre o Matrícula..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Matrícula</th>
                    <th>Email</th>
                    <th>Estatus</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isSelf = Number(u.id) === Number(currentUser?.id);
                    return (
                      <tr key={u.id}>
                        <td>
                          <span className="cell-primary">
                            {u.nombre} {isSelf ? "(Tú)" : ""}
                          </span>
                        </td>
                        <td className="code-mono">{u.matricula || "—"}</td>
                        <td>{u.email}</td>
                        <td>
                          <span
                            className={`user-active-badge ${
                              u.activo === false ? "inactive" : ""
                            }`}
                          >
                            ● {u.activo === false ? "Inactivo" : "Activo"}
                          </span>
                        </td>
                        <td>
                          <select
                            className={`role-select ${u.rol === "ADMIN" ? "admin" : ""}`}
                            value={u.rol}
                            disabled={updatingUserId === u.id || isSelf}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value)
                            }
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-user-danger"
                            disabled={updatingUserId === u.id || isSelf}
                            onClick={() => handleRemoveUser(u)}
                          >
                            {updatingUserId === u.id
                              ? "Procesando..."
                              : "Dar de baja"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default AdminPanelPage;
