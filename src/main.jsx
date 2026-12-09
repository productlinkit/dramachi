import { createRoot } from "react-dom/client";
import "./styles/styles.css";
import "./styles/motion.css";
import "./styles/features.css";
import "./styles/vip.css";
import "./styles/system.css";
import App from "./App.jsx";
import { getState, setState } from "./store.js";

// Exposed for the headless checks in the scratchpad.
window.__dramachi = { getState, setState };

createRoot(document.getElementById("root")).render(<App />);
