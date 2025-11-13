
import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { CommissionSettings, LineType, packagesByType } from '../types';
import { useToast } from '../hooks/useToast';

interface CommissionSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: CommissionSettings) => Promise<void>;
  currentSettings: CommissionSettings;
}

export const CommissionSettingsModal: React.FC<CommissionSettingsModalProps> = ({ isOpen, onClose, onSave, currentSettings }) => {
  const [settings, setSettings] = useState<CommissionSettings>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    // Deep copy to avoid mutating props, and fill in any missing packages
    const newSettings: CommissionSettings = JSON.parse(JSON.stringify(currentSettings || {}));
    Object.keys(packagesByType).forEach(lineType => {
        if (!newSettings[lineType]) {
            newSettings[lineType] = {};
        }
        packagesByType[lineType as LineType].forEach(pkg => {
            if (newSettings[lineType][pkg] === undefined) {
                newSettings[lineType][pkg] = 0;
            }
        });
    });
    setSettings(newSettings);
  }, [currentSettings, isOpen]);

  const handleChange = (lineType: LineType, pkg: string, value: string) => {
    const commission = parseInt(value, 10);
    setSettings(prev => ({
      ...prev,
      [lineType]: {
        ...prev[lineType],
        [pkg]: isNaN(commission) ? 0 : commission
      }
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
        await onSave(settings);
        addToast('تم حفظ إعدادات العمولة بنجاح!', 'success');
        onClose();
    } catch (err: any) {
        addToast(err.message || 'فشل في حفظ الإعدادات.', 'error');
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="إعدادات العمولة الافتراضية">
      <form onSubmit={handleSubmit} className="space-y-6">
        <p className="text-sm text-gray-400">
            سيتم تطبيق هذه العمولات تلقائيًا عند إضافة خط جديد.
        </p>
        <div className="max-h-80 overflow-y-auto pr-2 space-y-6">
            {Object.entries(packagesByType).map(([lineType, packages]) => (
                <div key={lineType}>
                    <h4 className="text-lg font-semibold text-[#8BC53F] mb-3 border-b border-gray-700 pb-2">
                        {lineType}
                    </h4>
                    <div className="space-y-3">
                        {packages.map(pkg => (
                            <div key={pkg} className="flex justify-between items-center">
                                <label htmlFor={`${lineType}-${pkg}`} className="text-gray-300">
                                    {pkg}
                                </label>
                                <div className="relative">
                                    <input
                                        id={`${lineType}-${pkg}`}
                                        type="number"
                                        value={settings[lineType as LineType]?.[pkg] || ''}
                                        onChange={(e) => handleChange(lineType as LineType, pkg, e.target.value)}
                                        className="w-28 bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white text-center focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
                                        min="0"
                                        placeholder="0"
                                    />
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">ج.م</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        <div className="flex justify-end pt-4 space-x-2 space-x-reverse border-t border-gray-700">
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
                {isSubmitting ? <span className="spinner"></span> : 'حفظ الإعدادات'}
            </button>
        </div>
      </form>
    </Modal>
  );
};