
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
    console.error("VITE_API_URL is not configured!");
}

export const API_BASE_URL = API_URL?.replace(/\/+$/, "");

export default API_BASE_URL;
