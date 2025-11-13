
import React, { useState, useMemo, useEffect } from 'react';
import { User, LandlineOrder, UserRole, LineType, OrderStatus, Notification } from '../types';
import { OrderTable } from './OrderTable';
import { AddOrderModal } from './AddOrderModal';
import { EditOrderModal } from './EditOrderModal';
import { StatCard } from './StatCard';
import { AddUserModal } from './AddUserModal';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { useFirebase } from '../hooks/useFirebase';
import { NotificationsPanel } from './NotificationsPanel';
import { ChangePasswordModal } from './ChangePasswordModal';
import { useToast } from '../hooks/useToast';
import { Pagination } from './ui/Pagination';

const ITEMS_PER_PAGE = 10;

interface DashboardPageProps {
  currentUser: User;
  allUsers: User[];
  orders: LandlineOrder[];
  notifications: Notification[];
  onAddOrder: (phoneNumber: string, customerName: string, lineType: LineType, pkg: string) => Promise<void>;
  onUpdateOrder: (updatedOrder: LandlineOrder) => Promise<void>;
  onAddUser: (name: string, username: string, password: string, role: UserRole) => Promise<void>;
  onLogout: () => void;
  onMarkNotificationsAsRead: () => void;
  onChangePassword: (password: string) => Promise<void>;
  onDeleteNotifications: () => Promise<void>;
}

const PhoneIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
);
const WalletIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const SearchIcon = () => (
    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
    </svg>
);

const BellIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

const CogIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.532 1.532 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.532 1.532 0 01-.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.707a1 1 0 011.414 0L9 11.293V3a1 1 0 112 0v8.293l1.293-1.586a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const LockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 2a3 3 0 00-3 3v1H6a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2V8a2 2 0 00-2-2h-1V5a3 3 0 00-3-3zm-1 9a1 1 0 10-2 0v2a1 1 0 102 0v-2zm4-1a1 1 0 011 1v2a1 1 0 11-2 0v-2a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);


