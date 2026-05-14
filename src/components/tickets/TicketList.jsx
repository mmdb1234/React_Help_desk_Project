// src/components/tickets/TicketList.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getTickets, updateTicket, assignTicketToMe } from '../../services/ticketService';
import TicketCard from './TicketCard';
import TicketFilters from './TicketFilters';
import LoadingSpinner from '../common/LoadingSpinner';

const TicketList = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0
  });
  const [filters, setFilters] = useState({
    status: user?.role === 'customer' ? '' : 'open',
    priority: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  const fetchTickets = async () => {
    setLoading(true);
    const params = {};
    
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.search) params.search = filters.search;
    
    const result = await getTickets(params);
    
    if (result.success) {
      // فیلتر بر اساس نقش کاربر
      let filteredData = result.data.results;
      if (user?.role === 'customer') {
        filteredData = filteredData.filter(t => t.customer_name === user.username);
      }
      setTickets(filteredData);
      setPagination({
        count: result.data.count,
        next: result.data.next,
        previous: result.data.previous,
      });
      
      // محاسبه آمار
      const statsData = {
        total: filteredData.length,
        open: filteredData.filter(t => t.status === 'open').length,
        in_progress: filteredData.filter(t => t.status === 'in_progress').length,
        resolved: filteredData.filter(t => t.status === 'resolved').length,
        closed: filteredData.filter(t => t.status === 'closed').length,
      };
      setStats(statsData);
    }
    setLoading(false);
  };

  const handleAssignToMe = async (ticketId) => {
    const result = await assignTicketToMe(ticketId,user.id);
    if (result.success) {
      fetchTickets();
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    const result = await updateTicket(ticketId, { status: newStatus });
    if (result.success) {
      fetchTickets();
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
      resolved: 'bg-green-100 text-green-800 border-green-200',
      closed: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">
                    {user?.role === 'customer' ? 'تیکت‌های من' : 'مدیریت تیکت‌ها'}
                  </h1>
                  <p className="text-gray-500 text-sm mt-1">
                    {user?.role === 'customer' 
                      ? 'پیگیری وضعیت تیکت‌های ثبت شده شما' 
                      : 'مشاهده و مدیریت تمام تیکت‌های سیستم'}
                  </p>
                </div>
              </div>
              
              {user?.role === 'customer' && (
                <Link
                  to="/createtiket"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all transform hover:scale-105"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>تیکت جدید</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-4 border-r-4 border-blue-500 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">کل تیکت‌ها</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-r-4 border-yellow-500 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">باز</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.open}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-r-4 border-blue-500 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">در حال بررسی</p>
                <p className="text-2xl font-bold text-blue-600">{stats.in_progress}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-r-4 border-green-500 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">حل شده</p>
                <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-r-4 border-gray-500 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">بسته شده</p>
                <p className="text-2xl font-bold text-gray-600">{stats.closed}</p>
              </div>
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <TicketFilters filters={filters} setFilters={setFilters} userRole={user?.role} />

        {/* Tickets List */}
        <div className="mt-6">
          {tickets.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-md">
              <svg className="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-500 text-lg">هیچ تیکتی یافت نشد</p>
              {user?.role === 'customer' && (
                <Link
                  to="/createtiket"
                  className="inline-block mt-4 text-blue-600 hover:text-blue-700 font-medium"
                >
                  ایجاد تیکت جدید
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {tickets.map(ticket => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  userRole={user?.role}
                  onAssignToMe={() => handleAssignToMe(ticket.id)}
                  onStatusChange={(status) => handleStatusChange(ticket.id, status)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.count > 0 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              disabled={!pagination.previous}
              onClick={() => {/* handle previous */}}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-all"
            >
              قبلی
            </button>
            <span className="px-4 py-2 bg-blue-600 text-white rounded-lg">
              ۱
            </span>
            <button
              disabled={!pagination.next}
              onClick={() => {/* handle next */}}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50 transition-all"
            >
              بعدی
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketList;