import { useState, useEffect, createContext, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, MapPin, Calendar, Users, DollarSign, Star, Bell, LogOut, Home, X, Plus, Pencil, Trash2, CheckCircle, ArrowLeft } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const GlobalStyles = () => (
    <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { width: 100%; min-height: 100vh; }
    body { font-family: 'Inter', sans-serif; background: #080C14; color: #E8E8E8; margin: 0; padding: 0; }
    @keyframes spin { to { transform: rotate(360deg); } }
    input, textarea, button, select { font-family: 'Inter', sans-serif; }
    input { color: #E8E8E8 !important; background: transparent; }
    input::placeholder { color: #4A5568 !important; }
    input[type=date]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.4; cursor: pointer; }
    textarea { color: #E8E8E8; }
    textarea::placeholder { color: #4A5568; }
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: #0D1117; }
    ::-webkit-scrollbar-thumb { background: #1E3A5F; border-radius: 3px; }
    .luxury-card { transition: transform 0.4s cubic-bezier(0.25,0.46,0.45,0.94), box-shadow 0.4s ease; }
    .luxury-card:hover { transform: translateY(-8px) !important; box-shadow: 0 32px 80px rgba(30,90,200,0.25) !important; }
  `}</style>
);

const C = {
    bg: "#080C14",
    bgCard: "#0D1117",
    bgElevated: "#111827",
    border: "#1E2D45",
    borderGlow: "#1E5AC8",
    primary: "#2563EB",
    primaryDim: "#1E4FC4",
    accent: "#C9A84C",
    text: "#E8E8E8",
    textSoft: "#94A3B8",
    textFaint: "#475569",
    green: "#10B981",
    greenBg: "rgba(16,185,129,0.1)",
    red: "#EF4444",
    redBg: "rgba(239,68,68,0.1)",
    blue: "#60A5FA",
    blueBg: "rgba(96,165,250,0.1)",
};

const TITLE = { fontFamily: "'Cormorant Garamond', serif" };

const API = "http://localhost:5235/api";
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
    const login = (d) => { setUsuario(d); localStorage.setItem("stayhub_user", JSON.stringify(d)); };
    const logout = () => { setUsuario(null); localStorage.removeItem("stayhub_user"); };
    return <AuthCtx.Provider value={{ usuario, token, login, logout }}>{children}</AuthCtx.Provider>;
}

function Spinner() {
    return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "5rem" }}>
            <div style={{ width: 36, height: 36, border: `2px solid ${C.border}`, borderTopColor: C.primary, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        </div>
    );
}

function Estrellas({ valor, onChange }) {
    return (
        <div style={{ display: "flex", gap: 3 }}>
            {[1, 2, 3, 4, 5].map(n => (
                <Star key={n} size={13} fill={n <= valor ? "#C9A84C" : "none"} stroke={n <= valor ? "#C9A84C" : C.textFaint}
                    onClick={() => onChange && onChange(n)} style={{ cursor: onChange ? "pointer" : "default" }} />
            ))}
        </div>
    );
}

function Badge({ texto, color }) {
    const map = {
        verde: { color: C.green, bg: C.greenBg, border: "rgba(16,185,129,0.2)" },
        rojo: { color: C.red, bg: C.redBg, border: "rgba(239,68,68,0.2)" },
        azul: { color: C.blue, bg: C.blueBg, border: "rgba(96,165,250,0.2)" },
    };
    const s = map[color] || { color: C.textSoft, bg: "rgba(255,255,255,0.05)", border: C.border };
    return (
        <span style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, padding: "0.2rem 0.7rem", borderRadius: 100, fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
            {texto}
        </span>
    );
}

function Campo({ label, name, type = "text", value, onChange, placeholder }) {
    const [focused, setFocused] = useState(false);
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.72rem", fontWeight: 600, color: C.textFaint, letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</label>
            <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                style={{ padding: "0.75rem 1rem", background: C.bg, border: `1px solid ${focused ? C.borderGlow : C.border}`, borderRadius: 8, fontSize: "0.9rem", outline: "none", transition: "border-color 0.2s, box-shadow 0.2s", boxShadow: focused ? `0 0 0 3px rgba(37,99,235,0.15)` : "none", width: "100%" }} />
        </div>
    );
}

function BtnPrimary({ children, onClick, type = "button", disabled, small, fullWidth }) {
    return (
        <motion.button whileHover={!disabled ? { scale: 1.02 } : {}} whileTap={!disabled ? { scale: 0.98 } : {}}
            type={type} onClick={onClick} disabled={disabled}
            style={{ background: disabled ? C.border : `linear-gradient(135deg, ${C.primary} 0%, ${C.primaryDim} 100%)`, color: "white", border: "none", borderRadius: 8, padding: small ? "0.5rem 1rem" : "0.85rem 1.75rem", fontWeight: 600, fontSize: small ? "0.8rem" : "0.9rem", cursor: disabled ? "not-allowed" : "pointer", whiteSpace: "nowrap", boxShadow: disabled ? "none" : `0 4px 20px rgba(37,99,235,0.35)`, width: fullWidth ? "100%" : "auto", letterSpacing: "0.02em" }}>
            {children}
        </motion.button>
    );
}

function BtnSecondary({ children, onClick, type = "button", small }) {
    return (
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type={type} onClick={onClick}
            style={{ background: "transparent", color: C.textSoft, border: `1px solid ${C.border}`, borderRadius: 8, padding: small ? "0.45rem 0.9rem" : "0.75rem 1.4rem", fontWeight: 500, fontSize: small ? "0.78rem" : "0.88rem", cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.borderGlow; e.currentTarget.style.color = C.text; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.textSoft; }}>
            {children}
        </motion.button>
    );
}

function BtnDanger({ children, onClick }) {
    return (
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onClick}
            style={{ background: C.redBg, color: C.red, border: `1px solid rgba(239,68,68,0.2)`, borderRadius: 8, padding: "0.45rem 0.9rem", fontWeight: 500, fontSize: "0.78rem", cursor: "pointer" }}>
            {children}
        </motion.button>
    );
}

function BtnBack({ onClick }) {
    return (
        <motion.button whileHover={{ x: -3 }} whileTap={{ scale: 0.97 }} onClick={onClick}
            style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, padding: "0.5rem 1rem", color: C.textSoft, fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", marginBottom: "2rem" }}>
            <ArrowLeft size={15} /> Volver atrás
        </motion.button>
    );
}

function EmptyState({ icon, message }) {
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", padding: "5rem 2rem", color: C.textFaint, background: C.bgCard, borderRadius: 16, border: `1px dashed ${C.border}` }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>{icon}</div>
            <p style={{ fontSize: "0.95rem" }}>{message}</p>
        </motion.div>
    );
}

function Divider() {
    return <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`, margin: "1.5rem 0" }} />;
}

/* ─── NAVBAR ─────────────────────────────────────────────────────────────── */
function Navbar({ paginaActual, onNavegar, onVolver, puedeVolver }) {
    const { usuario, logout } = useAuth();
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", fn);
        return () => window.removeEventListener("scroll", fn);
    }, []);

    return (
        <motion.nav initial={{ y: -70 }} animate={{ y: 0 }} transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ background: scrolled ? "rgba(8,12,20,0.97)" : "rgba(8,12,20,0.8)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${scrolled ? C.border : "transparent"}`, padding: "0 3rem", height: 70, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, transition: "all 0.3s", width: "100%" }}>

            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                {puedeVolver && (
                    <motion.button whileHover={{ x: -3 }} whileTap={{ scale: 0.97 }} onClick={onVolver}
                        style={{ display: "flex", alignItems: "center", gap: "0.4rem", background: "transparent", border: `1px solid ${C.border}`, borderRadius: 6, padding: "0.4rem 0.8rem", color: C.textSoft, fontSize: "0.8rem", cursor: "pointer" }}>
                        <ArrowLeft size={13} /> Atrás
                    </motion.button>
                )}
                <motion.div whileHover={{ scale: 1.03 }} onClick={() => onNavegar("inicio")}
                    style={{ display: "flex", alignItems: "center", gap: "0.6rem", cursor: "pointer" }}>
                    <div style={{ width: 36, height: 36, background: `linear-gradient(135deg,${C.primary},${C.primaryDim})`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 20px rgba(37,99,235,0.4)` }}>
                        <Home size={17} color="white" />
                    </div>
                    <span style={{ ...TITLE, fontSize: "1.4rem", fontWeight: 700, color: C.text }}>Liss Espiritu </span>
                </motion.div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                {usuario ? (
                    <>
                        <NavLink active={paginaActual === "reservas"} onClick={() => onNavegar("reservas")}>Mis Reservas</NavLink>
                        {usuario.esHost && <NavLink active={paginaActual === "host"} onClick={() => onNavegar("host")}>Panel Host</NavLink>}
                        <motion.button whileHover={{ scale: 1.05 }} onClick={() => onNavegar("notificaciones")}
                            style={{ background: paginaActual === "notificaciones" ? "rgba(37,99,235,0.15)" : "transparent", border: `1px solid ${paginaActual === "notificaciones" ? C.borderGlow : C.border}`, cursor: "pointer", padding: "0.45rem 0.55rem", borderRadius: 8, display: "flex", alignItems: "center", color: paginaActual === "notificaciones" ? C.primary : C.textSoft }}>
                            <Bell size={17} />
                        </motion.button>
                        <div style={{ width: 1, height: 24, background: C.border, margin: "0 0.5rem" }} />
                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                            <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg,${C.primary},${C.accent})`, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "0.85rem", fontWeight: 700 }}>
                                {usuario.nombreCompleto?.charAt(0)}
                            </div>
                            <span style={{ fontSize: "0.85rem", fontWeight: 500, color: C.textSoft }}>{usuario.nombreCompleto?.split(" ")[0]}</span>
                        </div>
                        <motion.button whileHover={{ scale: 1.03 }} onClick={() => { logout(); onNavegar("inicio"); toast("Sesión cerrada"); }}
                            style={{ background: "transparent", border: `1px solid ${C.border}`, cursor: "pointer", padding: "0.4rem 0.75rem", borderRadius: 7, display: "flex", alignItems: "center", gap: "0.35rem", color: C.textSoft, fontSize: "0.8rem", fontWeight: 500 }}>
                            <LogOut size={13} /> Salir
                        </motion.button>
                    </>
                ) : (
                    <BtnPrimary onClick={() => onNavegar("auth")}>Ingresar</BtnPrimary>
                )}
            </div>
        </motion.nav>
    );
}

