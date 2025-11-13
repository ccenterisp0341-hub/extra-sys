
import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { User, LineType, packagesByType } from '../types';
import { useToast } from '../hooks/useToast';

interface AddOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddOrder: (phoneNumber: string, customerName: string, lineType: LineType, pkg: string) => Promise<void>;
  currentUser: User;
}

export const AddOrderModal: React.FC<AddOrderModalProps> = ({ isOpen, onClose, onAddOrder, currentUser }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [lineType, setLineType] = useState<LineType>(LineType.LANDLINE);
  const [pkg, setPkg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    // Reset package when line type changes
    if (isOpen) {
        setPkg(packagesByType[lineType][0] || '');
    } else {
        // Clear form on close
        setPhoneNumber('');
        setCustomerName('');
        setLineType(LineType.LANDLINE);
        setPkg('');
        setIsSubmitting(false);
    }
  }, [lineType, isOpen]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !pkg || !phoneNumber.trim()) {
        addToast('الرجاء ملء جميع الحقول.', 'error');
        return;
    }
    setIsSubmitting(true);
    try {
        await onAddOrder(phoneNumber, customerName, lineType, pkg);
        addToast('تمت إضافة الطلب بنجاح!', 'success');
        onClose();
    } catch(err: any) {
        addToast(err.message || 'فشل في إضافة الطلب.', 'error');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="إضافة خط أرضي جديد">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="customerName" className="block text-sm font-medium text-gray-300 mb-1">
            اسم العميل
          </label>
          <input
            id="customerName"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            placeholder="مثال: محمد أحمد"
            required
          />
        </div>
        <div>
          <label htmlFor="lineType" className="block text-sm font-medium text-gray-300 mb-1">
            نوع الخط
          </label>
          <select
            id="lineType"
            value={lineType}
            onChange={(e) => setLineType(e.target.value as LineType)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
          >
            <option value={LineType.LANDLINE}>{LineType.LANDLINE}</option>
            <option value={LineType.HOME_4G}>{LineType.HOME_4G}</option>
          </select>
        </div>
        {lineType && (
          <div>
            <label htmlFor="package" className="block text-sm font-medium text-gray-300 mb-1">
              الباقة
            </label>
            <select
              id="package"
              value={pkg}
              onChange={(e) => setPkg(e.target.value)}
              className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
              required
            >
              <option value="" disabled>اختر باقة</option>
              {packagesByType[lineType].map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-300 mb-1">
            رقم الخط الأرضي
          </label>
          <input
            id="phoneNumber"
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            placeholder="مثال: 02212345678"
            required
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
                className="px-4 py-2 w-28 bg-[#70B62E] text-white rounded-md hover:bg-[#5a9425] transition flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isSubmitting ? <span className="spinner"></span> : 'إضافة الخط'}
            </button>
        </div>
      </form>
    </Modal>
  );
};