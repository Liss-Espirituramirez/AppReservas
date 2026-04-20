import { useState, useEffect, createContext, useContext } from "react";

const API = "/api";
async function apiFetch(endpoint, options = {}, token = null) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${API}${endpoint}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Error en la solicitud");
    return data;
}

const AuthCtx = createContext(null);
function useAuth() { return useContext(AuthCtx); }
function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        try { return JSON.parse(localStorage.getItem("stayhub_user") || "null"); } catch { return null; }
    });
    const token = usuario?.token || null;
    const login = (data) => { setUsuario(data); localStorage.setItem("stayhub_user", JSON.stringify(data)); };
    const logout = () => { setUsuario(null); localStorage.removeItem("stayhub_user"); };
    return <AuthCtx.Provider value={{ usuario, token, login, logout }}>{children}</AuthCtx.Provider>;
}

function Spinner() {
    return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "4rem" }}>
            <div style={{ width: 40, height: 40, border: "3px solid #e5e7eb", borderTopColor: "#ff5a5f", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
        </div>
    );
}

function Alert({ tipo, mensaje, onClose }) {
    if (!mensaje) return null;
    const estilos = {
        error: { background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" },
        exito: { background: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0" }
    };
    return (
        <div style={{ ...estilos[tipo], padding: "0.75rem 1rem", borderRadius: 8, fontSize: "0.88rem", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <span>{mensaje}</span>
            {onClose && <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem", color: "inherit" }}>×</button>}
        </div>
    );
}

function Estrellas({ valor, onChange }) {
    return (
        <div style={{ display: "flex", gap: 2 }}>
            {[1, 2, 3, 4, 5].map(n => (
                <span key={n} onClick={() => onChange && onChange(n)}
                    style={{ fontSize: "1.2rem", color: n <= valor ? "#f59e0b" : "#d1d5db", cursor: onChange ? "pointer" : "default" }}>★</span>
            ))}
        </div>
    );
}

function Badge({ texto, color }) {
    const colores = { verde: "#166534", rojo: "#dc2626", azul: "#1e40af" };
    const fondos = { verde: "#dcfce7", rojo: "#fee2e2", azul: "#dbeafe" };
    return <span style={{ background: fondos[color] || "#f3f4f6", color: colores[color] || "#374151", padding: "0.2rem 0.7rem", borderRadius: 100, fontSize: "0.75rem", fontWeight: 700 }}>{texto}</span>;
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function PaginaAuth({ onNavegar }) {
    const { login } = useAuth();
    const [modo, setModo] = useState("login");
    const [form, setForm] = useState({ nombreCompleto: "", email: "", contrasena: "", esHost: false });
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");

    const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

    const enviar = async e => {
        e.preventDefault(); setCargando(true); setError(""); setExito("");
        try {
            if (modo === "login") {
                const data = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email: form.email, contrasena: form.contrasena }) });
                login({ ...data }); onNavegar("inicio");
            } else {
                await apiFetch("/auth/registro", { method: "POST", body: JSON.stringify(form) });
                setExito("¡Registro exitoso! Revisa tu correo para confirmar."); setModo("login");
            }
        } catch (err) { setError(err.message); } finally { setCargando(false); }
    };

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#fff1f2,#fef3c7)", padding: "1rem" }}>
            <div style={{ background: "white", borderRadius: 20, padding: "2.5rem", width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.1)" }}>
                <div style={{ textAlign: "center", fontSize: "2.5rem", marginBottom: "0.5rem" }}>🏠</div>
                <h1 style={{ textAlign: "center", fontSize: "1.5rem", marginBottom: "0.25rem", color: "#111" }}>StayHub</h1>
                <p style={{ textAlign: "center", color: "#6b7280", fontSize: "0.9rem", marginBottom: "1.5rem" }}>{modo === "login" ? "Bienvenido de vuelta" : "Crea tu cuenta"}</p>
                <Alert tipo="error" mensaje={error} onClose={() => setError("")} />
                <Alert tipo="exito" mensaje={exito} onClose={() => setExito("")} />
                <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                    {modo === "registro" && <Campo label="Nombre completo" name="nombreCompleto" value={form.nombreCompleto} onChange={cambiar} placeholder="Juan Pérez" />}
                    <Campo label="Correo electrónico" name="email" type="email" value={form.email} onChange={cambiar} placeholder="tu@email.com" />
                    <Campo label="Contraseña" name="contrasena" type="password" value={form.contrasena} onChange={cambiar} placeholder="Mínimo 6 caracteres" />
                    {modo === "registro" && (
                        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.9rem" }}>
                            <input type="checkbox" name="esHost" checked={form.esHost} onChange={cambiar} />
                            Quiero publicar propiedades (Host)
                        </label>
                    )}
                    <button type="submit" disabled={cargando} style={btnPrimario}>
                        {cargando ? "Procesando..." : modo === "login" ? "Iniciar sesión" : "Registrarme"}
                    </button>
                </form>
                <p style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.88rem", color: "#6b7280" }}>
                    {modo === "login" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
                    <button onClick={() => { setModo(modo === "login" ? "registro" : "login"); setError(""); setExito(""); }}
                        style={{ background: "none", border: "none", color: "#ff5a5f", cursor: "pointer", fontWeight: 600, fontSize: "0.88rem" }}>
                        {modo === "login" ? "Regístrate" : "Inicia sesión"}
                    </button>
                </p>
            </div>
        </div>
    );
}

function Campo({ label, name, type = "text", value, onChange, placeholder }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#374151" }}>{label}</label>
            <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required
                style={{ padding: "0.65rem 0.9rem", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: "0.92rem", outline: "none", fontFamily: "inherit" }} />
        </div>
    );
}

// ─── INICIO / BUSCADOR ────────────────────────────────────────────────────────
function PaginaInicio({ onNavegar }) {
    const { token } = useAuth();
    const [filtros, setFiltros] = useState({ ubicacion: "", fechaEntrada: "", fechaSalida: "", capacidad: "", precioMax: "" });
    const [propiedades, setPropiedades] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [buscado, setBuscado] = useState(false);

    const cambiar = e => setFiltros(f => ({ ...f, [e.target.name]: e.target.value }));

    const buscar = async e => {
        e.preventDefault();
        if (!filtros.fechaEntrada || !filtros.fechaSalida) { setError("Las fechas son obligatorias."); return; }
        setCargando(true); setError("");
        try {
            const p = new URLSearchParams();
            if (filtros.ubicacion) p.append("Ubicacion", filtros.ubicacion);
            p.append("FechaEntrada", filtros.fechaEntrada);
            p.append("FechaSalida", filtros.fechaSalida);
            if (filtros.capacidad) p.append("Capacidad", filtros.capacidad);
            if (filtros.precioMax) p.append("PrecioMax", filtros.precioMax);
            const data = await apiFetch(`/propiedades/buscar?${p}`, {}, token);
            setPropiedades(data); setBuscado(true);
        } catch (err) { setError(err.message); } finally { setCargando(false); }
    };

    return (
        <div>
            {/* HERO */}
            <div style={{ background: "linear-gradient(135deg,#ff5a5f,#ff8a80)", padding: "4rem 2rem 3rem", color: "white", textAlign: "center" }}>
                <h1 style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: "0.5rem" }}>Encuentra tu alojamiento ideal</h1>
                <p style={{ opacity: 0.9, marginBottom: "2rem", fontSize: "1.05rem" }}>Propiedades únicas en todo el mundo</p>
                <form onSubmit={buscar} style={{ background: "white", borderRadius: 12, padding: "1rem", display: "flex", flexWrap: "wrap", gap: "0.5rem", maxWidth: 960, margin: "0 auto", boxShadow: "0 8px 32px rgba(0,0,0,0.15)" }}>
                    {[
                        { icon: "📍", name: "ubicacion", placeholder: "¿A dónde vas?", type: "text" },
                        { icon: "📅", name: "fechaEntrada", placeholder: "Entrada", type: "date" },
                        { icon: "📅", name: "fechaSalida", placeholder: "Salida", type: "date" },
                        { icon: "👥", name: "capacidad", placeholder: "Huéspedes", type: "number" },
                        { icon: "💰", name: "precioMax", placeholder: "Precio máx.", type: "number" },
                    ].map(f => (
                        <div key={f.name} style={{ display: "flex", alignItems: "center", gap: "0.4rem", flex: 1, minWidth: 140, borderRight: "1px solid #e5e7eb", paddingRight: "0.5rem" }}>
                            <span>{f.icon}</span>
                            <input type={f.type} name={f.name} value={filtros[f.name]} onChange={cambiar} placeholder={f.placeholder}
                                style={{ border: "none", outline: "none", width: "100%", fontSize: "0.88rem", color: "#111", fontFamily: "inherit" }} />
                        </div>
                    ))}
                    <button type="submit" style={btnPrimario}>Buscar</button>
                </form>
            </div>

            {/* RESULTADOS */}
            <div style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem" }}>
                <Alert tipo="error" mensaje={error} onClose={() => setError("")} />
                {cargando && <Spinner />}
                {buscado && !cargando && (
                    <>
                        <h2 style={{ fontSize: "1.2rem", marginBottom: "1.25rem", color: "#111" }}>{propiedades.length} propiedades disponibles</h2>
                        {propiedades.length === 0
                            ? <div style={vacioCss}>No hay propiedades disponibles para esas fechas.</div>
                            : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "1.5rem" }}>
                                {propiedades.map(p => <TarjetaPropiedad key={p.id} propiedad={p} onClick={() => onNavegar("propiedad", { id: p.id, fechas: { entrada: filtros.fechaEntrada, salida: filtros.fechaSalida } })} />)}
                            </div>
                        }
                    </>
                )}
                {!buscado && !cargando && (
                    <div style={{ textAlign: "center", padding: "5rem 2rem", color: "#9ca3af" }}>
                        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🔍</div>
                        <p>Ingresa un destino y fechas para buscar propiedades</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function TarjetaPropiedad({ propiedad, onClick }) {
    return (
        <div onClick={onClick} style={{ background: "white", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.08)", cursor: "pointer", transition: "transform 0.2s,box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,0.14)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 16px rgba(0,0,0,0.08)"; }}>
            <div style={{ height: 180, background: "linear-gradient(135deg,#ffe0b2,#ffccbc)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "4rem" }}>🏠</div>
            <div style={{ padding: "1rem" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.3rem", color: "#111" }}>{propiedad.titulo}</h3>
                <p style={{ fontSize: "0.83rem", color: "#6b7280", marginBottom: "0.3rem" }}>📍 {propiedad.ubicacion}</p>
                <p style={{ fontSize: "0.82rem", color: "#9ca3af", marginBottom: "0.75rem" }}>{propiedad.descripcion?.substring(0, 90)}...</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div><Estrellas valor={Math.round(propiedad.promedioCalificacion)} /><span style={{ fontSize: "0.75rem", color: "#9ca3af" }}>({propiedad.totalResenas})</span></div>
                    <div><strong style={{ fontSize: "1rem" }}>${propiedad.precioPorNoche}</strong><span style={{ fontSize: "0.8rem", color: "#6b7280" }}>/noche</span></div>
                </div>
                <p style={{ fontSize: "0.77rem", color: "#9ca3af", marginTop: "0.5rem" }}>👤 {propiedad.nombreHost} · 👥 hasta {propiedad.capacidad}</p>
            </div>
        </div>
    );
}

// ─── DETALLE PROPIEDAD ────────────────────────────────────────────────────────
function PaginaPropiedad({ propiedadId, fechasIniciales, onNavegar }) {
    const { token } = useAuth();
    const [propiedad, setPropiedad] = useState(null);
    const [resenas, setResenas] = useState([]);
    const [form, setForm] = useState({ fechaEntrada: fechasIniciales?.entrada || "", fechaSalida: fechasIniciales?.salida || "" });
    const [cargando, setCargando] = useState(true);
    const [reservando, setReservando] = useState(false);
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");

    useEffect(() => {
        const cargar = async () => {
            try {
                const [prop, res] = await Promise.all([
                    apiFetch(`/propiedades/${propiedadId}`, {}, token),
                    apiFetch(`/resenas/propiedad/${propiedadId}`, {}, token)
                ]);
                setPropiedad(prop); setResenas(res);
            } catch { setError("Error al cargar la propiedad."); }
            finally { setCargando(false); }
        };
        cargar();
    }, [propiedadId, token]);

    const reservar = async e => {
        e.preventDefault(); if (!token) { onNavegar("auth"); return; }
        setReservando(true); setError(""); setExito("");
        try {
            await apiFetch("/reservas", { method: "POST", body: JSON.stringify({ propiedadId, fechaEntrada: form.fechaEntrada, fechaSalida: form.fechaSalida }) }, token);
            setExito("¡Reserva confirmada! Revisa Mis Reservas.");
        } catch (err) { setError(err.message); } finally { setReservando(false); }
    };

    const noches = form.fechaEntrada && form.fechaSalida ? Math.max(0, (new Date(form.fechaSalida) - new Date(form.fechaEntrada)) / 86400000) : 0;

    if (cargando) return <Spinner />;
    if (!propiedad) return <div style={{ padding: "2rem" }}><Alert tipo="error" mensaje={error} /></div>;

    return (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem" }}>
            <button onClick={() => onNavegar("inicio")} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280", fontSize: "0.9rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>← Volver</button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "3rem", alignItems: "start" }}>
                <div>
                    <div style={{ height: 300, background: "linear-gradient(135deg,#ffe0b2,#ffccbc)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "6rem", marginBottom: "1.5rem" }}>🏠</div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "0.5rem" }}>{propiedad.titulo}</h1>
                    <p style={{ color: "#6b7280", marginBottom: "0.5rem" }}>📍 {propiedad.ubicacion}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                        <Estrellas valor={Math.round(propiedad.promedioCalificacion)} />
                        <span style={{ fontSize: "0.88rem", color: "#6b7280" }}>{propiedad.promedioCalificacion?.toFixed(1)} · {propiedad.totalResenas} reseñas · {propiedad.capacidad} personas máx.</span>
                    </div>
                    <p style={{ fontSize: "0.9rem", color: "#6b7280", marginBottom: "1.5rem" }}>Host: <strong>{propiedad.nombreHost}</strong></p>
                    <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", marginBottom: "1.5rem" }} />
                    <h3 style={{ marginBottom: "0.75rem" }}>Descripción</h3>
                    <p style={{ color: "#374151", lineHeight: 1.7, marginBottom: "1.5rem" }}>{propiedad.descripcion}</p>
                    <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", marginBottom: "1.5rem" }} />
                    <h3 style={{ marginBottom: "1rem" }}>Reseñas ({resenas.length})</h3>
                    {resenas.length === 0
                        ? <p style={{ color: "#9ca3af" }}>Sin reseñas aún.</p>
                        : resenas.map(r => (
                            <div key={r.id} style={{ background: "#f9fafb", borderRadius: 10, padding: "1rem", marginBottom: "0.75rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                                    <strong style={{ fontSize: "0.9rem" }}>{r.nombreAutor}</strong>
                                    <Estrellas valor={r.calificacion} />
                                </div>
                                <p style={{ fontSize: "0.88rem", color: "#374151" }}>{r.comentario}</p>
                                <small style={{ color: "#9ca3af" }}>{new Date(r.fechaCreacion).toLocaleDateString("es-ES")}</small>
                            </div>
                        ))
                    }
                </div>
                {/* CARD RESERVA */}
                <div style={{ background: "white", border: "1.5px solid #e5e7eb", borderRadius: 16, padding: "1.5rem", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", position: "sticky", top: 90 }}>
                    <p style={{ fontSize: "1.2rem", marginBottom: "1rem" }}><strong style={{ fontSize: "1.5rem" }}>${propiedad.precioPorNoche}</strong> / noche</p>
                    <form onSubmit={reservar} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        <Campo label="Fecha de entrada" name="fechaEntrada" type="date" value={form.fechaEntrada} onChange={e => setForm(f => ({ ...f, fechaEntrada: e.target.value }))} />
                        <Campo label="Fecha de salida" name="fechaSalida" type="date" value={form.fechaSalida} onChange={e => setForm(f => ({ ...f, fechaSalida: e.target.value }))} />
                        {noches > 0 && (
                            <div style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 0", borderTop: "1px solid #e5e7eb", fontSize: "0.9rem" }}>
                                <span>${propiedad.precioPorNoche} × {noches} noches</span>
                                <strong>${(propiedad.precioPorNoche * noches).toFixed(2)}</strong>
                            </div>
                        )}
                        <Alert tipo="error" mensaje={error} onClose={() => setError("")} />
                        <Alert tipo="exito" mensaje={exito} onClose={() => setExito("")} />
                        <button type="submit" style={btnPrimario} disabled={reservando}>
                            {reservando ? "Reservando..." : token ? "Reservar ahora" : "Inicia sesión para reservar"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

// ─── MIS RESERVAS ─────────────────────────────────────────────────────────────
function PaginaMisReservas() {
    const { token } = useAuth();
    const [reservas, setReservas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");
    const [resenaModal, setResenaModal] = useState(null);

    useEffect(() => {
        const cargar = async () => {
            try { const d = await apiFetch("/reservas/mis-reservas", {}, token); setReservas(d); }
            catch (err) { setError(err.message); } finally { setCargando(false); }
        };
        cargar();
    }, [token]);

    const recargar = async () => {
        setCargando(true);
        try { const d = await apiFetch("/reservas/mis-reservas", {}, token); setReservas(d); }
        catch (err) { setError(err.message); } finally { setCargando(false); }
    };

    const cancelar = async id => {
        if (!confirm("¿Cancelar esta reserva?")) return;
        try { await apiFetch(`/reservas/${id}/cancelar`, { method: "POST" }, token); setExito("Reserva cancelada."); recargar(); }
        catch (err) { setError(err.message); }
    };

    const estadoBadge = e => ({ Confirmada: ["Confirmada", "verde"], Cancelada: ["Cancelada", "rojo"], Completada: ["Completada", "azul"] }[e] || [e, "gris"]);

    if (cargando) return <Spinner />;
    return (
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "2rem" }}>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "1.5rem" }}>Mis Reservas</h1>
            <Alert tipo="error" mensaje={error} onClose={() => setError("")} />
            <Alert tipo="exito" mensaje={exito} onClose={() => setExito("")} />
            {reservas.length === 0
                ? <div style={vacioCss}>No tienes reservas aún.</div>
                : <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {reservas.map(r => {
                        const [txt, col] = estadoBadge(r.estadoNombre);
                        return (
                            <div key={r.id} style={{ background: "white", borderRadius: 14, padding: "1.25rem 1.5rem", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                                    <h3 style={{ fontWeight: 700 }}>{r.tituloPropiedad}</h3>
                                    <Badge texto={txt} color={col} />
                                </div>
                                <p style={{ color: "#6b7280", fontSize: "0.88rem", marginBottom: "0.3rem" }}>📍 {r.ubicacionPropiedad}</p>
                                <p style={{ color: "#6b7280", fontSize: "0.88rem", marginBottom: "0.3rem" }}>📅 {new Date(r.fechaEntrada).toLocaleDateString("es-ES")} → {new Date(r.fechaSalida).toLocaleDateString("es-ES")}</p>
                                <p style={{ color: "#111", fontSize: "0.9rem", marginBottom: "0.75rem" }}>💰 Total: <strong>${r.precioTotal?.toFixed(2)}</strong></p>
                                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                                    {r.estadoNombre === "Confirmada" && <button style={btnPeligro} onClick={() => cancelar(r.id)}>Cancelar</button>}
                                    {r.estadoNombre === "Completada" && !r.tieneResena && <button style={btnSecundario} onClick={() => setResenaModal(r)}>Dejar reseña</button>}
                                    {r.tieneResena && <Badge texto="Reseña enviada ✓" color="azul" />}
                                </div>
                            </div>
                        );
                    })}
                </div>
            }
            {resenaModal && <ModalResena reserva={resenaModal} onCerrar={() => setResenaModal(null)} onExito={() => { setResenaModal(null); setExito("¡Reseña enviada!"); recargar(); }} />}
        </div>
    );
}

function ModalResena({ reserva, onCerrar, onExito }) {
    const { token } = useAuth();
    const [form, setForm] = useState({ calificacion: 5, comentario: "" });
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    const enviar = async e => {
        e.preventDefault(); setCargando(true);
        try { await apiFetch("/resenas", { method: "POST", body: JSON.stringify({ reservaId: reserva.id, ...form }) }, token); onExito(); }
        catch (err) { setError(err.message); } finally { setCargando(false); }
    };

    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem" }}>
            <div style={{ background: "white", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 480, boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}>
                <h3 style={{ marginBottom: "1.25rem" }}>Reseña para {reserva.tituloPropiedad}</h3>
                <Alert tipo="error" mensaje={error} />
                <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div><label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Calificación</label>
                        <Estrellas valor={form.calificacion} onChange={v => setForm(f => ({ ...f, calificacion: v }))} /></div>
                    <div><label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Comentario</label>
                        <textarea value={form.comentario} onChange={e => setForm(f => ({ ...f, comentario: e.target.value }))} required minLength={10} rows={4} placeholder="Comparte tu experiencia..."
                            style={{ width: "100%", padding: "0.65rem", border: "1.5px solid #e5e7eb", borderRadius: 8, fontFamily: "inherit", fontSize: "0.92rem", resize: "vertical", boxSizing: "border-box" }} /></div>
                    <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                        <button type="button" style={btnSecundario} onClick={onCerrar}>Cancelar</button>
                        <button type="submit" style={btnPrimario} disabled={cargando}>{cargando ? "Enviando..." : "Enviar reseña"}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── PANEL HOST ───────────────────────────────────────────────────────────────
function PaginaHost() {
    const { token } = useAuth();
    const [pestana, setPestana] = useState("propiedades");
    const [propiedades, setPropiedades] = useState([]);
    const [reservas, setReservas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [exito, setExito] = useState("");
    const [modalPropiedad, setModalPropiedad] = useState(null);

    const cargarProps = async () => { setCargando(true); try { const d = await apiFetch("/propiedades/mis-propiedades", {}, token); setPropiedades(d); } catch (err) { setError(err.message); } finally { setCargando(false); } };
    const cargarReservas = async () => { setCargando(true); try { const d = await apiFetch("/reservas/reservas-propiedades", {}, token); setReservas(d); } catch (err) { setError(err.message); } finally { setCargando(false); } };

    useEffect(() => {
        const cargarPropsEffect = async () => {
            setCargando(true);
            try { const d = await apiFetch("/propiedades/mis-propiedades", {}, token); setPropiedades(d); }
            catch (err) { setError(err.message); }
            finally { setCargando(false); }
        };

        const cargarReservasEffect = async () => {
            setCargando(true);
            try { const d = await apiFetch("/reservas/reservas-propiedades", {}, token); setReservas(d); }
            catch (err) { setError(err.message); }
            finally { setCargando(false); }
        };

        if (pestana === "propiedades") cargarPropsEffect();
        else cargarReservasEffect();

    }, [pestana, token]);

    const eliminar = async id => { if (!confirm("¿Eliminar?")) return; try { await apiFetch(`/propiedades/${id}`, { method: "DELETE" }, token); setExito("Eliminada."); cargarProps(); } catch (err) { setError(err.message); } };
    const completar = async id => { try { await apiFetch(`/reservas/${id}/completar`, { method: "POST" }, token); setExito("Completada."); cargarReservas(); } catch (err) { setError(err.message); } };
    const estadoBadge = e => ({ Confirmada: ["Confirmada", "verde"], Cancelada: ["Cancelada", "rojo"], Completada: ["Completada", "azul"] }[e] || [e, "gris"]);

    return (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "2rem" }}>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "1.5rem" }}>Panel de Host</h1>
            <Alert tipo="error" mensaje={error} onClose={() => setError("")} />
            <Alert tipo="exito" mensaje={exito} onClose={() => setExito("")} />
            <div style={{ display: "flex", gap: "0.5rem", borderBottom: "2px solid #e5e7eb", marginBottom: "1.5rem" }}>
                {[["propiedades", "🏠 Mis Propiedades"], ["reservas", "📋 Reservas"]].map(([k, label]) => (
                    <button key={k} onClick={() => setPestana(k)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: "0.75rem 1rem", fontWeight: 600, fontSize: "0.95rem", color: pestana === k ? "#ff5a5f" : "#6b7280", borderBottom: pestana === k ? "2px solid #ff5a5f" : "2px solid transparent", marginBottom: -2, fontFamily: "inherit" }}>
                        {label}
                    </button>
                ))}
            </div>

            {pestana === "propiedades" && (
                <div>
                    <button style={{ ...btnPrimario, marginBottom: "1.25rem" }} onClick={() => setModalPropiedad({})}>+ Nueva propiedad</button>
                    {cargando ? <Spinner /> : propiedades.length === 0 ? <div style={vacioCss}>No tienes propiedades aún.</div>
                        : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "1.25rem" }}>
                            {propiedades.map(p => (
                                <div key={p.id} style={{ background: "white", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                                    <div style={{ height: 140, background: "linear-gradient(135deg,#ffe0b2,#ffccbc)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>🏠</div>
                                    <div style={{ padding: "1rem" }}>
                                        <h3 style={{ fontWeight: 700, marginBottom: "0.3rem" }}>{p.titulo}</h3>
                                        <p style={{ color: "#6b7280", fontSize: "0.85rem", marginBottom: "0.25rem" }}>📍 {p.ubicacion}</p>
                                        <p style={{ color: "#6b7280", fontSize: "0.85rem", marginBottom: "0.75rem" }}>💰 ${p.precioPorNoche}/noche · 👥 {p.capacidad} personas</p>
                                        <Estrellas valor={Math.round(p.promedioCalificacion)} />
                                        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
                                            <button style={{ ...btnSecundario, fontSize: "0.82rem", padding: "0.35rem 0.75rem" }} onClick={() => setModalPropiedad(p)}>Editar</button>
                                            <button style={{ ...btnPeligro, fontSize: "0.82rem", padding: "0.35rem 0.75rem" }} onClick={() => eliminar(p.id)}>Eliminar</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>}
                </div>
            )}

            {pestana === "reservas" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {cargando ? <Spinner /> : reservas.length === 0 ? <div style={vacioCss}>No hay reservas en tus propiedades.</div>
                        : reservas.map(r => {
                            const [txt, col] = estadoBadge(r.estadoNombre);
                            return (
                                <div key={r.id} style={{ background: "white", borderRadius: 14, padding: "1.25rem 1.5rem", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                                        <h3 style={{ fontWeight: 700 }}>{r.tituloPropiedad}</h3>
                                        <Badge texto={txt} color={col} />
                                    </div>
                                    <p style={{ color: "#6b7280", fontSize: "0.88rem" }}>👤 Guest: {r.nombreGuest}</p>
                                    <p style={{ color: "#6b7280", fontSize: "0.88rem" }}>📅 {new Date(r.fechaEntrada).toLocaleDateString("es-ES")} → {new Date(r.fechaSalida).toLocaleDateString("es-ES")}</p>
                                    <p style={{ color: "#111", fontSize: "0.9rem", marginBottom: "0.75rem" }}>💰 ${r.precioTotal?.toFixed(2)}</p>
                                    {r.estadoNombre === "Confirmada" && new Date(r.fechaSalida) <= new Date() &&
                                        <button style={{ ...btnPrimario, fontSize: "0.82rem", padding: "0.4rem 0.9rem" }} onClick={() => completar(r.id)}>Marcar como completada</button>}
                                </div>
                            );
                        })}
                </div>
            )}

            {modalPropiedad !== null && <ModalPropiedad propiedad={modalPropiedad} onCerrar={() => setModalPropiedad(null)} onExito={() => { setModalPropiedad(null); setExito("Guardada."); cargarProps(); }} />}
        </div>
    );
}

function ModalPropiedad({ propiedad, onCerrar, onExito }) {
    const { token } = useAuth();
    const esEdicion = !!propiedad?.id;
    const [form, setForm] = useState({ titulo: propiedad?.titulo || "", descripcion: propiedad?.descripcion || "", ubicacion: propiedad?.ubicacion || "", precioPorNoche: propiedad?.precioPorNoche || "", capacidad: propiedad?.capacidad || "" });
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const enviar = async e => {
        e.preventDefault(); setCargando(true);
        try {
            if (esEdicion) await apiFetch(`/propiedades/${propiedad.id}`, { method: "PATCH", body: JSON.stringify(form) }, token);
            else await apiFetch("/propiedades", { method: "POST", body: JSON.stringify(form) }, token);
            onExito();
        } catch (err) { setError(err.message); } finally { setCargando(false); }
    };

    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem" }}>
            <div style={{ background: "white", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}>
                <h3 style={{ marginBottom: "1.25rem" }}>{esEdicion ? "Editar propiedad" : "Nueva propiedad"}</h3>
                <Alert tipo="error" mensaje={error} />
                <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                    <Campo label="Título" name="titulo" value={form.titulo} onChange={cambiar} placeholder="Casa en la playa" />
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                        <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#374151" }}>Descripción</label>
                        <textarea name="descripcion" value={form.descripcion} onChange={cambiar} required rows={3} placeholder="Descripción de la propiedad..."
                            style={{ padding: "0.65rem 0.9rem", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: "0.92rem", fontFamily: "inherit", resize: "vertical" }} />
                    </div>
                    <Campo label="Ubicación" name="ubicacion" value={form.ubicacion} onChange={cambiar} placeholder="Ciudad, País" />
                    <Campo label="Precio por noche ($)" name="precioPorNoche" type="number" value={form.precioPorNoche} onChange={cambiar} placeholder="100" />
                    <Campo label="Capacidad (personas)" name="capacidad" type="number" value={form.capacidad} onChange={cambiar} placeholder="4" />
                    <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                        <button type="button" style={btnSecundario} onClick={onCerrar}>Cancelar</button>
                        <button type="submit" style={btnPrimario} disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── NOTIFICACIONES ───────────────────────────────────────────────────────────
function PaginaNotificaciones() {
    const { token } = useAuth();
    const [notificaciones, setNotificaciones] = useState([]);
    const [soloNoLeidas, setSoloNoLeidas] = useState(false);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const cargar = async () => {
            setCargando(true);
            try {
                const d = await apiFetch(`/notificaciones${soloNoLeidas ? "?soloNoLeidas=true" : ""}`, {}, token);
                setNotificaciones(d);
            } catch { /* silencioso */ }
            finally { setCargando(false); }
        };
        cargar();
    }, [soloNoLeidas, token]);

    const marcarLeida = async id => { await apiFetch(`/notificaciones/${id}/leer`, { method: "POST" }, token); setSoloNoLeidas(v => v); };
    const marcarTodas = async () => { await apiFetch("/notificaciones/leer-todas", { method: "POST" }, token); setSoloNoLeidas(false); };
    const icono = { ReservaCreada: "🔔", ReservaCancelada: "❌", ReservaCompletada: "✅" };

    return (
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
                <h1 style={{ fontSize: "1.8rem", fontWeight: 800 }}>Notificaciones</h1>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", cursor: "pointer", fontSize: "0.9rem" }}>
                        <input type="checkbox" checked={soloNoLeidas} onChange={e => setSoloNoLeidas(e.target.checked)} />Solo no leídas
                    </label>
                    <button style={btnSecundario} onClick={marcarTodas}>Marcar todas leídas</button>
                </div>
            </div>
            {cargando ? <Spinner /> : notificaciones.length === 0 ? <div style={vacioCss}>No hay notificaciones.</div>
                : <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {notificaciones.map(n => (
                        <div key={n.id} style={{ background: n.leida ? "white" : "#fff1f2", border: n.leida ? "1.5px solid #e5e7eb" : "1.5px solid #fca5a5", borderRadius: 10, padding: "1rem 1.25rem", display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                            <span style={{ fontSize: "1.4rem" }}>{icono[n.tipo] || "🔔"}</span>
                            <div style={{ flex: 1 }}>
                                <p style={{ fontSize: "0.9rem", marginBottom: "0.25rem" }}>{n.mensaje}</p>
                                <small style={{ color: "#9ca3af" }}>{new Date(n.fechaCreacion).toLocaleString("es-ES")}</small>
                            </div>
                            {!n.leida && <button onClick={() => marcarLeida(n.id)} style={{ background: "none", border: "none", color: "#ff5a5f", cursor: "pointer", fontWeight: 600, fontSize: "0.82rem", whiteSpace: "nowrap" }}>Marcar leída</button>}
                        </div>
                    ))}
                </div>}
        </div>
    );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ paginaActual, onNavegar }) {
    const { usuario, logout } = useAuth();
    const enlace = (pagina, label) => (
        <button onClick={() => onNavegar(pagina)}
            style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: "0.9rem", fontWeight: 600, color: paginaActual === pagina ? "#ff5a5f" : "#374151", padding: "0.5rem 0.75rem", borderRadius: 8 }}>
            {label}
        </button>
    );
    return (
        <nav style={{ background: "white", borderBottom: "1px solid #e5e7eb", padding: "0 2rem", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
            <div onClick={() => onNavegar("inicio")} style={{ fontSize: "1.3rem", fontWeight: 800, color: "#ff5a5f", cursor: "pointer" }}>🏠 StayHub</div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                {usuario ? (<>
                    {enlace("reservas", "Mis Reservas")}
                    {usuario.esHost && enlace("host", "Panel Host")}
                    {enlace("notificaciones", "🔔")}
                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "#374151", padding: "0 0.5rem" }}>👤 {usuario.nombreCompleto?.split(" ")[0]}</span>
                    <button style={btnSecundario} onClick={() => { logout(); onNavegar("inicio"); }}>Salir</button>
                </>) : (
                    <button style={btnPrimario} onClick={() => onNavegar("auth")}>Entrar</button>
                )}
            </div>
        </nav>
    );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
function App() {
    const [pagina, setPagina] = useState("inicio");
    const [paginaData, setPaginaData] = useState({});
    const { usuario } = useAuth();

    const navegar = (destino, data = {}) => {
        if (["reservas", "host", "notificaciones"].includes(destino) && !usuario) { setPagina("auth"); return; }
        setPagina(destino); setPaginaData(data);
    };

    return (
        <div style={{ minHeight: "100vh", background: "#f9fafb", fontFamily: "system-ui,-apple-system,sans-serif" }}>
            <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes spin{to{transform:rotate(360deg)}}
        button{font-family:inherit;}
        input,textarea{font-family:inherit;}
        input[type=date]{color:#111;}
      `}</style>
            <Navbar paginaActual={pagina} onNavegar={navegar} />
            <main>
                {pagina === "auth" && <PaginaAuth onNavegar={navegar} />}
                {pagina === "inicio" && <PaginaInicio onNavegar={navegar} />}
                {pagina === "propiedad" && <PaginaPropiedad propiedadId={paginaData.id} fechasIniciales={paginaData.fechas} onNavegar={navegar} />}
                {pagina === "reservas" && <PaginaMisReservas />}
                {pagina === "host" && <PaginaHost />}
                {pagina === "notificaciones" && <PaginaNotificaciones />}
            </main>
        </div>
    );
}

export default function Root() { return <AuthProvider><App /></AuthProvider>; }

// ─── ESTILOS REUTILIZABLES ────────────────────────────────────────────────────
const btnPrimario = { background: "#ff5a5f", color: "white", border: "none", borderRadius: 8, padding: "0.72rem 1.4rem", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer" };
const btnSecundario = { background: "white", color: "#374151", border: "1.5px solid #e5e7eb", borderRadius: 8, padding: "0.65rem 1.2rem", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer" };
const btnPeligro = { background: "#fef2f2", color: "#dc2626", border: "1.5px solid #fecaca", borderRadius: 8, padding: "0.5rem 1rem", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer" };
const vacioCss = { textAlign: "center", padding: "3rem", color: "#9ca3af", background: "white", borderRadius: 14, border: "2px dashed #e5e7eb", marginTop: "1rem" };