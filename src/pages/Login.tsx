import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../main";
import toast from "react-hot-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";
import { useAppData } from "../context/AppContext";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Service {
  id: string;
  label: string;
  emoji: string;
  color: string;
  bg: string;
  lightColor: string;
  gradient: string;
  tagline: string;
  subtitle: string;
  features: { icon: string; text: string }[];
  items: { emoji: string; name: string }[];
}

// ─── Services — exact same palette as doordash-clone.tsx ──────────────────────
const SERVICES: Service[] = [
  {
    id: "food", label: "Food", emoji: "🍔",
    color: "#FF3008", bg: "#FFF5F5", lightColor: "#FFE4E1",
    gradient: "135deg, #FF3008 0%, #FF6B35 100%",
    tagline: "Your favorites,\ndelivered fast",
    subtitle: "Order from the best restaurants near you — in minutes",
    features: [
      { icon: "🍕", text: "1,000+ restaurants" },
      { icon: "⚡", text: "Avg. 25 min delivery" },
      { icon: "⭐", text: "Top-rated picks" },
      { icon: "🏅", text: "DashPass benefits" },
    ],
    items: [
      { emoji: "🍔", name: "Burgers" }, { emoji: "🍕", name: "Pizza" },
      { emoji: "🍣", name: "Sushi" },   { emoji: "🌮", name: "Mexican" },
      { emoji: "🍜", name: "Noodles" }, { emoji: "🥗", name: "Healthy" },
    ],
  },
  {
    id: "grocery", label: "Grocery", emoji: "🛒",
    color: "#16A34A", bg: "#F0FDF4", lightColor: "#DCFCE7",
    gradient: "135deg, #16A34A 0%, #4ADE80 100%",
    tagline: "Fresh groceries,\nat your door",
    subtitle: "Farm-fresh produce and daily essentials delivered same day",
    features: [
      { icon: "🥦", text: "Fresh produce daily" },
      { icon: "🚚", text: "Same-day delivery" },
      { icon: "💳", text: "No hidden fees" },
      { icon: "🌿", text: "Organic options" },
    ],
    items: [
      { emoji: "🥦", name: "Vegetables" }, { emoji: "🍎", name: "Fruits" },
      { emoji: "🥛", name: "Dairy" },       { emoji: "🥩", name: "Meat" },
      { emoji: "🍞", name: "Bakery" },      { emoji: "🥫", name: "Pantry" },
    ],
  },
  {
    id: "convenience", label: "Convenience", emoji: "🏪",
    color: "#2563EB", bg: "#EFF6FF", lightColor: "#DBEAFE",
    gradient: "135deg, #2563EB 0%, #60A5FA 100%",
    tagline: "Need it now?\nWe got you covered",
    subtitle: "Snacks, drinks, and essentials delivered in under 20 minutes",
    features: [
      { icon: "⚡", text: "As fast as 10 min" },
      { icon: "🌙", text: "Open 24 / 7" },
      { icon: "🍫", text: "Snacks & drinks" },
      { icon: "💊", text: "Medicine & essentials" },
    ],
    items: [
      { emoji: "🍫", name: "Snacks" },   { emoji: "🥤", name: "Drinks" },
      { emoji: "☕", name: "Coffee" },   { emoji: "🍦", name: "Ice Cream" },
      { emoji: "💊", name: "Medicine" }, { emoji: "🔋", name: "Electronics" },
    ],
  },
  {
    id: "alcohol", label: "Alcohol", emoji: "🍷",
    color: "#7C3AED", bg: "#F5F3FF", lightColor: "#EDE9FE",
    gradient: "135deg, #7C3AED 0%, #A78BFA 100%",
    tagline: "Drinks delivered,\nresponsibly",
    subtitle: "Premium wine, beer & spirits delivered to your door (Age 21+)",
    features: [
      { icon: "🍷", text: "Curated wine selection" },
      { icon: "🍺", text: "Craft beers & ciders" },
      { icon: "🥃", text: "Premium spirits" },
      { icon: "🔞", text: "Age verified delivery" },
    ],
    items: [
      { emoji: "🍺", name: "Beer" },      { emoji: "🍷", name: "Wine" },
      { emoji: "🥃", name: "Spirits" },   { emoji: "🥂", name: "Champagne" },
      { emoji: "🍸", name: "Cocktails" }, { emoji: "🫙", name: "Cider" },
    ],
  },
  {
    id: "retail", label: "Retail", emoji: "🛍️",
    color: "#D97706", bg: "#FFFBEB", lightColor: "#FEF3C7",
    gradient: "135deg, #D97706 0%, #FCD34D 100%",
    tagline: "Shop local,\ndeliver same day",
    subtitle: "Fashion, tech, beauty and more — all delivered today",
    features: [
      { icon: "👕", text: "500+ local stores" },
      { icon: "📱", text: "Tech & electronics" },
      { icon: "💄", text: "Beauty & wellness" },
      { icon: "🎁", text: "Gifts & more" },
    ],
    items: [
      { emoji: "👕", name: "Clothing" }, { emoji: "👟", name: "Shoes" },
      { emoji: "💄", name: "Beauty" },   { emoji: "📱", name: "Tech" },
      { emoji: "📚", name: "Books" },    { emoji: "🎮", name: "Gaming" },
    ],
  },
  {
    id: "pets", label: "Pet Supplies", emoji: "🐾",
    color: "#DB2777", bg: "#FDF2F8", lightColor: "#FCE7F3",
    gradient: "135deg, #DB2777 0%, #F472B6 100%",
    tagline: "Everything your\npet needs",
    subtitle: "Food, toys, and grooming supplies for your furry friends",
    features: [
      { icon: "🐶", text: "Dogs & cats" },
      { icon: "🦴", text: "Treats & food" },
      { icon: "🛁", text: "Grooming supplies" },
      { icon: "💉", text: "Vet-approved health" },
    ],
    items: [
      { emoji: "🐶", name: "Dogs" },    { emoji: "🐱", name: "Cats" },
      { emoji: "🐟", name: "Fish" },    { emoji: "🦴", name: "Treats" },
      { emoji: "🛁", name: "Grooming" },{ emoji: "🧸", name: "Toys" },
    ],
  },
];

