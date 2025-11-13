
import React from 'react';
import { LoginPage } from './components/LoginPage';
import { DashboardPage } from './components/DashboardPage';
import { useFirebase } from './hooks/useFirebase';
import { LandlineOrder, User, LineType, UserRole } from './types';
import { ToastProvider } from './contexts/ToastContext';

function App() {
  const { 
    currentUser, 
    allUsers,
    orders,
    notifications,
    login,
    logout,
    addOrder,
    updateOrder,
    addUser,
    authLoading,
    markNotificationsAsRead,
    changePassword,
    deleteNotifications,
  } = useFirebase();

  if (authLoading) {
    return (
        <div className="min-h-screen bg-[#1A1A1A] flex flex-col justify-center items-center text-white font-bold text-xl">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#70B62E] mb-4"></div>
            جاري تحميل النظام...
        </div>
    );
  }

  return (
    <ToastProvider>
        {!currentUser ? (
            <LoginPage onLogin={login} />
        ) : (
            <DashboardPage
              currentUser={currentUser}
              allUsers={allUsers}
              orders={orders}
              notifications={notifications}
              onAddOrder={addOrder}
              onUpdateOrder={updateOrder}
              onAddUser={addUser}
              onLogout={logout}
              onMarkNotificationsAsRead={markNotificationsAsRead}
              onChangePassword={changePassword}
              onDeleteNotifications={deleteNotifications}
            />
        )}
    </ToastProvider>
  );
}

export default App;