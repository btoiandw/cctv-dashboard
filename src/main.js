import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.js";
import "./styles/theme.css";
import "./styles/base.css";
import "./styles/ui.css";
import "./styles/dashboard.css";
createRoot(document.getElementById("root")).render(React.createElement(App));
