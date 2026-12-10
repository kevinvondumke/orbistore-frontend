import axios from "axios";

const configuredUrl = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD && import.meta.env.MODE === "production" &&
    (!configuredUrl || !configuredUrl.startsWith("https://"))) {
  throw new Error("Production requires VITE_API_URL to be an HTTPS API URL.");
}

const api = axios.create({
  baseURL: configuredUrl || "http://localhost:4400/api",
  withCredentials: true,
});

export default api;
