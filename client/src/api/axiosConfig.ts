import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

//adding a request to include the token in the header
API.interceptors.request.use((config) => {
    const userInfo = localStorage.getItem('userInfo');

    if (userInfo) {
        config.headers.Authorization = `Bearer ${JSON.parse(userInfo).token}`;
    }

    return config;
});

export default API;