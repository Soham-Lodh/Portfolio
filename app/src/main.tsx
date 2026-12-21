import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/space-grotesk";
import "@fontsource/playfair-display/latin-400-italic.css";
import App from "./App";
import "../index.css";

const root = document.getElementById("root")!;
const snapshot = document.getElementById("project-data");
const initialProjects = snapshot
  ? (JSON.parse(snapshot.textContent || "null") ?? undefined)
  : undefined;
const page = (
  <React.StrictMode>
    <App initialProjects={initialProjects} />
  </React.StrictMode>
);

if (root.hasChildNodes()) hydrateRoot(root, page);
else createRoot(root).render(page);
