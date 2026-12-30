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
    
    // دریافت اطلاعات کاربر با توکن جدید
    try {
      const userResponse = await api.get('/users/me/');
      setUser(userResponse.data);
      return { success: true, user: userResponse.data };
    } catch (userError) {
      console.error('Error fetching user profile:', userError);
    }
    
    return { success: true, user: null };
  } catch (error) {
    console.error('Login error:', error);
    return { 
      success: false, 
      error: error.response?.data?.detail
        || error.response?.data?.non_field_errors?.[0]
        || 'خطا در ورود به سیستم'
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
      // تبدیل خطاهای DRF به پیام قابل نمایش
      const serverErrors = error.response.data;
      const formattedErrors = {};
      
      if (typeof serverErrors === 'string') {
        formattedErrors.general = serverErrors;
      } else if (typeof serverErrors === 'object') {
        Object.keys(serverErrors).forEach(key => {
          const value = Array.isArray(serverErrors[key])
            ? serverErrors[key][0]
            : serverErrors[key];
          if (['username', 'email', 'password', 'phone'].includes(key)) {
            formattedErrors[key] = value;
          } else {
            formattedErrors.general = typeof value === 'string'
              ? value
              : 'خطا در ثبت‌نام';
          }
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