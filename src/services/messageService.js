// src/services/messageService.js
import api from './api';

export const getMessages = async (ticketId) => {
  try {
    const response = await api.get(`/chat-messages/?ticket=${ticketId}`);
    console.log('📥 Get messages response:', response.data);
    
    // pagination
    let messages = [];
    if (response.data && response.data.results) {
      messages = response.data.results;
    } else if (Array.isArray(response.data)) {
      messages = response.data;
    }
    
    return { 
      success: true, 
      data: messages 
    };
  } catch (error) {
    console.error('Get messages error:', error);
    return { 
      success: false, 
      error: error.response?.data?.message || 'خطا در دریافت پیام‌ها',
      data: [] 
    };
  }
};

export const sendMessage = async (ticketId, message, senderId, attachment = null) => {
  try {
    const formData = new FormData();
    formData.append('ticket', ticketId);
    formData.append('message', message);
    formData.append('sender', senderId);
    
    if (attachment) {
      formData.append('attachment', attachment);
    }
    
    const response = await api.post('/chat-messages/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('📤 Message sent via HTTP:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Send message error:', error);
    return { 
      success: false, 
      error: error.response?.data?.message || 'خطا در ارسال پیام' 
    };
  }
};