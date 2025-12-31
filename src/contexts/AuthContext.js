import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { register as registerApi, login as loginApi, checkAuthStatus } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      try {
        const authStatus = await checkAuthStatus();
        if (authStatus.isAuthenticated) {
          setUser(authStatus.user);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (err) {
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    setLoginLoading(true);
    setError(null);
    try {
      const res = await loginApi({ email, password });
      if (res.success && res.data.accessToken) {
        await AsyncStorage.setItem('accessToken', res.data.accessToken);
        if (res.data.refreshToken) {
          await AsyncStorage.setItem('refreshToken', res.data.refreshToken);
        }
        setUser(res.data.user);
        setIsAuthenticated(true);
        return true;
      } else {
        setError(res.message || 'Đăng nhập thất bại');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại');
      return false;
    } finally {
      setLoginLoading(false);
    }
  };

  const register = async (userData) => {
    setRegisterLoading(true);
    setError(null);
    try {
      const res = await registerApi(userData);
      if (res.success) {
        return true;
      } else {
        setError(res.message || 'Đăng ký thất bại');
        return false;
      }
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại');
      return false;
    } finally {
      setRegisterLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    await AsyncStorage.removeItem('accessToken');
    await AsyncStorage.removeItem('refreshToken');
    setUser(null);
    setIsAuthenticated(false);
    setIsLoading(false);
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, error, login, register, logout, clearError, loginLoading, registerLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { AuthContext }; 