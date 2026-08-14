import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';

const getRoleFromToken = (token) => {
  if (!token) return null;
  try {
    return jwtDecode(token).role;
  } catch {
    return null;
  }
};

const useAuthStore = create((set) => ({
  token: sessionStorage.getItem('auth_token') || null,
  isAuthenticated: !!sessionStorage.getItem('auth_token'),
  role: getRoleFromToken(sessionStorage.getItem('auth_token')),
  
  login: (token, role) => {
    sessionStorage.setItem('auth_token', token);
    set({ token, isAuthenticated: true, role: role || getRoleFromToken(token) });
  },
  
  logout: () => {
    sessionStorage.removeItem('auth_token');
    set({ token: null, isAuthenticated: false, role: null });
  },

  isTokenExpired: () => {
    const token = sessionStorage.getItem('auth_token');
    if (!token) return true;
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}));

export default useAuthStore;
