import axiosInstance from '../utils/axiosInstance';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Lưu token vào AsyncStorage
const setToken = async (token) => {
  try {
    await AsyncStorage.setItem('accessToken', token);
  } catch (error) {
    console.error('Error saving token:', error);
  }
};

// Lấy token từ AsyncStorage
const getToken = async () => {
  try {
    return await AsyncStorage.getItem('accessToken');
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

// Xóa token
const removeToken = async () => {
  try {
    await AsyncStorage.removeItem('accessToken');
  } catch (error) {
    console.error('Error removing token:', error);
  }
};

// Đăng ký
export const register = async (userData) => {
  try {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Lỗi kết nối' };
  }
};

// Đăng nhập
export const login = async (credentials) => {
  try {
    const response = await axiosInstance.post('/auth/login', credentials);
    
    // Lưu token nếu đăng nhập thành công
    if (response.data.success && response.data.data.accessToken) {
      await setToken(response.data.data.accessToken);
    }
    
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Lỗi kết nối' };
  }
};

// Kiểm tra trạng thái đăng nhập
export const checkAuthStatus = async () => {
  try {
    const token = await getToken();
    if (!token) {
      return { isAuthenticated: false };
    }
    
    const response = await axiosInstance.get('/auth/me');
    return {
      isAuthenticated: true,
      user: response.data.data.user
    };
  } catch (error) {
    await removeToken();
    return { isAuthenticated: false };
  }
};

export { getToken, setToken, removeToken }; 