import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import useAuthStore from '../store/authStore'

const mainUrl = 'http://192.168.0.116:5000'
const baseURL = `${mainUrl}/api/v1`

const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Automatically attach JWT token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // const storedAuth = localStorage.getItem("adminauth");

    // if (storedAuth) {
    //     const auth = JSON.parse(storedAuth);
    //     const token = auth?.state?.token;

    //     if (token) {
    //         config.headers.Authorization = `Bearer ${token}`;
    //     }
    // }

    return config
  },
  (error: AxiosError) => Promise.reject(error)
)

// Centralized response error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Handle expired or invalid authentication
      window.dispatchEvent(new Event('auth:unauthorized'))
    }

    return Promise.reject(error)
  }
)

export default api
