import { useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import toast from "react-hot-toast";
import { BiLogOut, BiShield, BiUser, BiStore, BiBarChart } from "react-icons/bi";
import { FaMotorcycle } from "react-icons/fa";

const AdminAccount = () => {
  const { user, setUser, setIsAuth } = useAppData();
  const firstLetter = user?.name.charAt(0).toUpperCase();
  const navigate = useNavigate();

  const logoutHandler = () => {
    localStorage.setItem("token", "");
    setUser(null);
    setIsAuth(false);
    navigate("/login");
    toast.success("Logout success");
  };

  const stats = [
    { label: "Total Users",       value: "—", emoji: "👥" },
    { label: "Restaurants",       value: "—", emoji: "🍽️" },
    { label: "Active Riders",     value: "—", emoji: "🛵" },
    { label: "Orders Today",      value: "—", emoji: "📦" },
  ];

  const menuItems = [
    { icon: <BiUser size={18} color="#FF3008" />,       label: "Manage Users",       action: () => navigate("/") },
    { icon: <BiStore size={18} color="#FF3008" />,      label: "Manage Restaurants", action: () => navigate("/") },
    { icon: <FaMotorcycle size={18} color="#FF3008" />,  label: "Manage Riders",      action: () => navigate("/") },
    { icon: <BiBarChart size={18} color="#FF3008" />,   label: "Platform Analytics", action: () => navigate("/") },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: "#FAFAFA",
      padding: "clamp(16px,3vw,32px)", fontFamily: "'Nunito','DM Sans',sans-serif",
      display: "flex", justifyContent: "center",
    }}>
      <div style={{ width: "100%", maxWidth: 480, display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Profile card */}
        <div style={{
          background: "#fff", borderRadius: 16, border: "1.5px solid #F0F0F0",
          boxShadow: "0 2px 12px rgba(0,0,0,0.05)", overflow: "hidden",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px", borderBottom: "1.5px solid #F0F0F0" }}>
            <div style={{
              width: 52, height: 52, borderRadius: "50%", background: "#FF3008",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, fontWeight: 900, color: "#fff", flexShrink: 0,
              boxShadow: "0 2px 8px rgba(255,48,8,0.3)",
            }}>{firstLetter}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 900, fontSize: 16, color: "#111827" }}>{user?.name}</span>
                <span style={{ background: "#EDE7F6", color: "#4527A0", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 800 }}>Admin</span>
              </div>
              <p style={{ fontSize: 13, color: "#9CA3AF", margin: "2px 0 0" }}>{user?.email}</p>
            </div>
            {/* Shield icon */}
            <div style={{
              width: 36, height: 36, borderRadius: 10, background: "#EDE7F6",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <BiShield size={20} color="#4527A0" />
            </div>
          </div>

          {/* Stats grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "#F0F0F0", borderBottom: "1.5px solid #F0F0F0" }}>
            {stats.map((s, i) => (
              <div key={i} style={{ background: "#fff", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 20 }}>{s.emoji}</span>
                <span style={{ fontWeight: 900, fontSize: 18, color: "#111827" }}>{s.value}</span>
                <span style={{ fontSize: 12, color: "#9CA3AF", fontWeight: 700 }}>{s.label}</span>
              </div>
            ))}
          </div>

          {/* Menu */}
          {menuItems.map((item, i) => (
            <div key={i} onClick={item.action}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 24px", borderBottom: "1.5px solid #F0F0F0", cursor: "pointer" }}
              onMouseEnter={e => e.currentTarget.style.background = "#FFF5F5"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {item.icon}
              <span style={{ fontWeight: 700, fontSize: 14, color: "#374151" }}>{item.label}</span>
              <span style={{ marginLeft: "auto", color: "#D1D5DB", fontSize: 18 }}>›</span>
            </div>
          ))}

          <div onClick={logoutHandler}
            style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 24px", cursor: "pointer" }}
            onMouseEnter={e => e.currentTarget.style.background = "#FFF5F5"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <BiLogOut size={18} color="#FF3008" />
            <span style={{ fontWeight: 700, fontSize: 14, color: "#FF3008" }}>Logout</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminAccount;
