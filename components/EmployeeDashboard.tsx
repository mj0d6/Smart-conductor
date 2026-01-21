
import React, { useMemo, useState } from 'react';
import { Customer, CollectionStatus, MONTHLY_TARGET, INCENTIVE_THRESHOLD } from '../types.ts';
import FilteredCustomersModal from './FilteredCustomersModal.tsx';

interface EmployeeDashboardProps {
  customers: Customer[];
  employeeName: string;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ customers, employeeName }) => {
  const [filterType, setFilterType] = useState<string | null>(null);

  const stats = useMemo(() => {
    const s = {
      totalSum: 0,
      collected: 0,
      operationalCollected: 0, // سداد حي (بدون المتوفين)
      deceasedCount: 0,
      salaryCount: 0,
      earlyDelinquency: 0,
      legalCases: 0,
      over60: 0
    };

    customers.forEach(c => {
      s.totalSum += c.amount;
      if (c.status === CollectionStatus.SETTLED) {
        s.collected += (c.paymentAmount || 0);
        if (c.isDeceased === 'No') s.operationalCollected += (c.paymentAmount || 0);
      }
      if (c.isDeceased === 'Yes') s.deceasedCount++;
      if (c.salaryClient === 'Yes') s.salaryCount++;
      if (c.caseNumber !== '-') s.legalCases++;
      if (c.ageOver60 === 'Yes') s.over60++;
      
      const age = parseInt(c.debtAge) || 0;
      if (age <= 2 || c.debtAge.includes('0-2') || c.debtAge.includes('Bucket 1')) s.earlyDelinquency++;
    });

    // Real Recovery Potential Score (RRPS) - خوارزمية مقترحة بناءً على منطق المستند (صفحة 4)
    // العوامل الإيجابية: عملاء الرواتب، حديثي التعثر
    // العوامل السلبية: المتوفين، القضايا، مديونيات قديمة جداً
    const positiveWeight = (s.salaryCount * 2) + (s.earlyDelinquency * 1.5);
    const negativeWeight = (s.deceasedCount * 3) + (s.legalCases * 1);
    const rrps = customers.length ? Math.min(100, Math.max(0, (positiveWeight / (negativeWeight + 1)) * 10)) : 0;

    return { ...s, rrps };
  }, [customers]);

  const achievementRate = (stats.collected / MONTHLY_TARGET) * 100;
  const isEligible = achievementRate >= (INCENTIVE_THRESHOLD * 100);

  const getStatusBadge = () => {
    if (achievementRate >= 100) return { label: 'Target Achieved ✅', color: 'bg-emerald-500' };
    if (achievementRate >= 60) return { label: 'Inside Incentive Gate 🟡', color: 'bg-amber-500' };
    return { label: 'Outside Incentive 🔴', color: 'bg-rose-500' };
  };

  const badge = getStatusBadge();

  return (
    <div className="bg-white p-6 border-b border-slate-200 shadow-sm" dir="rtl">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left: Performance Summary Card */}
        <div className="flex-1 bg-slate-950 text-white rounded-[2.5rem] p-8 relative overflow-hidden shadow-2xl">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-black">{employeeName}</h2>
                <p className="text-[10px] text-teal-400 font-bold uppercase tracking-widest mt-1">Collector Performance Card</p>
              </div>
              <div className={`${badge.color} px-4 py-1.5 rounded-xl text-[10px] font-black uppercase shadow-lg`}>
                {badge.label}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">المحقق فعلياً</p>
                <p className="text-3xl font-black text-white tabular-nums">{stats.collected.toLocaleString()} <span className="text-xs opacity-40">ر.س</span></p>
                <div className="mt-2 w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 transition-all duration-1000" style={{width: `${Math.min(achievementRate, 100)}%`}}></div>
                </div>
              </div>
              <div className="text-left">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">نسبة الإنجاز</p>
                <p className="text-4xl font-black text-teal-400">{achievementRate.toFixed(1)}%</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/10">
              <div className="text-center">
                <p className="text-[8px] text-slate-500 font-black uppercase mb-1">سداد تشغيلي (حي)</p>
                <p className="text-xs font-black text-slate-200">{stats.operationalCollected.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] text-slate-500 font-black uppercase mb-1">إجمالي المحفظة</p>
                <p className="text-xs font-black text-slate-200">{stats.totalSum.toLocaleString()}</p>
              </div>
              <div className="text-center border-r border-white/10 pr-4">
                <p className="text-[8px] text-teal-500 font-black uppercase mb-1">قوة المحفظة (RRPS)</p>
                <p className="text-lg font-black text-teal-400">{stats.rrps.toFixed(0)}</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
        </div>

        {/* Right: Quick Insights Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:w-[450px]">
          <InsightCard label="عملاء الرواتب" value={stats.salaryCount} icon="🏦" color="blue" />
          <InsightCard label="حديثي التعثر" value={stats.earlyDelinquency} icon="🔥" color="amber" />
          <InsightCard label="حالات الوفاة" value={stats.deceasedCount} icon="⚰️" color="rose" />
          <InsightCard label="قضايا قانونية" value={stats.legalCases} icon="⚖️" color="slate" />
          <InsightCard label="فوق 60 سنة" value={stats.over60} icon="👴" color="purple" />
          <InsightCard label="عدد الحسابات" value={customers.length} icon="📋" color="teal" />
        </div>
      </div>
    </div>
  );
};

const InsightCard = ({ label, value, icon, color }: { label: string, value: number, icon: string, color: string }) => {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-100 text-blue-700',
    amber: 'bg-amber-50 border-amber-100 text-amber-700',
    rose: 'bg-rose-50 border-rose-100 text-rose-700',
    slate: 'bg-slate-50 border-slate-100 text-slate-700',
    purple: 'bg-purple-50 border-purple-100 text-purple-700',
    teal: 'bg-teal-50 border-teal-100 text-teal-700',
  };
  return (
    <div className={`${colors[color]} p-4 rounded-2xl border flex flex-col justify-between hover:scale-[1.02] transition-transform shadow-sm`}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-xl font-black">{value.toLocaleString()}</span>
      </div>
      <p className="text-[9px] font-black uppercase tracking-tighter opacity-70">{label}</p>
    </div>
  );
};

export default EmployeeDashboard;
