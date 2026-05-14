// src/services/auth.js
import api from './api';
import { 
  setTokens, 
  clearTokens, 
  setUser, 
  getUser,
  getAccessToken,
  isTokenValid 
} from './tokenService';

export const login = async (username, password) => {
  try {
    const response = await api.post('/token/', { username, password });
    const { access, refresh } = response.data;
    
    setTokens(access, refresh);
    
    // dict user data
    try {
      const parts = access.split('.');
      const payload = JSON.parse(atob(parts[1]));
      const userId = payload.user_id;
      
      if (userId) {
        const userResponse = await api.get(`/users/${userId}/`);
        setUser(userResponse.data);
        return { success: true, user: userResponse.data };
      }
    } catch (decodeError) {
      console.error('Error decoding token:', decodeError);
    }
    
    return { success: true, user: null };
  } catch (error) {
    console.error('Login error:', error);
    return { 
      success: false, 
      error: error.response?.data?.detail || 'خطا در ورود به سیستم' 
    };
  }
};

export const register = async (userData) => {
  try {
    // delete confirm password
    const { confirmPassword, ...dataToSend } = userData;
    
    const response = await api.post('/users/register/', dataToSend);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Register error:', error);
    
    if (error.response?.data) {
      // make data Template
      const serverErrors = error.response.data;
      const formattedErrors = {};
      
      
      if (typeof serverErrors === 'object') {
        Object.keys(serverErrors).forEach(key => {
          if (key === 'username') formattedErrors.username = serverErrors.username[0];
          else if (key === 'email') formattedErrors.email = serverErrors.email[0];
          else if (key === 'password') formattedErrors.password = serverErrors.password[0];
          else if (key === 'phone') formattedErrors.phone = serverErrors.phone[0];
          else if (key === 'non_field_errors') formattedErrors.general = serverErrors.non_field_errors[0];
          else formattedErrors.general = 'خطا در ثبت‌نام';
        });
      }
      
      return { 
        success: false, 
        error: formattedErrors 
      };
    }
    
    return { 
      success: false, 
      error: { general: 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.' }
    };
  }
};
export const logout = () => {
  clearTokens();
  window.location.href = '/login';
};

export const isTokenChecked = () => {
  return isTokenValid();
};

export { getAccessToken, getUser, clearTokens, setTokens };