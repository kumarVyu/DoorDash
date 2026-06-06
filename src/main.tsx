import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AppProvider } from "./context/AppContext.tsx";
import "leaflet/dist/leaflet.css";
import { SocketProvider } from "./context/SocketContext.tsx";

export const authService = "https://doordash-auth.onrender.com";
export const restaurantService = "https://restaurant-service-n0h9.onrender.com";
export const utilsService = "https://utils-service-hkrl.onrender.com";
export const realtimeService = "https://realtime-service-lg1w.onrender.com";
export const riderService = "https://rider-service-0enb.onrender.com";
export const adminService = "https://doordash-admin.onrender.com";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId="392079314444-86pbm91ukq2u7cvnhk0ajn6o8tatlpv1.apps.googleusercontent.com">
      <AppProvider>
        <SocketProvider>
          <App />
        </SocketProvider>
      </AppProvider>
    </GoogleOAuthProvider>
  </StrictMode>
);
