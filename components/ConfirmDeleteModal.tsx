import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { LandlineOrder } from '../types';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  order: LandlineOrder | null;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, onConfirm, order }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  if (!order) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    await onConfirm();
    // No need to handle finally, as the modal closes on success/failure handled by parent.
    // If it stays open on error, we want the user to be able to try again.
    setIsSubmitting(false);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="تأكيد الحذف">
      <div className="text-gray-300">
        <p>هل أنت متأكد من رغبتك في حذف الخط رقم <span className="font-bold text-white font-mono">{order.phoneNumber}</span>؟</p>
        <p className="mt-2 text-sm text-red-400">لا يمكن التراجع عن هذا الإجراء.</p>
      </div>
      <div className="flex justify-end pt-6 space-x-2 space-x-reverse">
          <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition disabled:opacity-50"
          >
              إلغاء
          </button>
          <button
              type="button"
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="px-4 py-2 w-20 bg-red-600 text-white rounded-md hover:bg-red-500 transition flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
              {isSubmitting ? <span className="spinner"></span> : 'حذف'}
          </button>
      </div>
    </Modal>
  );
};