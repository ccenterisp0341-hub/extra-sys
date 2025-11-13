
import React from 'react';
import { Notification } from '../types';

interface NotificationsPanelProps {
  notifications: Notification[];
  onClose: () => void;
  onDeleteAll: () => void;
}

const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return `منذ ${Math.floor(interval)} سنة`;
    interval = seconds / 2592000;
    if (interval > 1) return `منذ ${Math.floor(interval)} شهر`;
    interval = seconds / 86400;
    if (interval > 1) return `منذ ${Math.floor(interval)} يوم`;
    interval = seconds / 3600;
    if (interval > 1) return `منذ ${Math.floor(interval)} ساعة`;
    interval = seconds / 60;
    if (interval > 1) return `منذ ${Math.floor(interval)} دقيقة`;
    return 'الآن';
};


const BellIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
)

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ notifications, onClose, onDeleteAll }) => {
  return (
     <div className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-[#2C2C2C] rounded-lg shadow-xl z-50 border border-gray-700">
      <div className="p-3 border-b border-gray-700 flex justify-between items-center">
        <h3 className="text-white font-semibold">الإشعارات</h3>
        <div className="flex items-center space-x-2 space-x-reverse">
            {notifications.length > 0 && (
                <button
                    onClick={onDeleteAll}
                    className="text-sm text-red-400 hover:text-red-300 transition hover:bg-red-500/10 rounded px-2 py-1"
                    title="مسح جميع الإشعارات"
                >
                    مسح الكل
                </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length > 0 ? (
          notifications.map(notification => (
            <div key={notification.id} className={`p-3 border-b border-gray-700/50 hover:bg-gray-700/40 ${!notification.isRead ? 'bg-[#70B62E]/20' : ''}`}>
              <p className="text-gray-300 text-sm">{notification.message}</p>
              <p className="text-gray-500 text-xs mt-1">{timeAgo(notification.createdAt)}</p>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-gray-400 flex flex-col items-center">
              <BellIcon />
              <p className="mt-2">لا توجد إشعارات لعرضها.</p>
          </div>
        )}
      </div>
    </div>
  );
};