
import React, { useMemo } from 'react';
import { Customer } from '../types.ts';

interface AgingAnalysisProps {
  customers: Customer[];
}

const AgingAnalysis: React.FC<AgingAnalysisProps> = ({ customers }) => {
  const analysis = useMemo(() => {
    const buckets = {
      '0-2': { count: 0, balance: 0, color: 'bg-teal-500', label: 'حديث تعثر 🔥' },
      '2-6': { count: 0, balance: 0, color: 'bg-blue-500', label: 'متوسط' },
      '6-12': { count: 0, balance: 0, color: 'bg-indigo-500', label: 'قديم' },
      '12-24': { count: 0, balance: 0, color: 'bg-amber-500', label: 'حرج' },
      '24+': { count: 0, balance: 0, color: 'bg-rose-500', label: 'معدوم فعلياً' }
    };

    customers.forEach(c => {
      const ageStr = c.debtAge.toLowerCase();
      let key: keyof typeof buckets = '24+';
      
      if (ageStr.includes('0-2') || ageStr.includes('bucket 1')) key = '0-2';
      else if (ageStr.includes('2-6') || ageStr.includes('bucket 2')) key = '2-6';
      else if (ageStr.includes('6-12') || ageStr.includes('bucket 3')) key = '6-12';
      else if (ageStr.includes('12-24') || ageStr.includes('bucket 4')) key = '12-24';
      
      buckets[key].count++;
      buckets[key].balance += c.amount;
    });

    return Object.entries(buckets);
  }, [customers]);

  const maxBalance = Math.max(...analysis.map(([, v]) => v.balance)) || 1;

  return (
    <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl overflow-hidden" dir="rtl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-indigo-500/20">⏳</div>
        <div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">تحليل عمر الدين (Aging Analysis)</h3>
          <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-[0.2em] mt-1">Portfolio Maturity Matrix</p>
        </div>
      </div>

      <div className="space-y-6">
        {analysis.map(([key, data], i) => (
          <div key={i} className="group">
            <div className="flex justify-between items-end mb-2 px-2">
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${data.color}`}></span>
                <span className="text-[11px] font-black text-slate-800">{key} شهر</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{data.label}</span>
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-slate-900 tabular-nums">{data.balance.toLocaleString()} <span className="text-[8px] opacity-40">ر.س</span></p>
                <p className="text-[8px] text-slate-400 font-bold uppercase">{data.count.toLocaleString()} حساب</p>
              </div>
            </div>
            <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden shadow-inner">
              <div 
                className={`${data.color} h-full transition-all duration-1000 group-hover:brightness-110 shadow-lg`} 
                style={{ width: `${(data.balance / maxBalance) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 pt-8 border-t border-slate-50 flex justify-between items-center px-4">
        <div className="text-right">
           <p className="text-[10px] font-black text-slate-400 uppercase">أهم شريحة تشغيلية</p>
           <p className="text-xs font-black text-teal-600">0-2 بدون قضايا = ذهب ✨</p>
        </div>
        <div className="bg-slate-50 px-4 py-2 rounded-xl text-[9px] font-black text-slate-500 uppercase tracking-widest">
          Ref: Document Page 2
        </div>
      </div>
    </div>
  );
};

export default AgingAnalysis;
