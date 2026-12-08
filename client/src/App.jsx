// Providers from the outside in: the router, the user, the settings (they need the user to save the
// language), then the live connection (it needs the user's id).
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import { RealtimeProvider } from "./context/RealtimeContext";
import Layout from "./components/layout/Layout";
import AppRoutes from "./routes";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <RealtimeProvider>
            <Layout>
              <AppRoutes />
            </Layout>
          </RealtimeProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
