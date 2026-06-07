import { useEffect, useState } from "react";
import type { IMenuItem, IRestaurant } from "../types";
import axios from "axios";
import { restaurantService } from "../main";
import AddRestaurant from "../components/AddRestaurant";
import RestaurantProfile from "../components/RestaurantProfile";
import MenuItems from "../components/MenuItems";
import AddMenuItem from "../components/AddMenuItem";
import RestaurantOrders from "../components/RestaurantOrders";

type SellerTab = "menu" | "add-item" | "sales";

const Restaurant = () => {
  const [restaurant, setRestaurant] = useState<IRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<SellerTab>("menu");

  const fetchMyRestaurant = async () => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/restaurant/my`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setRestaurant(data.restaurant || null);
      if (data.token) {
        localStorage.setItem("token", data.token);
        window.location.reload();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyRestaurant(); }, []);

  const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);

  const fetchMenuItems = async (restaurantId: string) => {
    try {
      const { data } = await axios.get(
        `${restaurantService}/api/item/all/${restaurantId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setMenuItems(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (restaurant?._id) fetchMenuItems(restaurant._id);
  }, [restaurant]);

  /* ── Loading ─────────────────────────────────────────────────────────────── */
  if (loading)
    return (
      <div style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "#FAFAFA", fontFamily: "'Nunito', 'DM Sans', sans-serif", gap: 16,
      }}>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{
          width: 44, height: 44, borderRadius: "50%",
          border: "3px solid #FFE4E1", borderTop: "3px solid #FF3008",
          animation: "spin 0.75s linear infinite",
        }} />
        <p style={{ color: "#9CA3AF", fontWeight: 700, fontSize: 14, margin: 0 }}>
          Loading your restaurant…
        </p>
      </div>
    );

  /* ── No restaurant yet ───────────────────────────────────────────────────── */
  if (!restaurant) return <AddRestaurant fetchMyRestaurant={fetchMyRestaurant} />;

  /* ── Tab definitions ─────────────────────────────────────────────────────── */
  const tabs: { key: SellerTab; label: string; emoji: string }[] = [
    { key: "menu",     label: "Menu Items", emoji: "🍽️" },
    { key: "add-item", label: "Add Item",   emoji: "➕"  },
    { key: "sales",    label: "Sales",      emoji: "📊"  },
  ];

  /* ── Main render ─────────────────────────────────────────────────────────── */
  return (
    <>
      <style>{`
        .dd-tab-btn {
          flex: 1; display: flex; align-items: center; justify-content: center;
          gap: 7px; padding: 14px 12px; border: none; background: transparent;
          font-family: 'Nunito', 'DM Sans', sans-serif; font-size: 13px;
          font-weight: 800; cursor: pointer;
          transition: color 0.15s ease, background 0.15s ease;
          color: #9CA3AF; border-bottom: 2.5px solid transparent; white-space: nowrap;
        }
        .dd-tab-btn:hover:not(.active) { color: #374151; background: #FFF5F5; }
        .dd-tab-btn.active { color: #FF3008; border-bottom-color: #FF3008; background: #FFF5F5; }
        .dd-card {
          background: #fff; border-radius: 16px;
          box-shadow: 0 1px 0 #F0F0F0, 0 2px 12px rgba(0,0,0,0.05);
          border: 1.5px solid #F0F0F0; overflow: hidden;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .dd-section { animation: fadeUp 0.3s ease both; }
      `}</style>

      <div style={{
        minHeight: "100vh", background: "#FAFAFA",
        fontFamily: "'Nunito', 'DM Sans', sans-serif",
        padding: "clamp(16px,3vw,32px) clamp(16px,3vw,32px) 48px",
      }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>

          {/* ── Restaurant Profile Card ─────────────────────────────────────── */}
          <div className="dd-card dd-section">
            <RestaurantProfile restaurant={restaurant} onUpdate={setRestaurant} isSeller={true} />
          </div>

          {/* ── Orders Card ────────────────────────────────────────────────── */}
          <div className="dd-card dd-section" style={{ animationDelay: "0.06s" }}>
            {/* Card header */}
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "18px 24px", borderBottom: "1.5px solid #F0F0F0",
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 10,
                background: "#FFF5F5", border: "1.5px solid #FFE4E1",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
              }}>🛵</div>
              <span style={{ fontWeight: 900, fontSize: 15, color: "#111827" }}>Active Orders</span>
              <span style={{
                marginLeft: "auto", background: "#FF3008", color: "#fff",
                borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 800, letterSpacing: 0.3,
              }}>LIVE</span>
            </div>
            <div style={{ padding: "20px 24px" }}>
              <RestaurantOrders restaurantId={restaurant._id} />
            </div>
          </div>

          {/* ── Tabs Card ──────────────────────────────────────────────────── */}
          <div className="dd-card dd-section" style={{ animationDelay: "0.12s" }}>
            {/* Tab strip */}
            <div style={{ display: "flex", borderBottom: "1.5px solid #F0F0F0" }}>
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`dd-tab-btn${tab === t.key ? " active" : ""}`}
                >
                  <span style={{ fontSize: 15 }}>{t.emoji}</span>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div style={{ padding: "24px" }}>
              {tab === "menu" && (
                <MenuItems
                  items={menuItems}
                  onItemDeleted={() => fetchMenuItems(restaurant._id)}
                  isSeller={true}
                />
              )}
              {tab === "add-item" && (
                <AddMenuItem onItemAdded={() => fetchMenuItems(restaurant._id)} />
              )}
              {tab === "sales" && (
                <div style={{
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  minHeight: 200, gap: 12, color: "#9CA3AF",
                }}>
                  <span style={{ fontSize: 48 }}>📊</span>
                  <p style={{ fontWeight: 700, fontSize: 15, margin: 0 }}>Sales analytics coming soon</p>
                  <p style={{ fontSize: 13, margin: 0 }}>Track revenue and performance here.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Restaurant;
