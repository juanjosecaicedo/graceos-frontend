import axios from "axios";


const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_LARAVEL_API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export default api;