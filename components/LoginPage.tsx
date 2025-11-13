
import React, { useState, useEffect } from 'react';

interface LoginPageProps {
  onLogin: (username: string, password: string) => Promise<void>;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
        await onLogin(username, password);
    } catch(err: any) {
        setError(err.message || 'حدث خطأ غير متوقع.');
    } finally {
        setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if(username || password) {
        setError(null);
    }
  }, [username, password]);

  return (
    <div className="min-h-screen bg-[#1A1A1A] flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full mx-auto bg-[#2C2C2C] rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">نظام إدارة الموزعين</h1>
            <p className="text-gray-400 mt-2">يرجى تسجيل الدخول للمتابعة</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">
                    اسم المستخدم
                </label>
                <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
                    placeholder="admin"
                    required
                />
            </div>
            <div>
                <label htmlFor="password"className="block text-sm font-medium text-gray-300 mb-1">
                    كلمة المرور
                </label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#3C3C3C] border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-[#70B62E]"
                    placeholder="password"
                    required
                />
            </div>
            
            {error && (
                <p className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded-md">{error}</p>
            )}

            <div>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#70B62E] hover:bg-[#5a9425] text-white font-bold py-3 px-4 rounded-lg transition duration-300 flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? <span className="spinner"></span> : 'تسجيل الدخول'}
                </button>
            </div>
        </form>
      </div>
       <div className="text-center text-gray-500 mt-6 text-sm">
            <p><strong>المدير:</strong> admin / password</p>
            <p><strong>ملاحظة:</strong> يجب إنشاء المستخدمين الآخرين من لوحة تحكم المدير</p>
        </div>
    </div>
  );
};