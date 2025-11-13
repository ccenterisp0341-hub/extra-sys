
import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { useToast } from '../hooks/useToast';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChangePassword: (password: string) => Promise<void>;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose, onChangePassword }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();
  
  const handleClose = () => {
    setPassword('');
    setConfirmPassword('');
    setIsSubmitting(false);
    onClose();
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password) {
      addToast('الرجاء إدخال كلمة المرور الجديدة.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      addToast('كلمتا المرور غير متطابقتين.', 'error');
      return;
    }
     if (password.length < 6) {
      addToast('كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await onChangePassword(password);
      addToast('تم تغيير كلمة المرور بنجاح!', 'success');
      setTimeout(() => handleClose(), 1000); // Close after 1 second
    } catch (err: any) {
      addToast(err.message || 'حدث خطأ أثناء تغيير كلمة المرور.', 'error');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="تغيير كلمة المرور">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-password-modal" className="block text-sm font-medium text-gray-300 mb-1">
            كلمة المرور الجديدة
          </label>
          <input
            id="new-password-modal"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            required
          />
        </div>
        <div>
          <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300 mb-1">
            تأكيد كلمة المرور الجديدة
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            required
          />
        </div>

        <div className="flex justify-end pt-2 space-x-2 space-x-reverse">
            <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition disabled:opacity-50"
                disabled={isSubmitting}
            >
                إلغاء
            </button>
            <button
                type="submit"
                className="px-4 py-2 w-36 bg-[#70B62E] text-white rounded-md hover:bg-[#5a9425] transition flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isSubmitting}
            >
                {isSubmitting ? <span className="spinner"></span> : 'حفظ كلمة المرور'}
            </button>
        </div>
      </form>
    </Modal>
  );
};