import axios from "axios";

const instance = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL
});

const PUBLIC_PATHS = ["/login", "/register"];

// Attach the access token to every request
instance.interceptors.request.use(function (config) {
    const token = typeof window !== "undefined" ? window.localStorage.getItem('access_token') : null;
    if (token) {
        config.headers.Authorization = 'Bearer ' + token;
    }
    return config;
}, function (error) {
    return Promise.reject(error);
});

// Success: return the JSON body ({ data, message, ... })
// Error: return the error body too, so callers can read res.message
instance.interceptors.response.use(function (response) {
    if (response.data && response.data.data) return response.data;
    return response;
}, function (error) {
    const status = error.response?.status;
    const url = error.config?.url || "";

    // Token missing / invalid / expired: clear it and go to the login page
    if (status === 401 && !url.includes("/login") && typeof window !== "undefined") {
        window.localStorage.removeItem('access_token');
        if (!PUBLIC_PATHS.includes(window.location.pathname)) {
            window.location.href = "/login?expired=1";
        }
    }

    if (error.response && error.response.data) return error.response.data;
    return Promise.reject(error);
});

export default instance;
