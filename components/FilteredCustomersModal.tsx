
import React, { useMemo } from 'react';
import { Customer } from '../types.ts';

interface FilteredCustomersModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  title: string;
}

const FilteredCustomersModal: React.FC<FilteredCustomersModalProps> = ({ isOpen, onClose, customers, title }) => {
  const sortedCustomers = useMemo(() => {
    return [...customers].sort((a, b) => b.amount - a.amount);
  }, [customers]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300 border border-slate-200">
        <div className="p-4 md:p-6 bg-slate-950 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-xl shadow-lg">📊</div>
            <div className="text-right">
              <h2 className="text-sm md:text-base font-black uppercase tracking-tight">{title}</h2>
              <p className="text-[9px] md:text-[10px] text-teal-400 font-bold uppercase tracking-widest">
                إجمالي السجلات: {customers.length.toLocaleString()}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-all text-2xl font-light"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar p-2">
          <table className="w-full text-right border-separate border-spacing-y-2">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                <th className="px-4 py-3 text-right">اسم العميل</th>
                <th className="px-4 py-3 text-center">رقم الحساب</th>
                <th className="px-4 py-3 text-center">المبلغ</th>
                <th className="px-4 py-3 text-center">المنتج</th>
                <th className="px-4 py-3 text-center">الحالة</th>
              </tr>
            </thead>
            <tbody className="text-[11px] font-bold text-slate-700">
              {sortedCustomers.map((c, idx) => (
                <tr key={c.id} className="bg-slate-50 hover:bg-teal-50 transition-colors rounded-xl overflow-hidden group">
                  <td className="px-4 py-3 text-right font-black text-slate-800 rounded-r-xl border-y border-r border-slate-200/50">
                    {c.name}
                  </td>
                  <td className="px-4 py-3 text-center border-y border-slate-200/50 tabular-nums">
                    {c.accountNumber}
                  </td>
                  <td className="px-4 py-3 text-center border-y border-slate-200/50 tabular-nums text-teal-700 font-black">
                    {c.amount.toLocaleString()} <span className="text-[8px] opacity-60">ر.س</span>
                  </td>
                  <td className="px-4 py-3 text-center border-y border-slate-200/50">
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[9px] font-black">{c.product}</span>
                  </td>
                  <td className="px-4 py-3 text-center rounded-l-xl border-y border-l border-slate-200/50">
                    <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-black">{c.status}</span>
                  </td>
                </tr>
              ))}
              {sortedCustomers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-slate-400 font-bold">
                    لا توجد بيانات متاحة لهذا التصنيف
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">SMART COLLECTOR REPORTING ENGINE v4.2</p>
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilteredCustomersModal;