function NavLink({ children, onClick, active }) {
    return (
        <motion.button whileHover={{ scale: 1.02 }} onClick={onClick}
            style={{ background: active ? "rgba(37,99,235,0.12)" : "transparent", border: `1px solid ${active ? C.borderGlow : "transparent"}`, cursor: "pointer", padding: "0.45rem 0.9rem", borderRadius: 7, fontWeight: 500, fontSize: "0.85rem", color: active ? C.blue : C.textSoft, fontFamily: "inherit", transition: "all 0.2s" }}>
            {children}
        </motion.button>
    );
}

/* ─── AUTH PAGE ──────────────────────────────────────────────────────────── */
function PaginaAuth({ onNavegar }) {
    const { login } = useAuth();
    const [modo, setModo] = useState("login");
    const [form, setForm] = useState({ nombreCompleto: "", email: "", contrasena: "", esHost: false });
    const [cargando, setCargando] = useState(false);
    const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

    const enviar = async e => {
        e.preventDefault(); setCargando(true);
        try {
            if (modo === "login") {
                const data = await apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email: form.email, contrasena: form.contrasena }) });
                login({ ...data }); toast.success("Bienvenido de vuelta"); onNavegar("inicio");
            } else {
                await apiFetch("/auth/registro", { method: "POST", body: JSON.stringify(form) });
                toast.success("Registro exitoso. Revisa tu correo."); setModo("login");
            }
        } catch (err) { toast.error(err.message); } finally { setCargando(false); }
    };

    return (
        <div style={{ width: "100%", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg, padding: "2rem", position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(30,90,200,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(30,90,200,0.03) 1px,transparent 1px)`, backgroundSize: "80px 80px", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: 600, height: 400, borderRadius: "50%", background: `radial-gradient(ellipse,rgba(37,99,235,0.1) 0%,transparent 70%)`, pointerEvents: "none" }} />

            <motion.button whileHover={{ x: -3 }} onClick={() => onNavegar("inicio")}
                style={{ position: "absolute", top: "2rem", left: "2rem", display: "flex", alignItems: "center", gap: "0.4rem", background: "transparent", border: `1px solid ${C.border}`, borderRadius: 7, padding: "0.45rem 0.9rem", color: C.textSoft, fontSize: "0.8rem", cursor: "pointer", zIndex: 10 }}>
                <ArrowLeft size={13} /> Inicio
            </motion.button>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                style={{ width: "100%", maxWidth: 440, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 20, padding: "2.5rem", boxShadow: "0 40px 100px rgba(0,0,0,0.5)", position: "relative", zIndex: 1 }}>

                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "2rem" }}>
                    <div style={{ width: 36, height: 36, background: `linear-gradient(135deg,${C.primary},${C.primaryDim})`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Home size={17} color="white" />
                    </div>
                    <span style={{ ...TITLE, fontSize: "1.3rem", fontWeight: 700, color: C.text }}>StayHub</span>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div key={modo} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
                        <p style={{ fontSize: "0.72rem", color: C.accent, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600, marginBottom: "0.5rem" }}>
                            {modo === "login" ? "Acceso seguro" : "Nueva cuenta"}
                        </p>
                        <h1 style={{ ...TITLE, fontSize: "2.2rem", fontWeight: 700, color: C.text }}>{modo === "login" ? "Bienvenido" : "Regístrate"}</h1>
                        <p style={{ color: C.textFaint, fontSize: "0.88rem", marginTop: "0.4rem", marginBottom: "1.5rem" }}>
                            {modo === "login" ? "Ingresa tus credenciales para continuar" : "Completa el formulario para unirte"}
                        </p>
                        <Divider />
                        <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            {modo === "registro" && <Campo label="Nombre completo" name="nombreCompleto" value={form.nombreCompleto} onChange={cambiar} placeholder="Juan Pérez" />}
                            <Campo label="Correo electrónico" name="email" type="email" value={form.email} onChange={cambiar} placeholder="tu@email.com" />
                            <Campo label="Contraseña" name="contrasena" type="password" value={form.contrasena} onChange={cambiar} placeholder="Mínimo 6 caracteres" />
                            {modo === "registro" && (
                                <label style={{ display: "flex", alignItems: "center", gap: "0.6rem", cursor: "pointer", fontSize: "0.85rem", color: C.textSoft, padding: "0.75rem 1rem", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
                                    <input type="checkbox" name="esHost" checked={form.esHost} onChange={cambiar} style={{ width: 15, height: 15, accentColor: C.primary }} />
                                    Quiero publicar propiedades como Host
                                </label>
                            )}
                            <div style={{ marginTop: "0.5rem" }}>
                                <BtnPrimary type="submit" disabled={cargando} fullWidth>{cargando ? "Procesando..." : modo === "login" ? "Iniciar sesión" : "Crear cuenta"}</BtnPrimary>
                            </div>
                        </form>
                        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: C.textFaint }}>
                            {modo === "login" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
                            <button onClick={() => setModo(modo === "login" ? "registro" : "login")}
                                style={{ background: "none", border: "none", color: C.primary, cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}>
                                {modo === "login" ? "Regístrate" : "Inicia sesión"}
                            </button>
                        </p>
                    </motion.div>
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

/* ─── HERO ───────────────────────────────────────────────────────────────── */
function Hero({ filtros, onChange, onBuscar }) {
    return (
        <div style={{ width: "100%", background: C.bg, padding: "6rem 2rem 4rem", textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(30,90,200,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(30,90,200,0.03) 1px,transparent 1px)`, backgroundSize: "80px 80px", pointerEvents: "none" }} />
            <div style={{ position: "absolute", top: "-20%", left: "50%", transform: "translateX(-50%)", width: 800, height: 400, borderRadius: "50%", background: `radial-gradient(ellipse,rgba(37,99,235,0.12) 0%,transparent 70%)`, pointerEvents: "none" }} />

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} style={{ position: "relative", zIndex: 1 }}>
                <h1 style={{ ...TITLE, fontSize: "clamp(3rem,6vw,5.5rem)", fontWeight: 700, color: C.text, lineHeight: 1.05, marginBottom: "3rem" }}>
                    Encuentra tu<br />
                    <span style={{ background: `linear-gradient(135deg,${C.primary},${C.accent})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                        alojamiento ideal
                    </span>
                </h1>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
                style={{ position: "relative", zIndex: 1, maxWidth: 1000, margin: "0 auto", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 16, padding: "1.25rem 1.5rem", display: "flex", flexWrap: "wrap", gap: "0", alignItems: "stretch", boxShadow: "0 24px 80px rgba(0,0,0,0.5)" }}>
                {[
                    { icon: <MapPin size={14} color={C.primary} />, name: "ubicacion", placeholder: "¿A dónde vas?", type: "text" },
                    { icon: <Calendar size={14} color={C.primary} />, name: "fechaEntrada", placeholder: "Entrada", type: "date" },
                    { icon: <Calendar size={14} color={C.primary} />, name: "fechaSalida", placeholder: "Salida", type: "date" },
                    { icon: <Users size={14} color={C.primary} />, name: "capacidad", placeholder: "Huéspedes", type: "number" },
                    { icon: <DollarSign size={14} color={C.primary} />, name: "precioMax", placeholder: "Precio máx.", type: "number" },
                ].map((f, i) => (
                    <div key={f.name} style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1, minWidth: 130, padding: "0 1rem", borderRight: i < 4 ? `1px solid ${C.border}` : "none" }}>
                        {f.icon}
                        <input type={f.type} name={f.name} value={filtros[f.name]} onChange={onChange} placeholder={f.placeholder}
                            style={{ border: "none", outline: "none", width: "100%", fontSize: "0.87rem", background: "transparent", padding: "0.4rem 0" }} />
                    </div>
                ))}
                <div style={{ paddingLeft: "1rem" }}>
                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={onBuscar}
                        style={{ background: `linear-gradient(135deg,${C.primary},${C.primaryDim})`, color: "white", border: "none", borderRadius: 10, padding: "0.85rem 1.75rem", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", boxShadow: `0 8px 24px rgba(37,99,235,0.4)`, whiteSpace: "nowrap", height: "100%" }}>
                        <Search size={15} /> Buscar
                    </motion.button>
                </div>
            </motion.div>
        </div>
    );
}

/* ─── PROPERTY CARD ──────────────────────────────────────────────────────── */
function TarjetaPropiedad({ propiedad, onClick, index = 0 }) {
    const gradients = [
        "linear-gradient(135deg,#0F2057,#1E3A8A)",
        "linear-gradient(135deg,#1A1060,#2563EB)",
        "linear-gradient(135deg,#0C2340,#0369A1)",
        "linear-gradient(135deg,#1E1B4B,#4338CA)",
        "linear-gradient(135deg,#0F172A,#1D4ED8)",
        "linear-gradient(135deg,#042F2E,#0F766E)",
    ];
    return (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.08 }}
            onClick={onClick} className="luxury-card"
            style={{ background: C.bgCard, borderRadius: 16, overflow: "hidden", border: `1px solid ${C.border}`, cursor: "pointer" }}>
            <div style={{ height: 210, background: gradients[index % gradients.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: "5rem", position: "relative" }}>
                🏠
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(8,12,20,0.6) 0%,transparent 50%)" }} />
                <div style={{ position: "absolute", top: 12, right: 12, background: "rgba(8,12,20,0.8)", backdropFilter: "blur(8px)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "0.3rem 0.7rem", fontSize: "0.82rem", fontWeight: 600, color: C.text }}>
                    ${propiedad.precioPorNoche}<span style={{ color: C.textFaint, fontWeight: 400 }}>/noche</span>
                </div>
                <div style={{ position: "absolute", bottom: 12, left: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                        <Estrellas valor={Math.round(propiedad.promedioCalificacion)} />
                        <span style={{ fontSize: "0.73rem", color: "rgba(255,255,255,0.6)" }}>({propiedad.totalResenas})</span>
                    </div>
                </div>
            </div>
            <div style={{ padding: "1.25rem" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.4rem", color: C.text, lineHeight: 1.3 }}>{propiedad.titulo}</h3>
                <p style={{ fontSize: "0.8rem", color: C.textFaint, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                    <MapPin size={11} color={C.primary} /> {propiedad.ubicacion}
                </p>
                <p style={{ fontSize: "0.78rem", color: C.textFaint, marginBottom: "1rem", lineHeight: 1.6 }}>{propiedad.descripcion?.substring(0, 85)}...</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.75rem", borderTop: `1px solid ${C.border}` }}>
                    <span style={{ fontSize: "0.73rem", color: C.textFaint }}>👤 {propiedad.nombreHost}</span>
                    <span style={{ fontSize: "0.73rem", color: C.textFaint }}>👥 hasta {propiedad.capacidad}</span>
                </div>
            </div>
        </motion.div>
    );
}

/* ─── INICIO ─────────────────────────────────────────────────────────────── */
function PaginaInicio({ onNavegar }) {
    const { token } = useAuth();
    const [filtros, setFiltros] = useState({ ubicacion: "", fechaEntrada: "", fechaSalida: "", capacidad: "", precioMax: "" });
    const [propiedades, setPropiedades] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [buscado, setBuscado] = useState(false);
    const cambiar = e => setFiltros(f => ({ ...f, [e.target.name]: e.target.value }));

    const buscar = async () => {
        if (!filtros.fechaEntrada || !filtros.fechaSalida) { toast.error("Las fechas son obligatorias"); return; }
        setCargando(true);
        try {
            const p = new URLSearchParams();
            if (filtros.ubicacion) p.append("Ubicacion", filtros.ubicacion);
            p.append("FechaEntrada", filtros.fechaEntrada);
            p.append("FechaSalida", filtros.fechaSalida);
            if (filtros.capacidad) p.append("Capacidad", filtros.capacidad);
            if (filtros.precioMax) p.append("PrecioMax", filtros.precioMax);
            const data = await apiFetch(`/propiedades/buscar?${p}`, {}, token);
            setPropiedades(data); setBuscado(true);
        } catch (err) { toast.error(err.message); } finally { setCargando(false); }
    };

    return (
        <div style={{ width: "100%" }}>
            <Hero filtros={filtros} onChange={cambiar} onBuscar={buscar} />
            <div style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 2rem" }}>
                {cargando && <Spinner />}
                <AnimatePresence>
                    {buscado && !cargando && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <div style={{ marginBottom: "2rem" }}>
                                <h2 style={{ ...TITLE, fontSize: "1.8rem", fontWeight: 700, color: C.text }}>{propiedades.length} propiedades disponibles</h2>
                            </div>
                            {propiedades.length === 0
                                ? <EmptyState icon="🔍" message="No hay propiedades disponibles para esas fechas." />
                                : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "1.75rem" }}>
                                    {propiedades.map((p, i) => (
                                        <TarjetaPropiedad key={p.id} propiedad={p} index={i}
                                            onClick={() => onNavegar("propiedad", { id: p.id, fechas: { entrada: filtros.fechaEntrada, salida: filtros.fechaSalida } })} />
                                    ))}
                                </div>
                            }
                        </motion.div>
                    )}
                </AnimatePresence>
                {!buscado && !cargando && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        style={{ textAlign: "center", padding: "5rem 2rem", color: C.textFaint }}>
                        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(37,99,235,0.08)", border: `1px solid rgba(37,99,235,0.15)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem", fontSize: "2rem" }}>🔍</div>
                        <p>Ingresa un destino y fechas para buscar propiedades</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}

/* ─── DETALLE PROPIEDAD ──────────────────────────────────────────────────── */
function PaginaPropiedad({ propiedadId, fechasIniciales, onNavegar, onVolver }) {
    const { token } = useAuth();
    const [propiedad, setPropiedad] = useState(null);
    const [resenas, setResenas] = useState([]);
    const [form, setForm] = useState({ fechaEntrada: fechasIniciales?.entrada || "", fechaSalida: fechasIniciales?.salida || "" });
    const [cargando, setCargando] = useState(true);
    const [reservando, setReservando] = useState(false);

    useEffect(() => {
        const cargar = async () => {
            try {
                const [prop, res] = await Promise.all([apiFetch(`/propiedades/${propiedadId}`, {}, token), apiFetch(`/resenas/propiedad/${propiedadId}`, {}, token)]);
                setPropiedad(prop); setResenas(res);
            } catch { toast.error("Error al cargar."); }
            finally { setCargando(false); }
        };
        cargar();
    }, [propiedadId, token]);

    const reservar = async e => {
        e.preventDefault(); if (!token) { onNavegar("auth"); return; }
        setReservando(true);
        try { await apiFetch("/reservas", { method: "POST", body: JSON.stringify({ propiedadId, fechaEntrada: form.fechaEntrada, fechaSalida: form.fechaSalida }) }, token); toast.success("¡Reserva confirmada!"); }
        catch (err) { toast.error(err.message); } finally { setReservando(false); }
    };

    const noches = form.fechaEntrada && form.fechaSalida ? Math.max(0, (new Date(form.fechaSalida) - new Date(form.fechaEntrada)) / 86400000) : 0;
    if (cargando) return <Spinner />;
    if (!propiedad) return <EmptyState icon="❌" message="No se pudo cargar la propiedad." />;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 1200, margin: "0 auto", padding: "2.5rem 2rem" }}>
            <BtnBack onClick={onVolver} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "4rem", alignItems: "start" }}>
                <div>
                    <div style={{ height: 380, background: "linear-gradient(135deg,#0F2057,#1E3A8A)", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "8rem", marginBottom: "2rem", position: "relative", overflow: "hidden" }}>
                        🏠
                        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(8,12,20,0.5) 0%,transparent 60%)" }} />
                    </div>
                    <h1 style={{ ...TITLE, fontSize: "2.4rem", fontWeight: 700, marginBottom: "0.75rem", color: C.text }}>{propiedad.titulo}</h1>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: C.textFaint, fontSize: "0.88rem" }}><MapPin size={13} color={C.primary} /> {propiedad.ubicacion}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            <Estrellas valor={Math.round(propiedad.promedioCalificacion)} />
                            <span style={{ fontSize: "0.82rem", color: C.textFaint }}>{propiedad.promedioCalificacion?.toFixed(1)} · {propiedad.totalResenas} reseñas</span>
                        </div>
                    </div>
                    <p style={{ color: C.textFaint, fontSize: "0.85rem", marginBottom: "2rem" }}>Host: <strong style={{ color: C.textSoft }}>{propiedad.nombreHost}</strong></p>
                    <Divider />
                    <h3 style={{ ...TITLE, fontSize: "1.3rem", marginBottom: "1rem", color: C.text }}>Descripción</h3>
                    <p style={{ color: C.textFaint, lineHeight: 1.85, marginBottom: "2rem", fontSize: "0.92rem" }}>{propiedad.descripcion}</p>
                    <Divider />
                    <h3 style={{ ...TITLE, fontSize: "1.3rem", marginBottom: "1.25rem", color: C.text }}>Reseñas ({resenas.length})</h3>
                    {resenas.length === 0 ? <p style={{ color: C.textFaint }}>Sin reseñas aún.</p>
                        : <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            {resenas.map((r, i) => (
                                <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                    style={{ background: C.bgElevated, borderRadius: 12, padding: "1.25rem", border: `1px solid ${C.border}` }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", alignItems: "center" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                                            <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${C.primary},${C.accent})`, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "0.8rem", fontWeight: 700 }}>{r.nombreAutor?.charAt(0)}</div>
                                            <strong style={{ fontSize: "0.88rem", color: C.textSoft }}>{r.nombreAutor}</strong>
                                        </div>
                                        <Estrellas valor={r.calificacion} />
                                    </div>
                                    <p style={{ fontSize: "0.86rem", color: C.textFaint, lineHeight: 1.65 }}>{r.comentario}</p>
                                    <small style={{ color: C.textFaint, fontSize: "0.73rem", opacity: 0.6 }}>{new Date(r.fechaCreacion).toLocaleDateString("es-ES")}</small>
                                </motion.div>
                            ))}
                        </div>}
                </div>
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                    style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 18, padding: "2rem", boxShadow: "0 24px 80px rgba(0,0,0,0.4)", position: "sticky", top: 90 }}>
                    <p style={{ marginBottom: "1.5rem" }}>
                        <strong style={{ ...TITLE, fontSize: "2rem", color: C.text }}>${propiedad.precioPorNoche}</strong>
                        <span style={{ color: C.textFaint, fontSize: "0.88rem" }}> / noche</span>
                    </p>
                    <form onSubmit={reservar} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <Campo label="Fecha de entrada" name="fechaEntrada" type="date" value={form.fechaEntrada} onChange={e => setForm(f => ({ ...f, fechaEntrada: e.target.value }))} />
                        <Campo label="Fecha de salida" name="fechaSalida" type="date" value={form.fechaSalida} onChange={e => setForm(f => ({ ...f, fechaSalida: e.target.value }))} />
                        {noches > 0 && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                style={{ display: "flex", justifyContent: "space-between", padding: "0.75rem 0", borderTop: `1px solid ${C.border}`, fontSize: "0.88rem" }}>
                                <span style={{ color: C.textFaint }}>${propiedad.precioPorNoche} × {noches} noches</span>
                                <strong style={{ color: C.text }}>${(propiedad.precioPorNoche * noches).toFixed(2)}</strong>
                            </motion.div>
                        )}
                        <BtnPrimary type="submit" disabled={reservando} fullWidth>
                            {reservando ? "Reservando..." : token ? "Reservar ahora" : "Inicia sesión para reservar"}
                        </BtnPrimary>
                    </form>
                </motion.div>
            </div>
        </motion.div>
    );
}

