import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("mindtrace_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthSession();
    }
    return Promise.reject(error);
  },
);

export const setAuthSession = ({ token, user }) => {
  localStorage.setItem("mindtrace_token", token);
  localStorage.setItem("mindtrace_user", JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem("mindtrace_token");
  localStorage.removeItem("mindtrace_user");
  window.dispatchEvent(new Event("mindtrace:auth-cleared"));
};

export const getStoredUser = () => {
  const user = localStorage.getItem("mindtrace_user");
  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch {
    clearAuthSession();
    return null;
  }
};

// Auth
export const registerUser = (data) => api.post("/api/auth/register", data);
export const loginUser = (data) => api.post("/api/auth/login", data);
export const getCurrentUser = () => api.get("/api/auth/me");
export const logoutUser = () => api.post("/api/auth/logout");

// Mood
export const saveMoodCheckin = (data) => api.post("/api/mood/", data);
export const getMoodCheckins = () => api.get("/api/mood/");

// Habits
export const getHabits = (date) => api.get(date ? `/api/habits/?date=${date}` : "/api/habits/");
export const createHabit = (data) => api.post("/api/habits/", data);
export const updateHabit = (id, data) => api.patch(`/api/habits/${id}`, data);
export const deleteHabit = (id) => api.delete(`/api/habits/${id}`);

// Predictions
export const getPrediction = (data) => api.post("/api/predict/", data);