export const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser, allUsers, orders, notifications, onAddOrder, onUpdateOrder, onAddUser, onLogout, onMarkNotificationsAsRead, onChangePassword, onDeleteNotifications }) => {
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isAddUserModalOpen, setAddUserModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const [isChangePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  
  const [orderToDelete, setOrderToDelete] = useState<LandlineOrder | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<LandlineOrder | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  
  const { deleteOrder } = useFirebase();
  const { addToast } = useToast();

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1); // Reset to first page on search
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page on filter change
  }, [statusFilter]);
  
  useEffect(() => {
    if (isNotificationsOpen) {
        onMarkNotificationsAsRead();
    }
  }, [isNotificationsOpen, onMarkNotificationsAsRead]);

  const handleEditClick = (order: LandlineOrder) => {
    setSelectedOrder(order);
    setEditModalOpen(true);
  };
  
  const handleDeleteClick = (order: LandlineOrder) => {
    setOrderToDelete(order);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (orderToDelete) {
        try {
            await deleteOrder(orderToDelete.id);
            addToast('تم حذف الطلب بنجاح.', 'success');
        } catch(err: any) {
            addToast(err.message || 'فشل في حذف الطلب.', 'error');
        }
    }
    setDeleteModalOpen(false);
    setOrderToDelete(null);
  };
  
  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
  };

  const handleDeleteAllNotifications = async () => {
    if (notifications.length === 0) return;
    try {
        await onDeleteNotifications();
        addToast('تم حذف جميع الإشعارات.', 'success');
        setNotificationsOpen(false); // Close panel after deletion
    } catch (err: any) {
        addToast(err.message || 'فشل في حذف الإشعارات.', 'error');
    }
  };

  const stats = useMemo(() => {
      const totalLines = orders.length;
      const totalCommission = orders.reduce((sum, order) => sum + order.commission, 0);
      return { totalLines, totalCommission };
  }, [orders]);
  
  const existingUsernames = useMemo(() => allUsers.map(u => u.username), [allUsers]);

  const unreadNotificationsCount = useMemo(() => {
      return notifications.filter(n => !n.isRead).length;
  }, [notifications]);

  const filteredOrders = useMemo(() => {
    const term = debouncedSearchTerm.toLowerCase();
    
    return orders.filter(order => {
      if (statusFilter !== 'ALL' && order.status !== statusFilter) {
        return false;
      }
      if (!debouncedSearchTerm) {
        return true;
      }
      
      const phoneMatch = order.phoneNumber.includes(term);
      const nameMatch = order.customerName && order.customerName.toLowerCase().includes(term);
      const lineTypeMatch = order.lineType && order.lineType.toLowerCase().includes(term);
      const packageMatch = order.package && order.package.toLowerCase().includes(term);
      if (currentUser.role === UserRole.ADMIN) {
          const distributorMatch = order.distributorName.toLowerCase().includes(term);
          return phoneMatch || distributorMatch || nameMatch || lineTypeMatch || packageMatch;
      }
      return phoneMatch || nameMatch || lineTypeMatch || packageMatch;
    });
  }, [orders, debouncedSearchTerm, currentUser.role, statusFilter]);
  
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredOrders, currentPage]);

  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);


  const handleExportToExcel = () => {
    if (!filteredOrders.length) {
        addToast("لا توجد بيانات لتصديرها.", 'info');
        return;
    }

    const isAdmin = currentUser.role === UserRole.ADMIN;
    
    const headers = [
        'رقم الخط', 'اسم العميل', 'نوع الخط', 'الباقة',
        ...(isAdmin ? ['الموزع'] : []),
        'الحالة', 'العمولة (ج.م)', 'تاريخ الإضافة'
    ];

    const rows = filteredOrders.map(order => {
        const rowData = [
            order.phoneNumber,
            order.customerName,
            order.lineType,
            order.package || '-',
            ...(isAdmin ? [order.distributorName] : []),
            order.status,
            order.commission,
            new Date(order.createdAt).toLocaleDateString('ar-EG')
        ];
        return rowData.map(d => `"${String(d).replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    
    const date = new Date();
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const filename = `orders_export_${dateString}.csv`;

    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white p-4 sm:p-6 lg:p-8">
      <header className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold">لوحة التحكم</h1>
            <p className="text-gray-400">مرحباً, {currentUser.name}!</p>
        </div>
        <div className="flex items-center space-x-2 space-x-reverse">
            <button
                onClick={() => setAddModalOpen(true)}
                className="bg-[#70B62E] hover:bg-[#5a9425] text-white font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center"
                >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                إضافة خط جديد
            </button>
            <button
                onClick={handleExportToExcel}
                className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center"
            >
               <DownloadIcon />
                تصدير إلى Excel
            </button>
            {currentUser.role === UserRole.ADMIN && (
                <button
                    onClick={() => setAddUserModalOpen(true)}
                    className="bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 flex items-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 11a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1v-1z" />
                    </svg>
                    إضافة مستخدم
                </button>
            )}
             <div className="relative">
                {currentUser.role === UserRole.DISTRIBUTOR && (
                    <button onClick={() => setNotificationsOpen(prev => !prev)} className="text-gray-400 hover:text-white transition p-2 rounded-full hover:bg-gray-700/50">
                        <BellIcon />
                        {unreadNotificationsCount > 0 && (
                            <span className="absolute top-0 right-0 block h-5 w-5 transform -translate-y-1 translate-x-1">
                                <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75 animate-ping"></span>
                                <span className="relative inline-flex rounded-full h-5 w-5 bg-red-600 text-xs items-center justify-center">{unreadNotificationsCount}</span>
                            </span>
                        )}
                    </button>
                )}
                {isNotificationsOpen && (
                    <NotificationsPanel
                      notifications={notifications}
                      onClose={() => setNotificationsOpen(false)}
                      onDeleteAll={handleDeleteAllNotifications}
                    />
                )}
            </div>
             <button onClick={() => setChangePasswordModalOpen(true)} className="text-gray-400 hover:text-white transition flex items-center p-2 rounded-lg hover:bg-gray-700/50">
                <LockIcon />
                تغيير كلمة المرور
            </button>
            <button onClick={onLogout} className="text-gray-400 hover:text-white transition mr-2">
                تسجيل الخروج
            </button>
        </div>
      </header>

      <main>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
            <StatCard title="إجمالي الخطوط" value={stats.totalLines} icon={<PhoneIcon/>} color="bg-gray-700" />
            <StatCard title="إجمالي العمولات" value={`${stats.totalCommission} ج.م`} icon={<WalletIcon/>} color="bg-[#70B62E]" />
        </div>

        <div className="bg-[#2C2C2C] shadow-lg rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-300 mb-3">تصفية حسب الحالة</h3>
            <div className="flex flex-wrap items-center gap-2">
                <button
                    onClick={() => setStatusFilter('ALL')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                        statusFilter === 'ALL'
                        ? 'bg-[#70B62E] text-white'
                        : 'bg-[#3C3C3C] text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    الكل
                </button>
                {Object.values(OrderStatus).map(status => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                            statusFilter === status
                            ? 'bg-[#70B62E] text-white'
                            : 'bg-[#3C3C3C] text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        {status}
                    </button>
                ))}
                {(debouncedSearchTerm || statusFilter !== 'ALL') && (
                    <button
                        onClick={handleClearFilters}
                        className="flex items-center px-4 py-2 text-sm font-medium rounded-lg transition bg-red-800/50 text-red-300 hover:bg-red-700/50 border border-red-700/80 mr-auto"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 20 20" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        مسح الفلاتر
                    </button>
                )}
            </div>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
          <h2 className="text-2xl font-semibold">قائمة الطلبات</h2>
          <div className="relative w-full sm:w-auto">
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <SearchIcon />
              </span>
              <input
                  type="text"
                  placeholder={currentUser.role === UserRole.ADMIN ? "ابحث برقم أو اسم أو نوع أو باقة..." : "ابحث برقم أو اسم أو نوع أو باقة..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-64 bg-[#3C3C3C] border border-gray-700 rounded-lg py-2 pr-10 pl-4 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E] placeholder-gray-400"
                  aria-label="Search orders"
              />
          </div>
        </div>
        <OrderTable orders={paginatedOrders} currentUser={currentUser} onEdit={handleEditClick} onDelete={handleDeleteClick} onAddNew={() => setAddModalOpen(true)} />
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </main>

      <AddOrderModal
        isOpen={isAddModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddOrder={onAddOrder}
        currentUser={currentUser}
      />
      
      {currentUser.role === UserRole.ADMIN && (
        <EditOrderModal
          isOpen={isEditModalOpen}
          onClose={() => setEditModalOpen(false)}
          order={selectedOrder}
          onUpdateOrder={onUpdateOrder}
          currentUser={currentUser}
        />
      )}
      
      {currentUser.role === UserRole.ADMIN && (
        <ConfirmDeleteModal
            isOpen={isDeleteModalOpen}
            onClose={() => setDeleteModalOpen(false)}
            onConfirm={confirmDelete}
            order={orderToDelete}
        />
      )}

      {currentUser.role === UserRole.ADMIN && (
        <AddUserModal
            isOpen={isAddUserModalOpen}
            onClose={() => setAddUserModalOpen(false)}
            onAddUser={onAddUser}
            existingUsernames={existingUsernames}
        />
      )}
      
      <ChangePasswordModal 
            isOpen={isChangePasswordModalOpen}
            onClose={() => setChangePasswordModalOpen(false)}
            onChangePassword={onChangePassword}
      />

    </div>
  );
};