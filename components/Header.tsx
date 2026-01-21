
import React from 'react';
import { User } from '../types.ts';

interface HeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onImportClick: () => void;
  onTemplateClick: () => void;
  onMenuClick: () => void;
  currentUser: User | null;
  onLogout: () => void;
  onLoginClick: () => void;
  isDefaultPortfolio?: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  searchTerm, 
  setSearchTerm, 
  onImportClick, 
  onTemplateClick,
  onMenuClick,
  currentUser,
  onLogout,
  onLoginClick,
  isDefaultPortfolio = false
}) => {
  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-3 md:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-2 md:gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="md:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 text-xl"
        >
          ☰
        </button>
        
        <div className="relative group flex-1 max-w-xs md:max-w-sm">
          <input
            type="text"
            placeholder="بحث سريع (اسم، حساب، هوية)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-100 border-none rounded-xl py-2 pr-9 pl-4 focus:ring-2 focus:ring-teal-500/20 focus:bg-white transition-all outline-none text-right text-[11px] font-bold"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</div>
        </div>

        {isDefaultPortfolio && (
           <div className="hidden lg:flex items-center gap-2 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
              <span className="text-[9px] font-black text-amber-700 uppercase tracking-widest">Default Portfolio Active</span>
           </div>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {currentUser ? (
          <div className="flex items-center gap-3 border-l border-slate-100 pl-4 ml-4">
             <div className="text-left hidden sm:block">
               <p className="text-[10px] font-black text-slate-800 tracking-tight leading-none mb-1">
                 {currentUser.collectorName}
               </p>
               <p className="text-[8px] font-bold text-teal-600 uppercase tracking-widest leading-none">
                 {currentUser.isAdmin ? 'مدير النظام' : 'محصل معتمد'}
               </p>
             </div>
             <button 
               onClick={onLogout}
               className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center text-[10px] font-black shadow-sm"
               title="تسجيل خروج"
             >
               Logout
             </button>
          </div>
        ) : (
          <button 
            onClick={onLoginClick}
            className="px-4 py-2 bg-teal-50 text-teal-700 border border-teal-100 rounded-xl hover:bg-teal-100 transition-all text-[11px] font-black flex items-center gap-2"
          >
            <span>تسجيل دخول</span>
            <span>🔐</span>
          </button>
        )}

        <div className="flex items-center gap-1.5">
          <button 
            onClick={onTemplateClick}
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors text-sm"
            title="تعديل قالب الرسائل"
          >
            💬
          </button>
          {(!currentUser || currentUser?.isAdmin) && (
            <button 
              onClick={onImportClick}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all text-[11px] font-black shadow-lg ${isDefaultPortfolio ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
            >
              <span className="hidden lg:inline">{isDefaultPortfolio ? 'استبدال المحفظة الافتراضية' : 'استيراد محفظة الديون المعدومة'}</span>
              <span>📥</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
