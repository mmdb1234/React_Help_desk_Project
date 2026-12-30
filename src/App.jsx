// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PrivateRoute from './components/common/PrivateRoute';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import TicketList from './components/tickets/TicketList';
import Navbar from './components/common/Navbar';
import CreateTicket from './components/tickets/CreateTicket';
import CategoryManager from './components/category/CategoryManager';
import UserManager from './components/admin/UserManager';
import TicketDetail from './components/tickets/TicketDetail';


const Dashboard = () => {
  const { user } = useAuth();
  
  return (
    <div>
      <Navbar />
      <TicketList />
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/createtiket" element={<PrivateRoute> <CreateTicket /> </PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute> <Dashboard /> </PrivateRoute>} />
          <Route path="/categories" element={<PrivateRoute requireCategoryManager><CategoryManager /></PrivateRoute>} />
          <Route path="/users" element={<PrivateRoute> <UserManager /> </PrivateRoute>} />
          <Route path="/tickets/:id" element={<PrivateRoute> <TicketDetail /> </PrivateRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