// ─── Login ─────────────────────────────────────────────────────────────────────
const Login = () => {
  const [loading, setLoading] = useState(false);
  const [activeService, setActiveService] = useState("food");
  const navigate = useNavigate();
  const { setUser, setIsAuth } = useAppData();

  const service = SERVICES.find((s) => s.id === activeService)!;

  // ── All original auth logic preserved exactly ──────────────────────────────
  const responseGoogle = async (authResult: any) => {
    setLoading(true);
    try {
      const result = await axios.post(`${authService}/api/auth/login`, {
        code: authResult["code"],
      });
      localStorage.setItem("token", result.data.token);
      toast.success(result.data.message);
      setLoading(false);
      setUser(result.data.user);
      setIsAuth(true);
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error("Problem while login");
      setLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: responseGoogle,
    flow: "auth-code",
  });

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33%  { transform: translateY(-10px) rotate(2deg); }
          66%  { transform: translateY(-5px) rotate(-1deg); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes serviceIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .lw { font-family: 'DM Sans', sans-serif; min-height: 100svh; display: flex; flex-direction: column; background: #fff; }

        .ln-nav { position: sticky; top: 0; z-index: 100; background: #fff; border-bottom: 1px solid #F3F4F6; padding: 0 32px; display: flex; align-items: center; height: 64px; gap: 16px; flex-wrap: wrap; }
        .ln-logo { display: flex; align-items: center; gap: 8px; cursor: pointer; flex-shrink: 0; }
        .ln-logo-icon { width: 36px; height: 36px; border-radius: 10px; background: #FF3008; display: flex; align-items: center; justify-content: center; font-size: 20px; }
        .ln-logo-text { font-weight: 700; font-size: 22px; color: #FF3008; letter-spacing: -0.5px; }
        .ln-tabs { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none; justify-content: center; }
        .ln-tabs::-webkit-scrollbar { display: none; }
        .ln-tab { flex-shrink: 0; }
        .ln-tab { padding: 6px 14px; border-radius: 20px; border: none; font-size: 13px; cursor: pointer; font-family: inherit; transition: all 0.15s; white-space: nowrap; border-bottom: 2px solid transparent; }
        .ln-tabs { flex: 1; justify-content: center; }

        .ln-body { display: flex; flex: 1; min-height: 0; }

        .ln-left { flex: 0 0 52%; display: flex; flex-direction: column; justify-content: center; padding: 60px 56px; position: relative; overflow: hidden; transition: background 0.35s ease; }
        .ln-deco { position: absolute; border-radius: 50%; pointer-events: none; }
        .ln-inner { position: relative; max-width: 460px; animation: serviceIn 0.4s ease both; }

        .ln-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 36px; }
        .ln-gridcard { background: rgba(255,255,255,0.16); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.25); border-radius: 16px; padding: 16px 12px; text-align: center; }
        .ln-gridcard:nth-child(1) { animation: float 3.5s ease-in-out infinite 0s; }
        .ln-gridcard:nth-child(2) { animation: float 3.5s ease-in-out infinite 0.4s; }
        .ln-gridcard:nth-child(3) { animation: float 3.5s ease-in-out infinite 0.8s; }
        .ln-gridcard:nth-child(4) { animation: float 3.5s ease-in-out infinite 1.2s; }
        .ln-gridcard:nth-child(5) { animation: float 3.5s ease-in-out infinite 1.6s; }
        .ln-gridcard:nth-child(6) { animation: float 3.5s ease-in-out infinite 2.0s; }

        .ln-tagline { font-size: clamp(26px, 3.5vw, 40px); font-weight: 700; color: #fff; line-height: 1.12; letter-spacing: -1px; margin-bottom: 14px; white-space: pre-line; text-shadow: 0 2px 16px rgba(0,0,0,0.12); }
        .ln-sub { font-size: 15px; color: rgba(255,255,255,0.85); font-weight: 500; margin-bottom: 32px; line-height: 1.6; }
        .ln-features { display: flex; flex-direction: column; gap: 12px; }
        .ln-feat { display: flex; align-items: center; gap: 14px; background: rgba(255,255,255,0.13); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.2); border-radius: 14px; padding: 13px 18px; }

        .ln-right { flex: 1; display: flex; align-items: center; justify-content: center; padding: 60px 40px; background: #fff; }
        .ln-card { width: 100%; max-width: 400px; animation: fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1) both; }

        .ln-switcher { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 32px; }
        .ln-chip { display: flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 24px; cursor: pointer; font-family: inherit; font-size: 12px; font-weight: 600; transition: all 0.15s ease; }

        .ln-h1 { font-size: clamp(24px, 3vw, 32px); font-weight: 700; color: #111; letter-spacing: -0.8px; margin-bottom: 8px; }
        .ln-h1sub { color: #6B7280; font-size: 15px; font-weight: 500; margin-bottom: 32px; line-height: 1.5; }

        .ln-roles { display: flex; gap: 8px; margin-bottom: 28px; flex-wrap: wrap; }
        .ln-role { display: flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 24px; font-size: 12px; font-weight: 700; }

        .ln-gbtn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 12px; padding: 15px 24px; border-radius: 14px; border: 2px solid #E5E7EB; background: #fff; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 15px; color: #111; box-shadow: 0 2px 8px rgba(0,0,0,0.06); transition: all 0.2s cubic-bezier(0.4,0,0.2,1); position: relative; overflow: hidden; }
        .ln-gbtn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.1); border-color: #D1D5DB; }
        .ln-gbtn:disabled { opacity: 0.8; cursor: not-allowed; }
        .ln-gbtn::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent); transform: translateX(-100%); transition: transform 0.5s ease; }
        .ln-gbtn:hover::after { transform: translateX(100%); }

        .ln-spinner { width: 18px; height: 18px; border: 2.5px solid #E5E7EB; border-top-color: #374151; border-radius: 50%; animation: spin 0.7s linear infinite; flex-shrink: 0; }

        .ln-div { display: flex; align-items: center; gap: 12px; margin: 22px 0; }
        .ln-divline { flex: 1; height: 1px; background: #F0F0F0; }
        .ln-divtxt { font-size: 11px; font-weight: 700; color: #9CA3AF; letter-spacing: 1px; }

        .ln-trust { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 28px; }
        .ln-titem { display: flex; align-items: center; gap: 8px; background: #F9FAFB; border: 1px solid #F0F0F0; border-radius: 12px; padding: 10px 12px; }
        .ln-ttext { font-size: 12px; font-weight: 600; color: #6B7280; }

        .ln-terms { text-align: center; font-size: 12px; color: #9CA3AF; line-height: 1.6; font-weight: 500; }

        @media (max-width: 768px) {
          .ln-left { display: none !important; }
          .ln-switcher { display: none !important; }
          .ln-right { padding: 40px 24px; }
          .ln-nav { padding: 0 16px; }
          .ln-tabs { margin-left: 0; }
        }
      `}</style>

      <div className="lw">

        {/* ── Navbar — mirrors doordash-clone.tsx exactly ───────────────────── */}
        <nav className="ln-nav">
          <div className="ln-tabs">
            {SERVICES.map((s) => (
              <button
                key={s.id}
                className="ln-tab"
                onClick={() => setActiveService(s.id)}
                style={{
                  background: activeService === s.id ? s.bg : "transparent",
                  color: activeService === s.id ? s.color : "#6B7280",
                  fontWeight: activeService === s.id ? 700 : 500,
                  borderBottom: activeService === s.id
                    ? `2px solid ${s.color}`
                    : "2px solid transparent",
                }}
              >
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
        </nav>

        {/* ── Body ────────────────────────────────────────────────────────────── */}
        <div className="ln-body">

          {/* ── Left panel ────────────────────────────────────────────────────── */}
          <div
            className="ln-left"
            style={{ background: `linear-gradient(${service.gradient})` }}
          >
            {/* Decorative circles */}
            <div className="ln-deco" style={{ top: -80, right: -80, width: 320, height: 320, background: "rgba(255,255,255,0.08)" }} />
            <div className="ln-deco" style={{ bottom: -100, left: -60, width: 260, height: 260, background: "rgba(255,255,255,0.06)" }} />
            <div className="ln-deco" style={{ top: "45%", right: -40, width: 160, height: 160, background: "rgba(255,255,255,0.05)" }} />

            {/* Re-animate inner on service change */}
            <div className="ln-inner" key={activeService}>

              {/* 3×2 floating category grid */}
              <div className="ln-grid">
                {service.items.map((item) => (
                  <div key={item.name} className="ln-gridcard">
                    <div style={{ fontSize: 28, lineHeight: 1, marginBottom: 6 }}>{item.emoji}</div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>{item.name}</div>
                  </div>
                ))}
              </div>

              {/* Logo */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                }}>🚪</div>
                <span style={{ fontSize: 24, fontWeight: 700, color: "#fff", letterSpacing: "-0.5px" }}>
                  DoorDash
                </span>
              </div>

              <h2 className="ln-tagline">{service.tagline}</h2>
              <p className="ln-sub">{service.subtitle}</p>

              <div className="ln-features">
                {service.features.map((f) => (
                  <div key={f.text} className="ln-feat">
                    <span style={{ fontSize: 22, flexShrink: 0 }}>{f.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{f.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right panel ───────────────────────────────────────────────────── */}
          <div className="ln-right">
            <div className="ln-card">

              {/* Heading */}
              <h1 className="ln-h1">Welcome back 👋</h1>
              <p className="ln-h1sub">
                Sign in to order {service.label.toLowerCase()}, track deliveries, and manage your account.
              </p>

              {/* Role pills */}
              <div className="ln-roles">
                {[
                  { emoji: "🛍️", label: "Customer" },
                  { emoji: "🏪",  label: "Seller"   },
                  { emoji: "🛵",  label: "Rider"    },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="ln-role"
                    style={{
                      background: service.bg,
                      border: `1.5px solid ${service.lightColor}`,
                      color: service.color,
                    }}
                  >
                    <span style={{ fontSize: 14 }}>{r.emoji}</span>
                    {r.label}
                  </div>
                ))}
              </div>

              {/* Google button — original handler */}
              <button
                className="ln-gbtn"
                onClick={() => googleLogin()}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="ln-spinner" />
                    <span style={{ color: "#6B7280" }}>Signing you in…</span>
                  </>
                ) : (
                  <>
                    <FcGoogle size={22} style={{ flexShrink: 0 }} />
                    Continue with Google
                  </>
                )}
              </button>

              {/* Divider */}
              <div className="ln-div">
                <div className="ln-divline" />
                <span className="ln-divtxt">SECURE LOGIN</span>
                <div className="ln-divline" />
              </div>

              {/* Trust grid */}
              <div className="ln-trust">
                {[
                  { icon: "🔒", text: "Encrypted & secure"  },
                  { icon: "🚫", text: "No password needed"  },
                  { icon: "⚡", text: "One-click login"     },
                  { icon: "✅", text: "Trusted by millions" },
                ].map((b) => (
                  <div key={b.text} className="ln-titem">
                    <span style={{ fontSize: 16 }}>{b.icon}</span>
                    <span className="ln-ttext">{b.text}</span>
                  </div>
                ))}
              </div>

              {/* Terms */}
              <p className="ln-terms">
                By continuing, you agree to our{" "}
                <span style={{ color: service.color, fontWeight: 700, cursor: "pointer" }}>
                  Terms of Service
                </span>{" "}
                &{" "}
                <span style={{ color: service.color, fontWeight: 700, cursor: "pointer" }}>
                  Privacy Policy
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
