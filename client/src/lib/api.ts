import axios from 'axios';

const getApiBaseUrl = () => {
    if (process.env.NEXT_PUBLIC_API_URL) {
        return process.env.NEXT_PUBLIC_API_URL;
    }

    // In browser environment, use the current host if accessed via network
    if (typeof window !== 'undefined') {
        const { protocol, hostname } = window.location;
        // Assuming backend always runs on 4000
        return `${protocol}//${hostname}:4000/api`;
    }

    return 'http://localhost:4000/api';
};

const API_URL = getApiBaseUrl();

export const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
