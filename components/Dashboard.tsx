
import React, { useMemo, useState } from 'react';
import { Customer, CollectionStatus, User } from '../types.ts';
import AIPanel from './AIPanel.tsx';
import AgingAnalysis from './AgingAnalysis.tsx';
import SpecializedAnalysis from './SpecializedAnalysis.tsx';
import SupervisorPerformance from './SupervisorPerformance.tsx';
import ProductAnalysis from './ProductAnalysis.tsx';

interface DashboardProps {
  customers: Customer[];
  onUpdateField?: (id: string, field: keyof Customer, value: any) => void;
  messageTemplate?: string;
  currentUser: User | null;
}

const Dashboard: React.FC<DashboardProps> = ({ customers, onUpdateField, messageTemplate, currentUser }) => {
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);

  const hasData = customers.length > 0;

  return (
    <div className="space-y-6 pb-10">
      
      {/* 1. Performance Overview Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <AgingAnalysis customers={customers} />
        <SpecializedAnalysis customers={customers} />
      </div>

      {/* 2. Secondary Analysis: Supervisors & Products */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SupervisorPerformance customers={customers} />
        <ProductAnalysis customers={customers} />
      </div>

      {/* 3. Portfolio Highlights (Action Pipeline) */}
      <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl relative overflow-hidden group">
        <div className="flex items-center gap-4 mb-8">
           <div className="w-14 h-14 bg-teal-500/10 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-teal-500/20 group-hover:rotate-6 transition-transform">🎯</div>
           <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">تحليل المحفظة حسب الأكشن</h3>
              <p className="text-[10px] text-teal-600 font-bold uppercase tracking-[0.2em] mt-1">Live Collection Pipeline</p>
           </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <ActionMetric customers={customers} status={CollectionStatus.SETTLED} label="تم السداد" color="emerald" icon="✅" />
          <ActionMetric customers={customers} status={CollectionStatus.PROMISED} label="وعد سداد" color="amber" icon="🤝" />
          <ActionMetric customers={customers} status={CollectionStatus.NO_ANSWER} label="بدون اجابه" color="slate" icon="📵" />
          <ActionMetric customers={customers} status={CollectionStatus.WRONG_DATA} label="بيانات خاطئة" color="rose" icon="⚠️" />
          <ActionMetric customers={customers} status={CollectionStatus.CALLBACK} label="Call Back" color="sky" icon="📞" />
          <ActionMetric customers={customers} status={CollectionStatus.REFUSED} label="رافض الدفع" color="purple" icon="🚫" />
        </div>
      </div>

      {/* AI Assistant CTA */}
      <div className="lg:col-span-12">
        {hasData ? (
          <button 
            onClick={() => setIsAIPanelOpen(true)}
            className="bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 hover:from-slate-800 transition-all w-full rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl border border-white/5 group"
          >
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-teal-500/10 rounded-[2rem] flex items-center justify-center text-5xl mb-6 shadow-2xl border border-white/10 group-hover:scale-110 transition-all">🤖</div>
              <h3 className="text-3xl font-black mb-4">المساعد "ذكي" جاهز للتحليل</h3>
              <p className="text-slate-400 max-w-2xl text-sm mb-8 leading-relaxed">
                قمت بتزويد "ذكي" بكافة السياسات المحدثة (350 ألف تارجت، RRPS، وفصل السداد التشغيلي). اطلب منه الآن اقتراح خطة اتصال لموظف معين بناءً على جودة محفظته.
              </p>
              <div className="bg-teal-50 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center gap-3">
                <span>تفعيل الذكاء الاصطناعي</span>
                <span className="text-lg">🚀</span>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/10 rounded-full -mr-64 -mt-64 blur-[100px]"></div>
          </button>
        ) : (
          <div className="bg-white p-16 rounded-[3rem] border border-slate-200 shadow-xl flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-5xl grayscale opacity-30 mb-6">📥</div>
            <h3 className="text-xl font-black text-slate-800">بانتظار ملف المحفظة الرسمي</h3>
            <p className="text-xs text-slate-400 mt-2">استورد ملف الـ 29 عموداً لتفعيل التقارير المتقدمة ونظام التارجت.</p>
          </div>
        )}
      </div>

      <AIPanel isOpen={isAIPanelOpen} onClose={() => setIsAIPanelOpen(false)} customers={customers} />
    </div>
  );
};

const ActionMetric = ({ customers, status, label, color, icon }: { customers: any[], status: string, label: string, color: string, icon: string }) => {
  const count = customers.filter(c => c.status === status).length;
  const percent = customers.length ? (count / customers.length * 100).toFixed(0) : "0";
  const colors: Record<string, string> = {
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-700',
    amber: 'bg-amber-50 border-amber-100 text-amber-700',
    slate: 'bg-slate-50 border-slate-100 text-slate-700',
    rose: 'bg-rose-50 border-rose-100 text-rose-700',
    sky: 'bg-sky-50 border-sky-100 text-sky-700',
    purple: 'bg-purple-50 border-purple-100 text-purple-700',
  };
  return (
    <div className={`p-5 rounded-[2rem] border-2 flex flex-col justify-between transition-all hover:shadow-lg ${colors[color]}`}>
      <div className="flex justify-between items-start mb-4">
        <span className="text-2xl">{icon}</span>
        <span className="text-[10px] font-black opacity-60">{percent}%</span>
      </div>
      <div>
        <p className="text-[9px] font-black uppercase tracking-tighter opacity-80">{label}</p>
        <p className="text-2xl font-black tabular-nums">{count.toLocaleString()}</p>
      </div>
    </div>
  );
};

export default Dashboard;
