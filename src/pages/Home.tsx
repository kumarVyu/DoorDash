import { useSearchParams, useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect, useState } from "react";
import type { IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import RestaurantCard from "../components/RestaurantCard";

// ── Category pills (visual only, passed as search filter) ──────────────────────
const CATEGORIES = [
  { icon: "🍕", label: "Pizza" },
  { icon: "🍔", label: "Burgers" },
  { icon: "🍣", label: "Sushi" },
  { icon: "🌮", label: "Mexican" },
  { icon: "🍜", label: "Noodles" },
  { icon: "🥗", label: "Healthy" },
  { icon: "🍗", label: "Chicken" },
  { icon: "🍰", label: "Desserts" },
  { icon: "🥪", label: "Sandwiches" },
  { icon: "🍛", label: "Indian" },
];

const SERVICES = [
  { id: "food",        emoji: "🍔", label: "Food",        color: "#FF3008", bg: "#FFF5F5" },
  { id: "grocery",     emoji: "🛒", label: "Grocery",     color: "#00873E", bg: "#F0FDF4" },
  { id: "convenience", emoji: "⚡", label: "Convenience", color: "#0052D4", bg: "#EFF6FF" },
  { id: "alcohol",     emoji: "🍷", label: "Alcohol",     color: "#7C3AED", bg: "#F5F3FF" },
  { id: "retail",      emoji: "🛍️", label: "Retail",      color: "#B45309", bg: "#FFFBEB" },
  { id: "pets",        emoji: "🐾", label: "Pets",        color: "#BE185D", bg: "#FDF2F8" },
];

// ── Haversine distance ─────────────────────────────────────────────────────────
const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2);
};

// ── Skeleton card ──────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div style={{
    borderRadius: 16, overflow: "hidden", background: "#fff",
    border: "1.5px solid #F0F0F0", boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  }}>
    <div style={{
      height: 180, background: "linear-gradient(90deg, #F3F4F6 25%, #E5E7EB 50%, #F3F4F6 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.4s infinite",
    }} />
    <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ height: 16, borderRadius: 8, background: "#F3F4F6", width: "60%" }} />
      <div style={{ height: 12, borderRadius: 8, background: "#F3F4F6", width: "40%" }} />
      <div style={{ height: 12, borderRadius: 8, background: "#F3F4F6", width: "80%" }} />
    </div>
  </div>
);

