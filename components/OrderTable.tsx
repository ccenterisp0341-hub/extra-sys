
import React from 'react';
import { LandlineOrder, User, UserRole, OrderStatus } from '../types';

interface OrderTableProps {
  orders: LandlineOrder[];
  currentUser: User;
  onEdit: (order: LandlineOrder) => void;
  onDelete: (order: LandlineOrder) => void;
  onAddNew: () => void;
}

const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
    const colorClasses = {
        [OrderStatus.ACTIVATED]: 'bg-[#70B62E] text-white',
        [OrderStatus.UNDER_INSTALLATION]: 'bg-yellow-500 text-yellow-50',
        [OrderStatus.IN_PROGRESS]: 'bg-gray-500 text-gray-50',
    };
    return <span className={`px-3 py-1 text-sm font-semibold rounded-full ${colorClasses[status]}`}>{status}</span>;
}

const EmptyState: React.FC<{ onAddNew: () => void }> = ({ onAddNew }) => (
    <div className="text-center py-16 text-gray-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
        <h3 className="mt-4 text-lg font-medium text-white">لا توجد طلبات لعرضها</h3>
        <p className="mt-1 text-sm text-gray-500">ابدأ بإضافة خط أرضي جديد.</p>
        <div className="mt-6">
            <button
                type="button"
                onClick={onAddNew}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#70B62E] hover:bg-[#5a9425] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#70B62E] focus:ring-offset-[#2C2C2C]"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                إضافة خط جديد
            </button>
        </div>
    </div>
);

export const OrderTable: React.FC<OrderTableProps> = ({ orders, currentUser, onEdit, onDelete, onAddNew }) => {
  return (
    <div className="bg-[#2C2C2C] shadow-lg rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
      <table className="min-w-full leading-normal">
        <thead>
          <tr className="border-b-2 border-gray-700 bg-[#121212] text-right text-sm font-semibold text-gray-300 uppercase tracking-wider">
            <th className="px-5 py-3">رقم الخط</th>
            <th className="px-5 py-3">اسم العميل</th>
            <th className="px-5 py-3">نوع الخط</th>
            <th className="px-5 py-3">الباقة</th>
             {currentUser.role === UserRole.ADMIN && <th className="px-5 py-3">الموزع</th>}
            <th className="px-5 py-3">الحالة</th>
            <th className="px-5 py-3">العمولة</th>
            <th className="px-5 py-3">تاريخ الإضافة</th>
            {currentUser.role === UserRole.ADMIN && <th className="px-5 py-3"></th>}
          </tr>
        </thead>
        <tbody className="text-gray-200">
          {orders.map(order => (
            <tr key={order.id} className="border-b border-gray-700 hover:bg-gray-700/40">
              <td className="px-5 py-4 text-sm font-mono">{order.phoneNumber}</td>
              <td className="px-5 py-4 text-sm">{order.customerName}</td>
              <td className="px-5 py-4 text-sm">{order.lineType}</td>
              <td className="px-5 py-4 text-sm">{order.package || '-'}</td>
              {currentUser.role === UserRole.ADMIN && <td className="px-5 py-4 text-sm">{order.distributorName}</td>}
              <td className="px-5 py-4 text-sm"><StatusBadge status={order.status} /></td>
              <td className="px-5 py-4 text-sm">{order.commission > 0 ? `${order.commission} ج.م` : '-'}</td>
              <td className="px-5 py-4 text-sm">{new Date(order.createdAt).toLocaleDateString('ar-EG')}</td>
              {currentUser.role === UserRole.ADMIN && (
                <td className="px-5 py-4 text-sm text-left whitespace-nowrap">
                  <button onClick={() => onEdit(order)} className="text-[#8BC53F] hover:text-[#70B62E]">
                    تعديل
                  </button>
                  <button onClick={() => onDelete(order)} className="text-red-400 hover:text-red-300 mr-4">
                    حذف
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <EmptyState onAddNew={onAddNew} />}
      </div>
    </div>
  );
};