
import React, { useMemo } from 'react';
import { Customer } from '../types.ts';

interface SpecializedAnalysisProps {
  customers: Customer[];
}

const SpecializedAnalysis: React.FC<SpecializedAnalysisProps> = ({ customers }) => {
  const analysis = useMemo(() => {
    const deceased = customers.filter(c => c.isDeceased === 'Yes');
    const salary = customers.filter(c => c.salaryClient === 'Yes');
    
    // تصنيف المبالغ (High vs Low)
    // High Balance: > 150,000 SAR
    // Low Balance: < 15,000 SAR
    const highBalance = customers.filter(c => c.amount > 150000);
    const lowBalance = customers.filter(c => c.amount < 15000);

    return {
      deceased: {
        count: deceased.length,
        sum: deceased.reduce((s, c) => s + c.amount, 0),
        percent: customers.length ? (deceased.length / customers.length * 100).toFixed(1) : 0
      },
      salary: {
        count: salary.length,
        sum: salary.reduce((s, c) => s + c.amount, 0),
        percent: customers.length ? (salary.length / customers.length * 100).toFixed(1) : 0
      },
      high: {
        count: highBalance.length,
        sum: highBalance.reduce((s, c) => s + c.amount, 0),
      },
      low: {
        count: lowBalance.length,
        sum: lowBalance.reduce((s, c) => s + c.amount, 0),
      }
    };
  }, [customers]);

  return (
    <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl overflow-hidden h-full" dir="rtl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-teal-500/10 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-teal-500/20">💎</div>
        <div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">تحليل الفئات الاستراتيجية</h3>
          <p className="text-[10px] text-teal-600 font-bold uppercase tracking-[0.2em] mt-1">Strategic Portfolio Segments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Salary Segment */}
        <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-[2.5rem] relative overflow-hidden group hover:shadow-lg transition-all">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <span className="text-2xl">🏦</span>
              <span className="text-[10px] font-black text-emerald-600 bg-white px-2 py-0.5 rounded-full">{analysis.salary.percent}%</span>
            </div>
            <h4 className="text-[11px] font-black text-emerald-800 uppercase mb-1">عملاء الرواتب (Gold)</h4>
            <p className="text-xl font-black text-slate-900 tabular-nums">{analysis.salary.sum.toLocaleString()} <span className="text-[9px] opacity-40">ر.س</span></p>
            <p className="text-[9px] text-emerald-600 font-bold mt-1">{analysis.salary.count.toLocaleString()} حساب نشط</p>
          </div>
          <div className="absolute -bottom-2 -left-2 text-6xl opacity-[0.03] group-hover:scale-110 transition-transform">🏦</div>
        </div>

        {/* Deceased Segment */}
        <div className="p-6 bg-rose-50 border border-rose-100 rounded-[2.5rem] relative overflow-hidden group hover:shadow-lg transition-all">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <span className="text-2xl">⚰️</span>
              <span className="text-[10px] font-black text-rose-600 bg-white px-2 py-0.5 rounded-full">{analysis.deceased.percent}%</span>
            </div>
            <h4 className="text-[11px] font-black text-rose-800 uppercase mb-1">تحليل المتوفين (Risk)</h4>
            <p className="text-xl font-black text-slate-900 tabular-nums">{analysis.deceased.sum.toLocaleString()} <span className="text-[9px] opacity-40">ر.س</span></p>
            <p className="text-[9px] text-rose-600 font-bold mt-1">{analysis.deceased.count.toLocaleString()} حساب متوقف</p>
          </div>
          <div className="absolute -bottom-2 -left-2 text-6xl opacity-[0.03] group-hover:scale-110 transition-transform">⚰️</div>
        </div>

        {/* High Balances */}
        <div className="p-6 bg-slate-900 text-white rounded-[2.5rem] relative overflow-hidden group hover:shadow-xl transition-all">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <span className="text-2xl">💎</span>
            </div>
            <h4 className="text-[11px] font-black text-teal-400 uppercase mb-1">High Balances (+150k)</h4>
            <p className="text-xl font-black tabular-nums">{analysis.high.sum.toLocaleString()} <span className="text-[9px] opacity-40 text-slate-400">ر.س</span></p>
            <p className="text-[9px] text-slate-400 font-bold mt-1">{analysis.high.count.toLocaleString()} حسابات استراتيجية</p>
          </div>
          <div className="absolute -bottom-2 -left-2 text-6xl opacity-[0.05] group-hover:scale-110 transition-transform text-white">💎</div>
        </div>

        {/* Low Balances */}
        <div className="p-6 bg-white border border-slate-200 rounded-[2.5rem] relative overflow-hidden group hover:shadow-md transition-all">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <span className="text-2xl">⚡</span>
            </div>
            <h4 className="text-[11px] font-black text-slate-500 uppercase mb-1">Low Balances (Quick Wins)</h4>
            <p className="text-xl font-black text-slate-900 tabular-nums">{analysis.low.sum.toLocaleString()} <span className="text-[9px] opacity-40 text-slate-400">ر.س</span></p>
            <p className="text-[9px] text-teal-600 font-bold mt-1">{analysis.low.count.toLocaleString()} فرص إغلاق سهلة</p>
          </div>
          <div className="absolute -bottom-2 -left-2 text-6xl opacity-[0.03] group-hover:scale-110 transition-transform">⚡</div>
        </div>
      </div>
    </div>
  );
};

export default SpecializedAnalysis;
