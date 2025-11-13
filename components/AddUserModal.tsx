
import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { UserRole } from '../types';
import { useToast } from '../hooks/useToast';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (name: string, username: string, password: string, role: UserRole) => Promise<void>;
  existingUsernames: string[];
}

export const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose, onAddUser, existingUsernames }) => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.DISTRIBUTOR);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleClose = () => {
    // Reset form on close
    setName('');
    setUsername('');
    setPassword('');
    setRole(UserRole.DISTRIBUTOR);
    setIsSubmitting(false);
    onClose();
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !username || !password) {
        addToast('جميع الحقول مطلوبة.', 'error');
        return;
    }
    if (existingUsernames.includes(username)) {
        addToast('اسم المستخدم هذا موجود بالفعل.', 'error');
        return;
    }
    
    setIsSubmitting(true);
    try {
        await onAddUser(name, username, password, role);
        addToast(`تمت إضافة المستخدم "${name}" بنجاح!`, 'success');
        handleClose();
    } catch(err: any) {
        addToast(err.message, 'error');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="إضافة مستخدم جديد">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
            الاسم الكامل
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            required
          />
        </div>
        <div>
          <label htmlFor="new-username" className="block text-sm font-medium text-gray-300 mb-1">
            اسم المستخدم
          </label>
          <input
            id="new-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            required
          />
        </div>
        <div>
          <label htmlFor="new-password"className="block text-sm font-medium text-gray-300 mb-1">
            كلمة المرور
          </label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
            required
            placeholder="6 أحرف على الأقل"
          />
        </div>
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-300 mb-1">
            الصلاحية
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
          >
            <option value={UserRole.DISTRIBUTOR}>موزع</option>
            <option value={UserRole.ADMIN}>مدير</option>
          </select>
        </div>
        <div className="flex justify-end pt-2 space-x-2 space-x-reverse">
            <button
                type="button"
                onClick={handleClose}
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
                {isSubmitting ? <span className="spinner"></span> : 'إضافة المستخدم'}
            </button>
        </div>
      </form>
    </Modal>
  );
};