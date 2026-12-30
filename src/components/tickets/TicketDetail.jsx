// src/components/tickets/TicketDetail.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getTicket, updateTicket } from '../../services/ticketService';
import { getMessages, sendMessage } from '../../services/messageService';
import websocketService from '../../services/websocketService';
import LoadingSpinner from '../common/LoadingSpinner';
import Navbar from '../common/Navbar';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [wsConnected, setWsConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // دریافت جزئیات تیکت
  const fetchTicket = async () => {
    try {
      const result = await getTicket(id);
      if (result.success) {
        setTicket(result.data);
        setNewStatus(result.data.status);
      } else {
        alert('خطا در دریافت اطلاعات تیکت');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Fetch ticket error:', error);
    }
  };

  // دریافت پیام‌ها
  const fetchMessages = async () => {
    try {
      const result = await getMessages(id);
      if (result.success) {
        console.log('Fetched messages:', result.data);
        setMessages(result.data);
      }
    } catch (error) {
      console.error('Fetch messages error:', error);
    }
  };

  // تنظیم WebSocket
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchTicket();
      await fetchMessages();
      setLoading(false);
    };
    
    init();

    // اتصال WebSocket
    const token = localStorage.getItem('access_token');
    if (token && id) {
      websocketService.connect(id, token);
      websocketService.addListener(handleWebSocketMessage);
      
      // بررسی اتصال WebSocket بعد از 1 ثانیه
      setTimeout(() => {
        setWsConnected(websocketService.isConnected);
      }, 1000);
    }

    return () => {
      websocketService.removeListener(handleWebSocketMessage);
      websocketService.disconnect();
    };
  }, [id]);

  // اسکرول به انتهای چت
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  const handleSendMessage = async (e) => {
  e.preventDefault();
  if (!newMessage.trim() && !attachment) return;

  setSending(true);
  
  const messageText = newMessage.trim();
  
  // فقط از WebSocket ارسال کن
  const messageData = {
    type: 'message',
    message: messageText,
    user_id: user.id,
    username: user.username,
    timestamp: new Date().toISOString()
  };
  
  const wsSent = websocketService.sendMessage(messageData);
  
  if (wsSent) {
    // پاک کردن فرم
    setNewMessage('');
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    
    // پیام را موقتاً به لیست اضافه کن (تا زمانی که از WebSocket بیاید)
    const tempMsg = {
      id: 'temp_' + Date.now(),
      message: messageText,
      sender: user.id,
      sender_username: user.username,
      created_at: new Date().toISOString(),
      is_read: false,
      is_temp: true
    };
    setMessages(prev => [...prev, tempMsg]);
    
  } else {
    // اگر WebSocket وصل نبود، از HTTP استفاده کن
    console.warn('WebSocket not connected, using HTTP fallback');
    const result = await sendMessage(id, messageText, user.id, attachment);
    if (result.success) {
      setNewMessage('');
      setAttachment(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await fetchMessages(); // رفرش لیست
    } else {
      alert('خطا در ارسال پیام');
    }
  }
  
  setSending(false);
    };

    const handleWebSocketMessage = (data) => {
        console.log('🔔 WebSocket message:', data);
  
    if (data.type === 'message') {
    // بررسی نکن پیام از خود کاربر است
        if (data.user_id === user?.id) {
        console.log('Skipping own message from WebSocket');
        return; // پیام خودش را نادیده بگیر (قبلاً اضافه شده)
        }
    
        // اضافه کردن پیام جدید از دیگران
        const newMsg = {
        id: data.message_id || Date.now(),
        message: data.message,
        sender: data.user_id,
        sender_username: data.username,
        created_at: data.created_at || new Date().toISOString(),
        is_read: false
    };
    
        setMessages(prev => {
        // جلوگیری از داپلیکیت
         if (prev.some(msg => msg.id === newMsg.id)) {
          return prev;
        }
        return [...prev, newMsg];
    });
    
  } else if (data.type === 'status_update') {
    setTicket(prev => ({ ...prev, status: data.status }));
  }
    };

  // تغییر وضعیت تیکت
  const handleStatusChange = async () => {
    try {
      const result = await updateTicket(id, { status: newStatus });
      if (result.success) {
        setTicket(prev => ({ ...prev, status: newStatus }));
        setShowStatusModal(false);
        
        // اطلاع‌رسانی از طریق WebSocket
        websocketService.sendMessage({
          type: 'status_update',
          status: newStatus,
          updated_by: user.username
        });
      } else {
        alert('خطا در تغییر وضعیت تیکت');
      }
    } catch (error) {
      console.error('Status change error:', error);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      open: { color: 'bg-yellow-100 text-yellow-800', text: 'باز' },
      in_progress: { color: 'bg-blue-100 text-blue-800', text: 'در حال بررسی' },
      resolved: { color: 'bg-green-100 text-green-800', text: 'حل شده' },
      closed: { color: 'bg-gray-100 text-gray-800', text: 'بسته شده' }
    };
    return badges[status] || badges.open;
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: { color: 'bg-green-100 text-green-800', text: 'کم' },
      medium: { color: 'bg-yellow-100 text-yellow-800', text: 'متوسط' },
      high: { color: 'bg-orange-100 text-orange-800', text: 'بالا' },
      urgent: { color: 'bg-red-100 text-red-800', text: 'فوری' }
    };
    return badges[priority] || badges.low;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'همین الان';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('fa-IR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'تاریخ نامعتبر';
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!ticket) return null;

  const statusBadge = getStatusBadge(ticket.status);
  const priorityBadge = getPriorityBadge(ticket.priority);
  const canChangeStatus = user?.role === 'admin' || user?.role === 'support';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span>بازگشت به لیست تیکت‌ها</span>
          </button>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white mb-2">{ticket.title}</h1>
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusBadge.color}`}>
                      {statusBadge.text}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityBadge.color}`}>
                      اولویت: {priorityBadge.text}
                    </span>
                  </div>
                </div>
                
                {canChangeStatus && (
                  <button
                    onClick={() => setShowStatusModal(true)}
                    className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>تغییر وضعیت</span>
                  </button>
                )}
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-gray-600">کاربر:</span>
                  <span className="font-medium text-gray-800">{ticket.customer_name}</span>
                </div>
                
                {user?.can_view_categories && (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                    </svg>
                    <span className="text-gray-600">دسته‌بندی</span>
                    <span className="font-medium text-gray-800">{ticket.category_name || 'بدون دسته‌بندی'}</span>
                  </div>
                )}

                {ticket.assigned_to_name && (
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span className="text-gray-600">پشتیبان:</span>
                    <span className="font-medium text-gray-800">{ticket.assigned_to_name || 'تعیین نشده'}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-gray-600">ایجاد:</span>
                  <span className="font-medium text-gray-800">{formatDate(ticket.created_at)}</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">توضیحات تیکت</h3>
                <p className="text-gray-700 leading-relaxed">{ticket.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Section */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <h2 className="text-lg font-semibold text-gray-800">گفتگوی تیکت</h2>
                <span className={`text-sm px-2 py-1 rounded-full ${wsConnected ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                  {wsConnected ? '🟢 آنلاین' : '🔴 قطع'}
                </span>
              </div>
              <div className="text-xs text-gray-400">
                {messages.length} پیام
              </div>
            </div>
          </div>

          {/* Messages Container */}
          <div className="h-[500px] overflow-y-auto p-6 space-y-4 bg-gray-50">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="text-gray-500">هیچ پیامی وجود ندارد</p>
                <p className="text-sm text-gray-400 mt-1">اولین پیام را شما ارسال کنید</p>
              </div>
            ) : (
              messages.map((message, index) => {
                // تشخیص مالک پیام - مقایسه sender ID با user ID
                const isOwnMessage = message.sender === user?.id;
                const senderName = isOwnMessage 
                  ? user?.username 
                  : (message.sender_username || ticket.customer_name);
                
                return (
                  <div
                    key={message.id || index}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  >
                    <div className={`max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                      <div className={`flex items-center gap-2 mb-1 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                        <span className="text-xs font-medium text-gray-600">
                          {senderName}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatDate(message.created_at)}
                        </span>
                      </div>
                      <div
                        className={`rounded-2xl px-4 py-2 shadow-sm ${
                          isOwnMessage
                            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                            : 'bg-white text-gray-800 border border-gray-200'
                        }`}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                          {message.message}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t bg-white">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="پیام خود را بنویسید..."
                  rows="2"
                  className="w-full px-4 py-2 pl-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute left-3 bottom-2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={(e) => setAttachment(e.target.files[0])}
                  className="hidden"
                />
              </div>
              <button
                type="submit"
                disabled={sending || (!newMessage.trim() && !attachment)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {sending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
                <span>ارسال</span>
              </button>
            </div>
            {attachment && (
              <div className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{attachment.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="text-red-500 hover:text-red-700"
                >
                  حذف
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-t-2xl">
              <h2 className="text-xl font-bold text-white">تغییر وضعیت تیکت</h2>
            </div>
            
            <div className="p-6">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 transition-all"
              >
                <option value="open">باز</option>
                <option value="in_progress">در حال بررسی</option>
                <option value="resolved">حل شده</option>
                <option value="closed">بسته شده</option>
              </select>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all"
                >
                  انصراف
                </button>
                <button
                  onClick={handleStatusChange}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
                >
                  اعمال تغییرات
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketDetail;
