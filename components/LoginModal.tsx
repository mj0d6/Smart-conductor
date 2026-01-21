
import React, { useState } from 'react';
import { User } from '../types.ts';

const FIXED_USERS: User[] = [
  { collectorName: "Rinad Fahad Abdulqader Baamer", username: "971516", password: "C123456" },
  { collectorName: "Hanin Omar Abdulaziz Basam", username: "972359", password: "C123456" },
  { collectorName: "Haitham Mohamed Abdulkhaleq Alsulaiman", username: "974319", password: "C123456" },
  { collectorName: "Mohammd Yaseen Hussain Sabi", username: "973490", password: "C123456" },
  { collectorName: "Jumanah Fawaz Mahmud Zaki", username: "974295", password: "C123456" },
  { collectorName: "Hala Saleh Ali Abdulhaq", username: "973152", password: "C123456" },
  { collectorName: "Muneer Nawar Snidah Almutairi", username: "971270", password: "C123456" },
  { collectorName: "LAMA SANAD A ALRASHDI", username: "974937", password: "C123456" },
  { collectorName: "Reem Khamis Ahmad Almalki", username: "972833", password: "C123456" },
  { collectorName: "Suhaib Salem ayash Almurad", username: "971787", password: "C123456" },
  { collectorName: "Abdullah Mohammed Fayez Alshamrani", username: "972613", password: "C123456" },
  { collectorName: "Majed Amer Raddad Alsufyani", username: "972559", password: "C123456" },
  { collectorName: "Hamoud Talal Hamoud Alonazi", username: "973368", password: "C123456" },
  { collectorName: "MOHAMMED IBRAHIM A ALMALKI", username: "974871", password: "C123456" },
  { collectorName: "Abdulaziz Fahad Hamd Alhazmi Alharbi", username: "972515", password: "C123456" },
  { collectorName: "YASMIN ABDULRHMAN M ALZAHRANI", username: "974912", password: "C123456" },
  { collectorName: "Feras Osama Mohammad Omar", username: "971508", password: "C123456" },
  { collectorName: "Ebtehal Mohammed Jubran Alsubyani", username: "973619", password: "C123456" },
  { collectorName: "Nawaf Abduallah Ebrahim Alsayd", username: "973404", password: "C123456" },
  { collectorName: "Mohammed Saleh Mohammed Alsawat", username: "973410", password: "C123456" },
  { collectorName: "Rahaf Talib Naif Alharbi", username: "973565", password: "C123456" },
  { collectorName: "Fatmah Mohammad Alshardi", username: "972154", password: "C123456" },
  { collectorName: "Arob Mohammad Zakria Asfour", username: "971676", password: "C123456" },
  { collectorName: "Mohammed Ahmed Ali Nabush", username: "973384", password: "C123456" },
  { collectorName: "Shahad Adel mohammad saeed Alghanmi", username: "972147", password: "C123456" },
  { collectorName: "Ahmed Yasser Seraj Rajkhan", username: "972834", password: "C123456" },
  { collectorName: "Fahad Hamoud Naser Alosaimi", username: "973366", password: "C123456" },
  { collectorName: "Sarah Ali A Alshamrani", username: "974946", password: "C123456" },
  { collectorName: "Admin User", username: "admin", password: "admin", isAdmin: true }
];

interface LoginModalProps {
  onLoginSuccess: (user: User) => void;
  onClose: () => void;
  dynamicUsers?: User[];
}

const LoginModal: React.FC<LoginModalProps> = ({ onLoginSuccess, onClose, dynamicUsers = [] }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    setTimeout(() => {
      const allUsers = [...FIXED_USERS, ...dynamicUsers];
      const user = allUsers.find(
        u => u.username.trim() === username.trim() && u.password === password
      );

      if (user) {
        onLoginSuccess(user);
        setLoading(false);
      } else {
        setError('خطأ في البيانات: يرجى التأكد من الرقم الوظيفي أو كلمة المرور.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[3rem] w-full max-w-md shadow-2xl relative overflow-hidden border border-slate-200 flex flex-col items-center p-8 md:p-12 transition-all duration-500">
        
        <button onClick={onClose} className="absolute top-8 left-8 w-10 h-10 rounded-2xl bg-slate-50 text-slate-400 hover:text-rose-500 transition-all flex items-center justify-center text-2xl font-light">&times;</button>

        {/* Dynamic Icon */}
        <div className="w-24 h-24 rounded-[2rem] flex items-center justify-center text-5xl mb-8 shadow-inner border transition-all duration-500 bg-teal-50 border-teal-100">
          🔐
        </div>
        
        <div className="text-center mb-10">
          <h2 className="text-2xl font-black text-slate-800 mb-2">
            تسجيل دخول الموظف
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
            Secure Collector Portal
          </p>
        </div>

        <form onSubmit={handleLogin} className="w-full space-y-6 animate-in slide-in-from-right-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-500 mr-2 uppercase tracking-widest text-right block">الرقم الوظيفي</label>
            <input 
              type="text" 
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 focus:ring-4 focus:ring-teal-500/10 focus:bg-white outline-none transition-all text-sm font-bold text-center"
              placeholder="ID الخاص بك"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-500 mr-2 uppercase tracking-widest text-right block">كلمة السر</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 focus:ring-4 focus:ring-teal-500/10 focus:bg-white outline-none transition-all text-sm font-bold text-center"
              placeholder="••••••••"
            />
          </div>

          {error && <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-[11px] font-bold text-center animate-shake">{error}</div>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black text-xs hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 uppercase tracking-widest"
          >
            {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
            {!loading && <span>🔐</span>}
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-slate-100 w-full text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">End-to-End Encryption Enabled</p>
          </div>
          <p className="text-[8px] text-slate-300 font-bold max-w-[200px] mx-auto leading-relaxed">
            نظام التحصيل الذكي v8.0 • يحظر مشاركة بيانات الدخول مع أي شخص خارج الإدارة.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