/* ─── MIS RESERVAS ───────────────────────────────────────────────────────── */
function PaginaMisReservas({ onVolver }) {
    const { token } = useAuth();
    const [reservas, setReservas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [resenaModal, setResenaModal] = useState(null);

    const cargar = async () => { setCargando(true); try { const d = await apiFetch("/reservas/mis-reservas", {}, token); setReservas(d); } catch (err) { toast.error(err.message); } finally { setCargando(false); } };
    useEffect(() => { cargar(); }, [token]);

    const cancelar = async id => { if (!confirm("¿Cancelar?")) return; try { await apiFetch(`/reservas/${id}/cancelar`, { method: "POST" }, token); toast.success("Cancelada."); cargar(); } catch (err) { toast.error(err.message); } };
    const estadoBadge = e => ({ Confirmada: ["Confirmada", "verde"], Cancelada: ["Cancelada", "rojo"], Completada: ["Completada", "azul"] }[e] || [e, "gris"]);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 880, margin: "0 auto", padding: "3rem 2rem" }}>
            <BtnBack onClick={onVolver} />
            <h1 style={{ ...TITLE, fontSize: "2.4rem", fontWeight: 700, marginBottom: "2rem", color: C.text }}>Mis Reservas</h1>
            {cargando ? <Spinner /> : reservas.length === 0 ? <EmptyState icon="📋" message="No tienes reservas aún." />
                : <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                    {reservas.map((r, i) => {
                        const [txt, col] = estadoBadge(r.estadoNombre);
                        return (
                            <motion.div key={r.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                                style={{ background: C.bgCard, borderRadius: 16, padding: "1.5rem", border: `1px solid ${C.border}`, display: "grid", gridTemplateColumns: "1fr auto", gap: "1rem", alignItems: "center" }}>
                                <div>
                                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
                                        <h3 style={{ fontWeight: 600, color: C.text }}>{r.tituloPropiedad}</h3>
                                        <Badge texto={txt} color={col} />
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                                        <span style={{ color: C.textFaint, fontSize: "0.83rem", display: "flex", alignItems: "center", gap: "0.3rem" }}><MapPin size={11} color={C.primary} /> {r.ubicacionPropiedad}</span>
                                        <span style={{ color: C.textFaint, fontSize: "0.83rem", display: "flex", alignItems: "center", gap: "0.3rem" }}><Calendar size={11} color={C.primary} /> {new Date(r.fechaEntrada).toLocaleDateString("es-ES")} → {new Date(r.fechaSalida).toLocaleDateString("es-ES")}</span>
                                        <span style={{ color: C.text, fontSize: "0.88rem", fontWeight: 600, marginTop: "0.2rem" }}>Total: ${r.precioTotal?.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
                                    {r.estadoNombre === "Confirmada" && <BtnDanger onClick={() => cancelar(r.id)}>Cancelar</BtnDanger>}
                                    {r.estadoNombre === "Completada" && !r.tieneResena && <BtnSecondary small onClick={() => setResenaModal(r)}>Dejar reseña</BtnSecondary>}
                                    {r.tieneResena && <Badge texto="Reseña enviada ✓" color="azul" />}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>}
            <AnimatePresence>
                {resenaModal && <ModalResena reserva={resenaModal} onCerrar={() => setResenaModal(null)} onExito={() => { setResenaModal(null); toast.success("¡Reseña enviada!"); cargar(); }} />}
            </AnimatePresence>
        </motion.div>
    );
}

/* ─── MODAL RESEÑA ───────────────────────────────────────────────────────── */
function ModalResena({ reserva, onCerrar, onExito }) {
    const { token } = useAuth();
    const [form, setForm] = useState({ calificacion: 5, comentario: "" });
    const [cargando, setCargando] = useState(false);
    const enviar = async e => { e.preventDefault(); setCargando(true); try { await apiFetch("/resenas", { method: "POST", body: JSON.stringify({ reservaId: reserva.id, ...form }) }, token); onExito(); } catch (err) { toast.error(err.message); } finally { setCargando(false); } };
    return (
        <Modal titulo={`Reseña — ${reserva.tituloPropiedad}`} onCerrar={onCerrar}>
            <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <div>
                    <label style={{ fontSize: "0.72rem", fontWeight: 600, color: C.textFaint, letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: "0.6rem" }}>Calificación</label>
                    <div style={{ transform: "scale(1.5)", transformOrigin: "left" }}><Estrellas valor={form.calificacion} onChange={v => setForm(f => ({ ...f, calificacion: v }))} /></div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <label style={{ fontSize: "0.72rem", fontWeight: 600, color: C.textFaint, letterSpacing: "0.1em", textTransform: "uppercase" }}>Comentario</label>
                    <textarea value={form.comentario} onChange={e => setForm(f => ({ ...f, comentario: e.target.value }))} required minLength={10} rows={4} placeholder="Comparte tu experiencia..."
                        style={{ padding: "0.75rem 1rem", background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, fontFamily: "inherit", fontSize: "0.9rem", resize: "vertical", outline: "none" }}
                        onFocus={e => e.target.style.borderColor = C.borderGlow} onBlur={e => e.target.style.borderColor = C.border} />
                </div>
                <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                    <BtnSecondary onClick={onCerrar}>Cancelar</BtnSecondary>
                    <BtnPrimary type="submit" disabled={cargando}>{cargando ? "Enviando..." : "Enviar reseña"}</BtnPrimary>
                </div>
            </form>
        </Modal>
    );
}

/* ─── MODAL WRAPPER ──────────────────────────────────────────────────────── */
function Modal({ titulo, onCerrar, children }) {
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && onCerrar()}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem", backdropFilter: "blur(8px)" }}>
            <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }}
                style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 18, padding: "2rem", width: "100%", maxWidth: 500, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 40px 100px rgba(0,0,0,0.7)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                    <h3 style={{ ...TITLE, fontSize: "1.3rem", fontWeight: 700, color: C.text }}>{titulo}</h3>
                    <motion.button whileHover={{ scale: 1.1 }} onClick={onCerrar} style={{ background: C.bgElevated, border: `1px solid ${C.border}`, cursor: "pointer", borderRadius: 7, padding: "0.35rem", display: "flex", color: C.textSoft }}>
                        <X size={16} />
                    </motion.button>
                </div>
                {children}
            </motion.div>
        </motion.div>
    );
}

