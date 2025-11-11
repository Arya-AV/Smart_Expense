import React, { createContext, useReducer, useContext, useEffect } from "react";
import { useNavigate } from 'react-router-dom'
import { authService } from "../services/auth";

export const AuthContext = createContext();

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

const STORAGE_KEYS = {
  AUTH_TOKEN: "authToken",
  AUTH_USER: "authUser",
};

const AUTH_ACTIONS = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGOUT: "LOGOUT",
  SET_ERROR: "SET_ERROR",
  LOADING: "LOADING",
  CLEAR_ERROR: "CLEAR_ERROR",
};

function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...initialState,
        loading: false,
        token: null,
        isAuthenticated: false,
      };

    case AUTH_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case AUTH_ACTIONS.LOADING:
      return { ...state, loading: action.payload };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeAuth = () => {
      // 🚨 EMERGENCY SIMPLIFIED VERSION - NO LOOPS
      try {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const storedUserStr = localStorage.getItem(STORAGE_KEYS.AUTH_USER);

        if (token && storedUserStr && storedUserStr !== 'undefined') {
          try {
            const storedUser = JSON.parse(storedUserStr);
            if (storedUser && storedUser.id) {
              dispatch({
                type: AUTH_ACTIONS.LOGIN_SUCCESS,
                payload: { user: storedUser, token }
              });
            } else {
              localStorage.clear();
              dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
            }
          } catch {
            localStorage.clear();
            dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
          }
        } else {
          localStorage.clear();
          dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
        }
      } catch {
        localStorage.clear();
        dispatch({ type: AUTH_ACTIONS.LOADING, payload: false });
      }
    };

    initializeAuth();
  }, []); // 🔥 EMPTY DEPENDENCY ARRAY TO PREVENT LOOPS

  const login = async (credentials) => {
    dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
    try {
      const response = await authService.login(credentials);
      
      const user = response.data?.user || response.user;
      const token = response.data?.token || response.token;

      if (user && token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user));
        
        dispatch({ 
          type: AUTH_ACTIONS.LOGIN_SUCCESS, 
          payload: { user, token } 
        });

        // Navigate AFTER state update
        setTimeout(() => navigate('/dashboard'), 100);
        
        return { success: true, data: { user, token } };
      } else {
        throw new Error("Invalid response");
      }
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: error.message || "Login failed",
      });
      return { success: false, message: error.message };
    }
  };

  const register = async (userData) => {
    dispatch({ type: AUTH_ACTIONS.LOADING, payload: true });
    try {
      const response = await authService.register(userData);
      
      const user = response.data?.user || response.user;
      const token = response.data?.token || response.token;

      if (user && token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(user));
        
        dispatch({ 
          type: AUTH_ACTIONS.LOGIN_SUCCESS, 
          payload: { user, token } 
        });

        setTimeout(() => navigate('/dashboard'), 100);
        return { success: true, user, token };
      } else {
        throw new Error("Invalid response");
      }
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.SET_ERROR,
        payload: error.message || "Registration failed",
      });
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.clear();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
    navigate('/');
  };

  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        register,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};
