
import React, { useMemo } from 'react';
import { Customer, CollectionStatus } from '../types.ts';

interface SupervisorPerformanceProps {
  customers: Customer[];
}

const SupervisorPerformance: React.FC<SupervisorPerformanceProps> = ({ customers }) => {
  const supervisorStats = useMemo(() => {
    const stats: Record<string, { 
      name: string, 
      count: number, 
      totalDebt: number, 
      collected: number,
      salaryCount: number 
    }> = {};

    customers.forEach(c => {
      const sName = c.supervisorName || 'غير محدد';
      if (!stats[sName]) {
        stats[sName] = { name: sName, count: 0, totalDebt: 0, collected: 0, salaryCount: 0 };
      }
      stats[sName].count++;
      stats[sName].totalDebt += c.amount;
      stats[sName].salaryCount += (c.salaryClient === 'Yes' ? 1 : 0);
      if (c.status === CollectionStatus.SETTLED) {
        stats[sName].collected += (c.paymentAmount || 0);
      }
    });

    return Object.values(stats).sort((a, b) => b.totalDebt - a.totalDebt);
  }, [customers]);

  return (
    <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl overflow-hidden" dir="rtl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-blue-500/20">👥</div>
        <div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">تحليل أداء المشرفين</h3>
          <p className="text-[10px] text-blue-600 font-bold uppercase tracking-[0.2em] mt-1">Supervisory Performance Matrix</p>
        </div>
      </div>

      <div className="space-y-4">
        {supervisorStats.map((s, i) => {
          const achievementRate = s.totalDebt > 0 ? (s.collected / s.totalDebt * 100) : 0;
          return (
            <div key={i} className="p-5 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:shadow-lg hover:border-blue-200 transition-all group">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm border border-slate-100 font-black text-slate-400 group-hover:text-blue-600 transition-colors">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800">{s.name}</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{s.count.toLocaleString()} حساب تحت الإشراف</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 md:text-left">
                  <div>
                    <p className="text-[8px] text-slate-400 font-black uppercase mb-1">إجمالي المحفظة</p>
                    <p className="text-xs font-black text-slate-700 tabular-nums">{s.totalDebt.toLocaleString()} <span className="text-[8px] opacity-40">ر.س</span></p>
                  </div>
                  <div>
                    <p className="text-[8px] text-emerald-500 font-black uppercase mb-1">إنجاز الفريق</p>
                    <p className="text-xs font-black text-emerald-600 tabular-nums">{s.collected.toLocaleString()} <span className="text-[8px] opacity-40">ر.س</span></p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-200/50 flex items-center gap-4">
                <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min(achievementRate * 10, 100)}%` }} // ضربنا في 10 فقط لإظهار الحركة لأن نسب التحصيل عادة صغيرة من إجمالي المحفظة
                  ></div>
                </div>
                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
                  {achievementRate.toFixed(2)}%
                </span>
              </div>
            </div>
          );
        })}
        {supervisorStats.length === 0 && (
          <div className="py-10 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
            لا توجد بيانات مشرفين حالياً
          </div>
        )}
      </div>
    </div>
  );
};

export default SupervisorPerformance;
