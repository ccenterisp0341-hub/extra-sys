import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { LandlineOrder, OrderStatus, LineType, packagesByType, User } from '../types';
import { useToast } from '../hooks/useToast';

interface EditOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: LandlineOrder | null;
  onUpdateOrder: (updatedOrder: LandlineOrder) => Promise<void>;
  currentUser: User;
}

export const EditOrderModal: React.FC<EditOrderModalProps> = ({ isOpen, onClose, order, onUpdateOrder }) => {
  const [status, setStatus] = useState<OrderStatus>(OrderStatus.IN_PROGRESS);
  const [commission, setCommission] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setCommission(order.commission);
    }
  }, [order]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (order) {
        setIsSubmitting(true);
        try {
            // The updated order object now only includes fields that are meant to be changed by the admin.
            await onUpdateOrder({ ...order, status, commission });
            addToast('تم تحديث الطلب بنجاح!', 'success');
            onClose();
        } catch(err: any) {
            addToast(err.message || 'فشل في تحديث الطلب.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    }
  };
  
  if (!order) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`تعديل الطلب: ${order.phoneNumber}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="edit-customerName" className="block text-sm font-medium text-gray-300 mb-1">
            اسم العميل
          </label>
          <input
            id="edit-customerName"
            type="text"
            value={order.customerName}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E] disabled:bg-gray-700/50 disabled:cursor-not-allowed"
            required
            disabled
            readOnly
          />
        </div>
        <div>
          <label htmlFor="edit-lineType" className="block text-sm font-medium text-gray-300 mb-1">
            نوع الخط
          </label>
          <select
            id="edit-lineType"
            value={order.lineType}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E] disabled:bg-gray-700/50 disabled:cursor-not-allowed"
            disabled
          >
            <option value={LineType.LANDLINE}>{LineType.LANDLINE}</option>
            <option value={LineType.HOME_4G}>{LineType.HOME_4G}</option>
          </select>
        </div>
        <div>
            <label htmlFor="edit-package" className="block text-sm font-medium text-gray-300 mb-1">
              الباقة
            </label>
            <select
              id="edit-package"
              value={order.package}
              className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E] disabled:bg-gray-700/50 disabled:cursor-not-allowed"
              required
              disabled
            >
              <option value="" disabled>اختر باقة</option>
              {packagesByType[order.lineType].map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-300 mb-1">
            حالة الخط
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
          >
            {Object.values(OrderStatus).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="commission" className="block text-sm font-medium text-gray-300 mb-1">
            قيمة العمولة
          </label>
          <input
            id="commission"
            type="number"
            value={commission}
            onChange={(e) => setCommission(Number(e.target.value))}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            min="0"
          />
        </div>

        <div className="flex justify-end pt-2 space-x-2 space-x-reverse">
            <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition disabled:opacity-50"
            >
                إلغاء
            </button>
            <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 w-32 bg-[#70B62E] text-white rounded-md hover:bg-[#5a9425] transition flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSubmitting ? <span className="spinner"></span> : 'حفظ التغييرات'}
            </button>
        </div>
      </form>
    </Modal>
  );
};