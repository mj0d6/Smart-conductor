
import React from 'react';
import { Customer, CollectionStatus, MONTHLY_TARGET } from '../types';

interface StatsCardsProps {
  customers: Customer[];
}

const StatsCards: React.FC<StatsCardsProps> = ({ customers }) => {
  const totalDebt = customers.reduce((acc, c) => acc + c.amount, 0);
  const totalCollected = customers.reduce((acc, c) => c.status === CollectionStatus.SETTLED ? acc + (c.paymentAmount || 0) : acc, 0);
  
  // مؤشرات المستند (صفحة 1)
  const scorableCount = customers.filter(c => c.isDeceased === 'No' && c.caseNumber === '-' && c.status !== CollectionStatus.HOPELESS).length;
  const complexCount = customers.filter(c => c.isDeceased === 'Yes' || c.caseNumber !== '-').length;
  const earlyDelinquency = customers.filter(c => {
    const age = parseInt(c.debtAge) || 0;
    return age <= 2 || c.debtAge.includes('0-2') || c.debtAge.includes('Bucket 1');
  }).length;

  const scorablePercent = customers.length ? (scorableCount / customers.length * 100).toFixed(1) : "0";
  const complexPercent = customers.length ? (complexCount / customers.length * 100).toFixed(1) : "0";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {/* 1. إجمالي الحسابات */}
      <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm">
        <p className="text-[9px] font-black text-slate-400 uppercase mb-1">إجمالي الحسابات</p>
        <p className="text-xl font-black text-slate-900">{customers.length.toLocaleString()}</p>
      </div>

      {/* 2. إجمالي الرصيد */}
      <div className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm">
        <p className="text-[9px] font-black text-slate-400 uppercase mb-1">إجمالي الرصيد (C)</p>
        <p className="text-xl font-black text-teal-600">{totalDebt.toLocaleString()} <span className="text-[10px]">ر.س</span></p>
      </div>

      {/* 3. الحسابات القابلة للتحصيل (Scorable) */}
      <div className="bg-teal-50 p-5 rounded-[2rem] border border-teal-100 shadow-sm">
        <p className="text-[9px] font-black text-teal-600 uppercase mb-1">% القابل للتحصيل (Scorable)</p>
        <div className="flex items-baseline gap-2">
          <p className="text-xl font-black text-teal-700">{scorablePercent}%</p>
          <span className="text-[8px] font-bold text-teal-400">فرص حقيقية</span>
        </div>
      </div>

      {/* 4. الحسابات عالية التعقيد */}
      <div className="bg-rose-50 p-5 rounded-[2rem] border border-rose-100 shadow-sm">
        <p className="text-[9px] font-black text-rose-600 uppercase mb-1">% عالية التعقيد</p>
        <div className="flex items-baseline gap-2">
          <p className="text-xl font-black text-rose-700">{complexPercent}%</p>
          <span className="text-[8px] font-bold text-rose-400">قضايا / متوفين</span>
        </div>
      </div>

      {/* 5. حديثي التعثر */}
      <div className="bg-amber-50 p-5 rounded-[2rem] border border-amber-100 shadow-sm">
        <p className="text-[9px] font-black text-amber-600 uppercase mb-1">حديثي التعثر (0-2)</p>
        <div className="flex items-center gap-2">
          <p className="text-xl font-black text-amber-700">{earlyDelinquency.toLocaleString()}</p>
          <span className="text-sm">🔥</span>
        </div>
      </div>

      {/* 6. المحصل الفعلي */}
      <div className="bg-slate-900 p-5 rounded-[2rem] border border-slate-800 shadow-xl">
        <p className="text-[9px] font-black text-teal-400 uppercase mb-1">المحصل الفعلي</p>
        <p className="text-xl font-black text-white">{totalCollected.toLocaleString()}</p>
        <p className="text-[7px] text-slate-500 font-bold mt-1">تارقت: {MONTHLY_TARGET.toLocaleString()}</p>
      </div>
    </div>
  );
};

export default StatsCards;
