// src/components/tickets/TicketCard.jsx - نسخه ساده‌تر
import React from 'react';
import { useNavigate } from 'react-router-dom';

const TicketCard = ({ ticket, userRole, onAssignToMe, onStatusChange }) => {
  const navigate = useNavigate();

  const getStatusBadge = (status) => {
    const badges = {
      open: 'bg-yellow-100 text-yellow-800',
      in_progress: 'bg-blue-100 text-blue-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    return badges[priority] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      open: 'باز',
      in_progress: 'در حال بررسی',
      resolved: 'حل شده',
      closed: 'بسته شده'
    };
    return texts[status] || status;
  };

  const getPriorityText = (priority) => {
    const texts = {
      low: 'کم',
      medium: 'متوسط',
      high: 'بالا',
      urgent: 'فوری'
    };
    return texts[priority] || priority;
  };

  const handleCardClick = () => {
    navigate(`/tickets/${ticket.id}`);
  };

  const handleStatusChange = (e, newStatus) => {
    e.preventDefault();
    e.stopPropagation();
    onStatusChange(newStatus);
  };

  const handleAssignClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onAssignToMe();
  };

  return (
    <div className="group">
      <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
        {/* قسمت قابل کلیک برای لینک */}
        <div 
          onClick={handleCardClick}
          className="p-6 cursor-pointer transform hover:-translate-y-1 transition-all duration-300"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <h3 className="text-lg font-semibold text-gray-800">{ticket.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(ticket.status)}`}>
                  {getStatusText(ticket.status)}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(ticket.priority)}`}>
                  {getPriorityText(ticket.priority)}
                </span>
              </div>
              
              <p className="text-gray-600 text-sm line-clamp-2 mb-3">{ticket.description}</p>
              
              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>{ticket.customer_name}</span>
                </div>
                {ticket.assigned_to_name && (
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span>{ticket.assigned_to_name}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{new Date(ticket.created_at).toLocaleDateString('fa-IR')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* دکمه‌های عملیات - جدا از قسمت لینک */}
        {(userRole !== 'customer' && (!ticket.assigned_to || userRole !== 'customer')) && (
          <div className="px-6 pb-6 pt-0 border-t border-gray-100 bg-gray-50">
            <div className="flex justify-end gap-2 pt-4">
              {userRole !== 'customer' && !ticket.assigned_to && (
                <button
                  onClick={handleAssignClick}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>اختصاص به من</span>
                </button>
              )}
              
              {userRole !== 'customer' && (
                <select
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e, e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                >
                  <option value="open">🟡 باز</option>
                  <option value="in_progress">🔵 در حال بررسی</option>
                  <option value="resolved">🟢 حل شده</option>
                  <option value="closed">⚫ بسته شده</option>
                </select>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketCard;