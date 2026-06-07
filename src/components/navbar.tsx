import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useAppData } from "../context/AppContext";
import { useEffect, useState } from "react";
import { CgShoppingCart } from "react-icons/cg";
import { BiMapPin, BiSearch } from "react-icons/bi";

const Navbar = () => {
  const { isAuth, city, quauntity } = useAppData();
  const currLocation = useLocation();

  const isHomePage = currLocation.pathname === "/";

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search) {
        setSearchParams({ search });
      } else {
        setSearchParams({});
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <style>{`
        .nav-link-hover { transition: color 0.15s ease, opacity 0.15s ease; }
        .nav-link-hover:hover { opacity: 0.75; }
        .cart-icon-wrap { transition: transform 0.2s ease; }
        .cart-icon-wrap:hover { transform: scale(1.1); }
        .search-input:focus { outline: none; }
        .mobile-search-toggle { display: none; }

        @media (max-width: 640px) {
          .desktop-search { display: none !important; }
          .mobile-search-toggle { display: flex !important; }
          .nav-city { display: none !important; }
        }
        @media (min-width: 641px) {
          .mobile-search-bar { display: none !important; }
        }
      `}</style>

      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "#fff",
        boxShadow: scrolled
          ? "0 2px 20px rgba(0,0,0,0.1)"
          : "0 1px 0 #F0F0F0",
        transition: "box-shadow 0.25s ease",
        fontFamily: "'Nunito', 'DM Sans', sans-serif",
      }}>
        {/* ── Main nav row ─────────────────────────────────────────────────────── */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          maxWidth: 1280, margin: "0 auto",
          padding: "0 clamp(16px,3vw,32px)",
          height: 64, gap: 12,
        }}>
          {/* Logo */}
          <Link
            to="/"
            style={{
              display: "flex", alignItems: "center", gap: 8,
              textDecoration: "none", flexShrink: 0,
            }}
          >
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "#FF3008", display: "flex",
              alignItems: "center", justifyContent: "center",
              boxShadow: "0 2px 8px rgba(255,48,8,0.3)",
            }}>
              <span style={{ fontSize: 18 }}>🚪</span>
            </div>
            <span style={{
              fontWeight: 900, fontSize: "clamp(18px,3vw,22px)",
              color: "#FF3008", letterSpacing: "-0.5px",
            }}>
              DoorDash
            </span>
          </Link>

          {/* City pill — desktop */}
          {city && (
            <div
              className="nav-city"
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "#FFF5F5", border: "1.5px solid #FFE4E1",
                borderRadius: 24, padding: "6px 14px", flexShrink: 0,
              }}
            >
              <BiMapPin style={{ color: "#FF3008", flexShrink: 0 }} size={14} />
              <span style={{
                fontSize: 13, fontWeight: 700, color: "#374151",
                maxWidth: 140, overflow: "hidden",
                textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {city}
              </span>
            </div>
          )}

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Mobile search toggle */}
          {isHomePage && (
            <button
              className="mobile-search-toggle"
              onClick={() => setMobileSearchOpen(p => !p)}
              style={{
                display: "none",
                alignItems: "center", justifyContent: "center",
                background: "#F7F7F7", border: "1.5px solid #EBEBEB",
                borderRadius: 10, width: 38, height: 38, cursor: "pointer",
              }}
            >
              <BiSearch size={18} color="#374151" />
            </button>
          )}

          {/* Cart */}
          <Link
            to="/cart"
            className="cart-icon-wrap"
            style={{
              position: "relative", textDecoration: "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "#FFF5F5", border: "1.5px solid #FFE4E1",
              borderRadius: 12, width: 42, height: 42, flexShrink: 0,
            }}
          >
            <CgShoppingCart size={22} color="#FF3008" />
            {quauntity > 0 && (
              <span style={{
                position: "absolute", top: -7, right: -7,
                background: "#FF3008", color: "#fff",
                width: 20, height: 20, borderRadius: "50%",
                fontSize: 11, fontWeight: 900,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 2px 6px rgba(255,48,8,0.4)",
              }}>
                {quauntity > 9 ? "9+" : quauntity}
              </span>
            )}
          </Link>

          {/* Auth button */}
          {isAuth ? (
            <Link
              to="/account"
              className="nav-link-hover"
              style={{
                display: "flex", alignItems: "center", gap: 8,
                background: "#FF3008", color: "#fff",
                borderRadius: 12, padding: "9px 18px",
                fontWeight: 800, fontSize: 13,
                textDecoration: "none", flexShrink: 0,
                boxShadow: "0 2px 8px rgba(255,48,8,0.28)",
              }}
            >
              <span style={{ fontSize: 15 }}>👤</span>
              Account
            </Link>
          ) : (
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <Link
                to="/login"
                className="nav-link-hover"
                style={{
                  padding: "9px 16px", borderRadius: 12,
                  border: "2px solid #FF3008", background: "transparent",
                  color: "#FF3008", fontWeight: 800, fontSize: 13,
                  textDecoration: "none",
                }}
              >
                Log in
              </Link>
              <Link
                to="/login"
                className="nav-link-hover"
                style={{
                  padding: "9px 16px", borderRadius: 12,
                  border: "none", background: "#FF3008",
                  color: "#fff", fontWeight: 800, fontSize: 13,
                  textDecoration: "none",
                  boxShadow: "0 2px 8px rgba(255,48,8,0.28)",
                }}
              >
                Sign up
              </Link>
            </div>
          )}
        </div>

        
        {/* ── Mobile search bar (toggled) ───────────────────────────────────────── */}
        {isHomePage && mobileSearchOpen && (
          <div
            className="mobile-search-bar"
            style={{
              borderTop: "1px solid #F0F0F0",
              padding: "10px 16px",
            }}
          >
            <div style={{
              display: "flex", alignItems: "center",
              background: "#F7F7F7", border: "1.5px solid #EBEBEB",
              borderRadius: 14, padding: "0 14px", height: 44,
            }}>
              <BiSearch size={16} color="#9CA3AF" style={{ flexShrink: 0, marginRight: 10 }} />
              <input
                className="search-input"
                type="text"
                placeholder="Search restaurants..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
                style={{
                  flex: 1, border: "none", background: "transparent",
                  fontSize: 14, color: "#111", fontFamily: "inherit",
                  fontWeight: 600, outline: "none",
                }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  style={{
                    background: "none", border: "none",
                    cursor: "pointer", fontSize: 16, color: "#9CA3AF",
                  }}
                >✕</button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Navbar;
