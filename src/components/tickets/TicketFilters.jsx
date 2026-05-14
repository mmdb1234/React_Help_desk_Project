// src/components/tickets/TicketFilters.jsx
import React from 'react';

const TicketFilters = ({ filters, setFilters, userRole }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFilters({ status: '', priority: '', search: '' });
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="جستجو در تیکت‌ها..."
            className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 pr-10 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
          />
          <svg className="w-5 h-5 text-gray-400 absolute right-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
        {userRole !== 'customer' && (
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="border-2 border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="open">باز</option>
            <option value="in_progress">در حال بررسی</option>
            <option value="resolved">حل شده</option>
            <option value="closed">بسته شده</option>
          </select>
        )}
        
        <select
          name="priority"
          value={filters.priority}
          onChange={handleChange}
          className="border-2 border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
        >
          <option value="">همه اولویت‌ها</option>
          <option value="low">کم</option>
          <option value="medium">متوسط</option>
          <option value="high">بالا</option>
          <option value="urgent">فوری</option>
        </select>
        
        <button
          onClick={handleReset}
          className="bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg px-4 py-2 hover:from-gray-700 hover:to-gray-800 transition-all transform hover:scale-105 shadow-md"
        >
          <div className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>حذف فیلترها</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default TicketFilters;