// ── Home ───────────────────────────────────────────────────────────────────────
const Home = () => {
  const { location } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const search = searchParams.get("search") || "";

  const [restaurants, setRestaurants] = useState<IRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeService, setActiveService] = useState("food");
  const [sortBy, setSortBy] = useState<"distance" | "name">("distance");

  const fetchRestaurants = async () => {
    if (!location?.latitude || !location?.longitude) return;
    try {
      setLoading(true);
      const { data } = await axios.get(`${restaurantService}/api/restaurant/all`, {
        params: { latitude: location.latitude, longitude: location.longitude, search },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setRestaurants(data.restaurants ?? []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRestaurants(); }, [location, search]);

  const handleCategoryClick = (label: string) => {
    const next = activeCategory === label ? null : label;
    setActiveCategory(next);
    setSearchParams(next ? { search: next } : {});
  };

  // Sort restaurants
  const sorted = [...restaurants].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    const [aLng, aLat] = a.autoLocation.coordinates;
    const [bLng, bLat] = b.autoLocation.coordinates;
    const dA = getDistanceKm(location?.latitude ?? 0, location?.longitude ?? 0, aLat, aLng);
    const dB = getDistanceKm(location?.latitude ?? 0, location?.longitude ?? 0, bLat, bLng);
    return dA - dB;
  });

  // const activeServiceData = SERVICES.find(s => s.id === activeService)!;

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .res-card-wrap { animation: fadeInUp 0.35s ease both; }
        .res-card-wrap:nth-child(1) { animation-delay: 0.03s; }
        .res-card-wrap:nth-child(2) { animation-delay: 0.08s; }
        .res-card-wrap:nth-child(3) { animation-delay: 0.13s; }
        .res-card-wrap:nth-child(4) { animation-delay: 0.18s; }
        .res-card-wrap:nth-child(5) { animation-delay: 0.23s; }
        .res-card-wrap:nth-child(6) { animation-delay: 0.28s; }
        .res-card-wrap:nth-child(7) { animation-delay: 0.33s; }
        .res-card-wrap:nth-child(8) { animation-delay: 0.38s; }

        .svc-chip { transition: all 0.18s ease; cursor: pointer; }
        .svc-chip:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(0,0,0,0.1) !important; }

        .cat-pill { transition: all 0.15s ease; }
        .cat-pill:hover { transform: scale(1.05); }

        .sort-btn { transition: all 0.15s ease; }
        .sort-btn:hover { opacity: 0.85; }

        .scrollbar-hide { scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>

      <div style={{ background: "#FAFAFA", minHeight: "100vh", fontFamily: "'Nunito', 'DM Sans', sans-serif" }}>

        {/* ── Hero banner ─────────────────────────────────────────────────────── */}
        <div style={{
          background: "linear-gradient(135deg, #FF3008 0%, #FF6542 65%, #FF8C55 100%)",
          padding: "clamp(32px,6vw,60px) clamp(16px,4vw,40px)",
          position: "relative", overflow: "hidden",
        }}>
          {/* Decorative blobs */}
          <div style={{
            position: "absolute", top: -50, right: -50, width: 260, height: 260,
            background: "rgba(255,255,255,0.08)", borderRadius: "50%", pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute", bottom: -70, left: "25%", width: 180, height: 180,
            background: "rgba(255,255,255,0.06)", borderRadius: "50%", pointerEvents: "none",
          }} />

          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center", position: "relative" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
              borderRadius: 24, padding: "6px 16px", marginBottom: 18,
              border: "1px solid rgba(255,255,255,0.3)",
            }}>
              <span style={{ fontSize: 14, color: "#fff", fontWeight: 700 }}>
                🍔 Restaurants near you
              </span>
            </div>

            <h1 style={{
              color: "#fff", fontSize: "clamp(26px,5vw,50px)",
              fontWeight: 900, margin: "0 0 12px",
              letterSpacing: "-1.5px", lineHeight: 1.1,
              textShadow: "0 2px 20px rgba(0,0,0,0.15)",
            }}>
              Your favorites, delivered fast
            </h1>
            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: "clamp(14px,2vw,17px)", marginBottom: 0, fontWeight: 500 }}>
              Order from the best restaurants near you — in minutes
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 20, flexWrap: "wrap" }}>
              {["🕐 Fast delivery", "⭐ Top-rated", "🔒 Secure checkout"].map(b => (
                <span key={b} style={{ color: "rgba(255,255,255,0.9)", fontSize: 13, fontWeight: 700 }}>{b}</span>
              ))}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "clamp(24px,4vw,40px) clamp(16px,3vw,32px) 60px" }}>

          {/* ── Service type chips ───────────────────────────────────────────── */}
          <div style={{ marginBottom: 36 }}>
            <h2 style={{ fontWeight: 900, fontSize: "clamp(17px,2.5vw,21px)", color: "#111", marginBottom: 16, letterSpacing: "-0.4px" }}>
              What are you in the mood for?
            </h2>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
              gap: 12,
            }}>
              {SERVICES.map(s => (
                <div
                  key={s.id}
                  className="svc-chip"
                  onClick={() => setActiveService(s.id)}
                  style={{
                    background: activeService === s.id ? s.bg : "#fff",
                    border: activeService === s.id ? `2.5px solid ${s.color}` : "1.5px solid #EBEBEB",
                    borderRadius: 16, padding: "18px 10px",
                    textAlign: "center",
                    boxShadow: activeService === s.id
                      ? `0 4px 16px ${s.color}28`
                      : "0 1px 4px rgba(0,0,0,0.04)",
                  }}
                >
                  <div style={{ fontSize: "clamp(26px,3.5vw,36px)", marginBottom: 6, lineHeight: 1 }}>{s.emoji}</div>
                  <div style={{
                    fontWeight: 800, fontSize: "clamp(10px,1.5vw,12px)",
                    color: activeService === s.id ? s.color : "#4B5563",
                  }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Category pills ───────────────────────────────────────────────── */}
          <div style={{ marginBottom: 32 }}>
            <div className="scrollbar-hide" style={{
              display: "flex", gap: 10, overflowX: "auto",
              paddingBottom: 4, WebkitOverflowScrolling: "touch",
            }}>
              <button
                className="cat-pill"
                onClick={() => handleCategoryClick("")}
                style={{
                  flexShrink: 0, padding: "9px 20px", borderRadius: 28,
                  border: !activeCategory ? `2px solid #FF3008` : "1.5px solid #E5E7EB",
                  background: !activeCategory ? "#FF3008" : "#fff",
                  color: !activeCategory ? "#fff" : "#374151",
                  fontWeight: 800, fontSize: 13, cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                All
              </button>
              {CATEGORIES.map(c => {
                const isActive = activeCategory === c.label;
                return (
                  <button
                    key={c.label}
                    className="cat-pill"
                    onClick={() => handleCategoryClick(c.label)}
                    style={{
                      flexShrink: 0, display: "flex", alignItems: "center", gap: 7,
                      padding: "9px 18px", borderRadius: 28,
                      border: isActive ? `2px solid #FF3008` : "1.5px solid #E5E7EB",
                      background: isActive ? "#FFF5F5" : "#fff",
                      cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    <span style={{ fontSize: 16 }}>{c.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: isActive ? "#FF3008" : "#374151" }}>
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Promo banner ─────────────────────────────────────────────────── */}
          <div style={{
            background: "linear-gradient(135deg, #111827 0%, #1F2937 100%)",
            borderRadius: 20, padding: "clamp(20px,3vw,30px) clamp(20px,4vw,40px)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: 36, flexWrap: "wrap", gap: 16,
            boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", right: -30, top: -30, width: 160, height: 160,
              background: "rgba(255,48,8,0.15)", borderRadius: "50%",
            }} />
            <div style={{ position: "relative" }}>
              <div style={{
                color: "#FF3008", fontSize: 11, fontWeight: 900,
                letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8,
              }}>
                🔥 Limited time offer
              </div>
              <div style={{ color: "#fff", fontSize: "clamp(15px,2.5vw,20px)", fontWeight: 900, marginBottom: 6 }}>
                Free delivery on your first order 🎉
              </div>
              <div style={{ color: "#9CA3AF", fontSize: 13, fontWeight: 600 }}>
                Use code <span style={{ color: "#fff", fontWeight: 900 }}>WELCOME50</span> at checkout
              </div>
            </div>
            <button
              onClick={() => navigate("/cart")}
              style={{
                background: "#FF3008", color: "#fff", border: "none",
                borderRadius: 14, padding: "13px 28px", fontWeight: 900,
                fontSize: 14, cursor: "pointer", fontFamily: "inherit",
                flexShrink: 0, position: "relative",
                boxShadow: "0 4px 16px rgba(255,48,8,0.4)",
              }}
            >
              Order now →
            </button>
          </div>

          {/* ── Restaurant list header ────────────────────────────────────────── */}
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12,
          }}>
            <div>
              <h2 style={{ fontWeight: 900, fontSize: "clamp(17px,2.5vw,21px)", color: "#111", margin: 0, letterSpacing: "-0.4px" }}>
                {search
                  ? `Results for "${search}"`
                  : activeCategory
                  ? `${activeCategory} restaurants`
                  : "Restaurants near you"}
              </h2>
              {!loading && (
                <p style={{ color: "#6B7280", fontSize: 13, fontWeight: 600, marginTop: 4 }}>
                  {restaurants.length} {restaurants.length === 1 ? "restaurant" : "restaurants"} found · Delivering now
                </p>
              )}
            </div>

            {/* Sort buttons */}
            <div style={{ display: "flex", gap: 8 }}>
              {(["distance", "name"] as const).map(opt => (
                <button
                  key={opt}
                  className="sort-btn"
                  onClick={() => setSortBy(opt)}
                  style={{
                    padding: "8px 16px", borderRadius: 24,
                    border: sortBy === opt ? "2px solid #FF3008" : "1.5px solid #E5E7EB",
                    background: sortBy === opt ? "#FFF5F5" : "#fff",
                    color: sortBy === opt ? "#FF3008" : "#6B7280",
                    fontWeight: 800, fontSize: 13, cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {opt === "distance" ? "📍 Nearest" : "🔤 A–Z"}
                </button>
              ))}
            </div>
          </div>

          {/* ── Loading skeletons ─────────────────────────────────────────────── */}
          {(loading || !location) ? (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 20,
            }}>
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : restaurants.length > 0 ? (
            /* ── Restaurant grid ──────────────────────────────────────────────── */
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 20,
            }}>
              {sorted.map((res) => {
                const [resLng, resLat] = res.autoLocation.coordinates;
                const distance = getDistanceKm(
                  location.latitude, location.longitude, resLat, resLng
                );
                return (
                  <div key={res._id} className="res-card-wrap">
                    <RestaurantCard
                      id={res._id}
                      name={res.name}
                      image={res.image ?? ""}
                      distance={`${distance}`}
                      isOpen={res.isOpen}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── Empty state ──────────────────────────────────────────────────── */
            <div style={{ textAlign: "center", padding: "80px 0" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🍽️</div>
              <p style={{ fontSize: 22, fontWeight: 900, color: "#374151", marginBottom: 10 }}>
                No restaurants found
              </p>
              <p style={{ color: "#9CA3AF", fontSize: 15, fontWeight: 600, marginBottom: 24 }}>
                {search ? `No results for "${search}"` : "No restaurants available in your area yet"}
              </p>
              {(search || activeCategory) && (
                <button
                  onClick={() => { setSearchParams({}); setActiveCategory(null); }}
                  style={{
                    background: "#FF3008", color: "#fff", border: "none",
                    borderRadius: 12, padding: "12px 28px",
                    fontWeight: 800, fontSize: 14, cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* ── DashPass upsell ───────────────────────────────────────────────── */}
          {!loading && restaurants.length > 0 && (
            <div style={{
              marginTop: 56,
              borderRadius: 20,
              background: "linear-gradient(135deg, #FF3008 0%, #FF6542 100%)",
              padding: "clamp(22px,3vw,36px) clamp(20px,4vw,40px)",
              display: "flex", alignItems: "center", gap: 20,
              flexWrap: "wrap",
              boxShadow: "0 8px 32px rgba(255,48,8,0.25)",
            }}>
              <div style={{ fontSize: 56, lineHeight: 1 }}>🏅</div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 11, fontWeight: 900, letterSpacing: "2px", marginBottom: 6 }}>
                  DASHPASS MEMBERSHIP
                </div>
                <h3 style={{ color: "#fff", fontSize: "clamp(16px,2.5vw,22px)", fontWeight: 900, marginBottom: 6 }}>
                  ₹0 delivery fees on every order
                </h3>
                <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: 600 }}>
                  Try free for 30 days · Cancel anytime
                </p>
              </div>
              <button style={{
                background: "#fff", color: "#FF3008",
                border: "none", borderRadius: 14,
                padding: "13px 28px", fontWeight: 900,
                fontSize: 14, cursor: "pointer",
                fontFamily: "inherit", flexShrink: 0,
                boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              }}>
                Try DashPass Free →
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Home;