/* ─── PANEL HOST ─────────────────────────────────────────────────────────── */
function PaginaHost({ onVolver }) {
    const { token } = useAuth();
    const [pestana, setPestana] = useState("propiedades");
    const [propiedades, setPropiedades] = useState([]);
    const [reservas, setReservas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [modalPropiedad, setModalPropiedad] = useState(null);

    const cargarProps = async () => { setCargando(true); try { const d = await apiFetch("/propiedades/mis-propiedades", {}, token); setPropiedades(d); } catch (err) { toast.error(err.message); } finally { setCargando(false); } };
    const cargarReservas = async () => { setCargando(true); try { const d = await apiFetch("/reservas/reservas-propiedades", {}, token); setReservas(d); } catch (err) { toast.error(err.message); } finally { setCargando(false); } };
    useEffect(() => { pestana === "propiedades" ? cargarProps() : cargarReservas(); }, [pestana, token]);

    const eliminar = async id => { if (!confirm("¿Eliminar?")) return; try { await apiFetch(`/propiedades/${id}`, { method: "DELETE" }, token); toast.success("Eliminada."); cargarProps(); } catch (err) { toast.error(err.message); } };
    const completar = async id => { try { await apiFetch(`/reservas/${id}/completar`, { method: "POST" }, token); toast.success("Completada."); cargarReservas(); } catch (err) { toast.error(err.message); } };
    const estadoBadge = e => ({ Confirmada: ["Confirmada", "verde"], Cancelada: ["Cancelada", "rojo"], Completada: ["Completada", "azul"] }[e] || [e, "gris"]);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 1200, margin: "0 auto", padding: "3rem 2rem" }}>
            <BtnBack onClick={onVolver} />
            <h1 style={{ ...TITLE, fontSize: "2.4rem", fontWeight: 700, marginBottom: "2rem", color: C.text }}>Panel de Host</h1>
            <div style={{ display: "flex", gap: "0.25rem", borderBottom: `1px solid ${C.border}`, marginBottom: "2rem" }}>
                {[["propiedades", "🏠 Mis Propiedades"], ["reservas", "📋 Reservas"]].map(([k, label]) => (
                    <button key={k} onClick={() => setPestana(k)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: "0.75rem 1.25rem", fontWeight: 600, fontSize: "0.88rem", color: pestana === k ? C.blue : C.textFaint, borderBottom: pestana === k ? `2px solid ${C.primary}` : "2px solid transparent", marginBottom: -1, fontFamily: "inherit", transition: "color 0.2s" }}>
                        {label}
                    </button>
                ))}
            </div>
            <AnimatePresence mode="wait">
                {pestana === "propiedades" && (
                    <motion.div key="props" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                        <div style={{ marginBottom: "1.5rem" }}><BtnPrimary onClick={() => setModalPropiedad({})}><Plus size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} />Nueva propiedad</BtnPrimary></div>
                        {cargando ? <Spinner /> : propiedades.length === 0 ? <EmptyState icon="🏠" message="No tienes propiedades aún." />
                            : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "1.5rem" }}>
                                {propiedades.map((p, i) => (
                                    <motion.div key={p.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                        style={{ background: C.bgCard, borderRadius: 16, overflow: "hidden", border: `1px solid ${C.border}` }}>
                                        <div style={{ height: 140, background: "linear-gradient(135deg,#0F2057,#1E3A8A)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>🏠</div>
                                        <div style={{ padding: "1.25rem" }}>
                                            <h3 style={{ fontWeight: 600, marginBottom: "0.4rem", color: C.text }}>{p.titulo}</h3>
                                            <p style={{ color: C.textFaint, fontSize: "0.8rem", marginBottom: "0.25rem" }}>📍 {p.ubicacion}</p>
                                            <p style={{ color: C.textFaint, fontSize: "0.8rem", marginBottom: "0.75rem" }}>${p.precioPorNoche}/noche · {p.capacidad} personas</p>
                                            <Estrellas valor={Math.round(p.promedioCalificacion)} />
                                            <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                                                <BtnSecondary small onClick={() => setModalPropiedad(p)}><Pencil size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />Editar</BtnSecondary>
                                                <BtnDanger onClick={() => eliminar(p.id)}><Trash2 size={12} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />Eliminar</BtnDanger>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>}
                    </motion.div>
                )}
                {pestana === "reservas" && (
                    <motion.div key="revs" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                        {cargando ? <Spinner /> : reservas.length === 0 ? <EmptyState icon="📋" message="No hay reservas en tus propiedades." />
                            : <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                                {reservas.map((r, i) => {
                                    const [txt, col] = estadoBadge(r.estadoNombre);
                                    return (
                                        <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                            style={{ background: C.bgCard, borderRadius: 14, padding: "1.5rem", border: `1px solid ${C.border}`, display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", gap: "1rem" }}>
                                            <div>
                                                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                                                    <h3 style={{ fontWeight: 600, color: C.text }}>{r.tituloPropiedad}</h3>
                                                    <Badge texto={txt} color={col} />
                                                </div>
                                                <p style={{ color: C.textFaint, fontSize: "0.83rem" }}>👤 {r.nombreGuest} · 📅 {new Date(r.fechaEntrada).toLocaleDateString("es-ES")} → {new Date(r.fechaSalida).toLocaleDateString("es-ES")}</p>
                                                <p style={{ color: C.text, fontWeight: 600, fontSize: "0.88rem", marginTop: "0.3rem" }}>💰 ${r.precioTotal?.toFixed(2)}</p>
                                            </div>
                                            {r.estadoNombre === "Confirmada" && new Date(r.fechaSalida) <= new Date() && (
                                                <BtnPrimary small onClick={() => completar(r.id)}><CheckCircle size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />Completar</BtnPrimary>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>}
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {modalPropiedad !== null && <ModalPropiedad propiedad={modalPropiedad} onCerrar={() => setModalPropiedad(null)} onExito={() => { setModalPropiedad(null); toast.success("¡Guardado!"); cargarProps(); }} />}
            </AnimatePresence>
        </motion.div>
    );
}

function ModalPropiedad({ propiedad, onCerrar, onExito }) {
    const { token } = useAuth();
    const esEdicion = !!propiedad?.id;
    const [form, setForm] = useState({ titulo: propiedad?.titulo || "", descripcion: propiedad?.descripcion || "", ubicacion: propiedad?.ubicacion || "", precioPorNoche: propiedad?.precioPorNoche || "", capacidad: propiedad?.capacidad || "" });
    const [cargando, setCargando] = useState(false);
    const cambiar = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    const enviar = async e => { e.preventDefault(); setCargando(true); try { if (esEdicion) await apiFetch(`/propiedades/${propiedad.id}`, { method: "PATCH", body: JSON.stringify(form) }, token); else await apiFetch("/propiedades", { method: "POST", body: JSON.stringify(form) }, token); onExito(); } catch (err) { toast.error(err.message); } finally { setCargando(false); } };
    return (
        <Modal titulo={esEdicion ? "Editar propiedad" : "Nueva propiedad"} onCerrar={onCerrar}>
            <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <Campo label="Título" name="titulo" value={form.titulo} onChange={cambiar} placeholder="Casa en la playa" />
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <label style={{ fontSize: "0.72rem", fontWeight: 600, color: C.textFaint, letterSpacing: "0.1em", textTransform: "uppercase" }}>Descripción</label>
                    <textarea name="descripcion" value={form.descripcion} onChange={cambiar} required rows={3} placeholder="Descripción..."
                        style={{ padding: "0.75rem 1rem", background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: "0.9rem", fontFamily: "inherit", resize: "vertical", outline: "none", color: C.text }}
                        onFocus={e => e.target.style.borderColor = C.borderGlow} onBlur={e => e.target.style.borderColor = C.border} />
                </div>
                <Campo label="Ubicación" name="ubicacion" value={form.ubicacion} onChange={cambiar} placeholder="Ciudad, País" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <Campo label="Precio/noche ($)" name="precioPorNoche" type="number" value={form.precioPorNoche} onChange={cambiar} placeholder="100" />
                    <Campo label="Capacidad" name="capacidad" type="number" value={form.capacidad} onChange={cambiar} placeholder="4" />
                </div>
                <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                    <BtnSecondary onClick={onCerrar}>Cancelar</BtnSecondary>
                    <BtnPrimary type="submit" disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</BtnPrimary>
                </div>
            </form>
        </Modal>
    );
}

/* ─── NOTIFICACIONES ─────────────────────────────────────────────────────── */
function PaginaNotificaciones({ onVolver }) {
    const { token } = useAuth();
    const [notificaciones, setNotificaciones] = useState([]);
    const [soloNoLeidas, setSoloNoLeidas] = useState(false);
    const [cargando, setCargando] = useState(true);
    const icono = { ReservaCreada: "🔔", ReservaCancelada: "❌", ReservaCompletada: "✅" };

    useEffect(() => {
        const cargar = async () => { setCargando(true); try { const d = await apiFetch(`/notificaciones${soloNoLeidas ? "?soloNoLeidas=true" : ""}`, {}, token); setNotificaciones(d); } catch { } finally { setCargando(false); } };
        cargar();
    }, [soloNoLeidas, token]);

    const marcarLeida = async id => { await apiFetch(`/notificaciones/${id}/leer`, { method: "POST" }, token); setSoloNoLeidas(v => v); };
    const marcarTodas = async () => { await apiFetch("/notificaciones/leer-todas", { method: "POST" }, token); setSoloNoLeidas(false); toast.success("Todas marcadas."); };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 720, margin: "0 auto", padding: "3rem 2rem" }}>
            <BtnBack onClick={onVolver} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
                <h1 style={{ ...TITLE, fontSize: "2.4rem", fontWeight: 700, color: C.text }}>Notificaciones</h1>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", cursor: "pointer", fontSize: "0.85rem", color: C.textFaint }}>
                        <input type="checkbox" checked={soloNoLeidas} onChange={e => setSoloNoLeidas(e.target.checked)} style={{ accentColor: C.primary }} />Solo no leídas
                    </label>
                    <BtnSecondary small onClick={marcarTodas}>Marcar todas leídas</BtnSecondary>
                </div>
            </div>
            {cargando ? <Spinner /> : notificaciones.length === 0 ? <EmptyState icon="🔔" message="No hay notificaciones." />
                : <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {notificaciones.map((n, i) => (
                        <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                            style={{ background: n.leida ? C.bgCard : C.bgElevated, border: `1px solid ${n.leida ? C.border : C.borderGlow}`, borderRadius: 12, padding: "1.1rem 1.25rem", display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                            <span style={{ fontSize: "1.3rem" }}>{icono[n.tipo] || "🔔"}</span>
                            <div style={{ flex: 1 }}>
                                <p style={{ fontSize: "0.88rem", color: C.textSoft, marginBottom: "0.3rem" }}>{n.mensaje}</p>
                                <small style={{ color: C.textFaint, fontSize: "0.73rem" }}>{new Date(n.fechaCreacion).toLocaleString("es-ES")}</small>
                            </div>
                            {!n.leida && (
                                <motion.button whileHover={{ scale: 1.05 }} onClick={() => marcarLeida(n.id)}
                                    style={{ background: "none", border: "none", color: C.primary, cursor: "pointer", fontWeight: 600, fontSize: "0.78rem", whiteSpace: "nowrap", fontFamily: "inherit" }}>
                                    Leída
                                </motion.button>
                            )}
                        </motion.div>
                    ))}
                </div>}
        </motion.div>
    );
}

/* ─── APP ROOT ───────────────────────────────────────────────────────────── */
function App() {
    const [pagina, setPagina] = useState("inicio");
    const [paginaData, setPaginaData] = useState({});
    const [historial, setHistorial] = useState(["inicio"]);
    const { usuario } = useAuth();

    const navegar = (destino, data = {}) => {
        if (["reservas", "host", "notificaciones"].includes(destino) && !usuario) { setPagina("auth"); return; }
        setHistorial(h => [...h, destino]);
        setPagina(destino); setPaginaData(data);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const volver = () => {
        if (historial.length <= 1) return;
        const nuevo = historial.slice(0, -1);
        setHistorial(nuevo);
        setPagina(nuevo[nuevo.length - 1]);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const puedeVolver = historial.length > 1 && pagina !== "inicio";

    return (
        <div style={{ width: "100%", minHeight: "100vh", background: C.bg, overflowX: "hidden" }}>
            <GlobalStyles />
            <Toaster position="top-right" toastOptions={{
                style: { fontFamily: "'Inter',sans-serif", fontSize: "0.85rem", borderRadius: 10, background: C.bgCard, color: C.text, border: `1px solid ${C.border}` },
                success: { iconTheme: { primary: C.green, secondary: C.bg } },
                error: { iconTheme: { primary: C.red, secondary: C.bg } },
            }} />
            {pagina !== "auth" && <Navbar paginaActual={pagina} onNavegar={navegar} onVolver={volver} puedeVolver={puedeVolver} />}
            <AnimatePresence mode="wait">
                <motion.main key={pagina} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ width: "100%" }}>
                    {pagina === "auth" && <PaginaAuth onNavegar={navegar} />}
                    {pagina === "inicio" && <PaginaInicio onNavegar={navegar} />}
                    {pagina === "propiedad" && <PaginaPropiedad propiedadId={paginaData.id} fechasIniciales={paginaData.fechas} onNavegar={navegar} onVolver={volver} />}
                    {pagina === "reservas" && <PaginaMisReservas onVolver={volver} />}
                    {pagina === "host" && <PaginaHost onVolver={volver} />}
                    {pagina === "notificaciones" && <PaginaNotificaciones onVolver={volver} />}
                </motion.main>
            </AnimatePresence>
        </div>
    );
}

export default function Root() { return <AuthProvider><App /></AuthProvider>; }