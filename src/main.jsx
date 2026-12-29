import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";

import "./index.css";

import "./styles/starter.css";
import "./styles/layout.css";
import "./styles/dashboard.css";
import "./styles/resources.css";
import "./styles/academics.css";
import "./styles/profile.css";
import "./styles/analytics.css";
import "./styles/authentication.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);