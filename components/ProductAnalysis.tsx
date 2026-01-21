
import React, { useMemo } from 'react';
import { Customer } from '../types.ts';

interface ProductAnalysisProps {
  customers: Customer[];
}

const ProductAnalysis: React.FC<ProductAnalysisProps> = ({ customers }) => {
  const stats = useMemo(() => {
    const products = {
      PF: { label: 'تمويل شخصي', count: 0, balance: 0, color: 'bg-blue-600', textColor: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-100' },
      AL: { label: 'تمويل تأجيري', count: 0, balance: 0, color: 'bg-amber-600', textColor: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-100' },
      CC: { label: 'بطاقة ائتمانية', count: 0, balance: 0, color: 'bg-indigo-600', textColor: 'text-indigo-600', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-100' }
    };

    customers.forEach(c => {
      const p = c.product as keyof typeof products;
      if (products[p]) {
        products[p].count++;
        products[p].balance += c.amount;
      }
    });

    const totalBalance = customers.reduce((s, c) => s + c.amount, 0) || 1;
    return Object.entries(products).map(([key, data]) => ({
      key,
      ...data,
      percent: (data.balance / totalBalance * 100).toFixed(1)
    }));
  }, [customers]);

  return (
    <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl overflow-hidden h-full" dir="rtl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-3xl shadow-inner border border-indigo-500/20">💳</div>
        <div>
          <h3 className="text-xl font-black text-slate-800 tracking-tight">تحليل هيكل المنتجات</h3>
          <p className="text-[10px] text-indigo-600 font-bold uppercase tracking-[0.2em] mt-1">Product Portfolio Mix</p>
        </div>
      </div>

      <div className="space-y-4">
        {stats.map((product) => (
          <div key={product.key} className={`p-6 ${product.bgColor} border ${product.borderColor} rounded-[2.5rem] relative overflow-hidden group hover:shadow-md transition-all`}>
            <div className="relative z-10 flex justify-between items-center">
              <div className="flex flex-col">
                <div className="flex items-center gap-2 mb-1">
                   <span className={`w-2 h-2 rounded-full ${product.color}`}></span>
                   <h4 className="text-xs font-black text-slate-800 uppercase">{product.label}</h4>
                </div>
                <p className="text-xl font-black text-slate-900 tabular-nums">
                  {product.balance.toLocaleString()} 
                  <span className="text-[9px] opacity-40 mr-1">ر.س</span>
                </p>
                <p className="text-[9px] text-slate-400 font-bold mt-1">
                  {product.count.toLocaleString()} حساب نشط
                </p>
              </div>
              
              <div className="text-left">
                <div className={`${product.textColor} text-2xl font-black tabular-nums`}>
                  {product.percent}%
                </div>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">من إجمالي المحفظة</p>
              </div>
            </div>
            
            {/* Progress Bar Background */}
            <div className="absolute bottom-0 right-0 left-0 h-1.5 bg-slate-200/50">
              <div 
                className={`h-full ${product.color} transition-all duration-1000`} 
                style={{ width: `${product.percent}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 pt-6 border-t border-slate-50">
        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase">الأكثر تركزاً</p>
            <p className="text-xs font-black text-indigo-600">
              {stats.reduce((prev, current) => (parseFloat(prev.percent) > parseFloat(current.percent)) ? prev : current).label}
            </p>
          </div>
          <div className="w-px h-8 bg-slate-100"></div>
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase">متوسط حجم الحساب</p>
            <p className="text-xs font-black text-slate-700">
              {(customers.reduce((s, c) => s + c.amount, 0) / (customers.length || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })} ر.س
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductAnalysis;
