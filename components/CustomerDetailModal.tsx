
import React, { useState } from 'react';
import { Customer, CollectionStatus } from '../types.ts';

interface CustomerDetailModalProps {
  customer: Customer | null;
  onClose: () => void;
  onUpdateField?: (id: string, field: keyof Customer, value: any) => void;
  messageTemplate?: string;
}

const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ customer, onClose, onUpdateField, messageTemplate }) => {
  const [localNotes, setLocalNotes] = useState(customer?.orderNotes || '');
  const [localFollowUp, setLocalFollowUp] = useState(customer?.followUpDate || '');
  const [isUpdating, setIsUpdating] = useState(false);

  if (!customer) return null;

  const isDeceased = customer.isDeceased === 'Yes';
  const isSalary = customer.salaryClient === 'Yes';

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const getProductName = (p: string) => {
    switch(p) {
      case 'PF': return 'التمويل الشخصي';
      case 'AL': return 'التمويل التأجيري';
      case 'CC': return 'البطاقة الإئتمانية';
      default: return p;
    }
  };

  const handleSaveAll = () => {
    if (onUpdateField) {
      setIsUpdating(true);
      onUpdateField(customer.id, 'orderNotes', localNotes);
      onUpdateField(customer.id, 'followUpDate', localFollowUp);
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const generateWhatsAppLink = () => {
    if (!messageTemplate) return '#';
    let msg = messageTemplate
      .replace(/{customerName}/g, customer.name)
      .replace(/{amount}/g, formatCurrency(customer.amount))
      .replace(/{product}/g, getProductName(customer.product))
      .replace(/{collectorName}/g, customer.collectorName)
      .replace(/{settlementAmount}/g, formatCurrency(customer.settlementAmount || 0))
      .replace(/{debtAge}/g, customer.debtAge)
      .replace(/{freezeDate}/g, customer.freezeDate);

    return `https://wa.me/${customer.mobile}?text=${encodeURIComponent(msg)}`;
  };

  const DetailItem = ({ label, value, highlight = false }: { label: string, value: string | number, highlight?: boolean }) => (
    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
      <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">{label}</p>
      <p className={`text-xs font-black ${highlight ? 'text-teal-600' : 'text-slate-800'}`}>{value || '-'}</p>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" dir="rtl">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 max-h-[95vh] flex flex-col text-center border border-slate-200">
        
        <div className={`p-6 text-white flex justify-between items-center shrink-0 ${isDeceased ? 'bg-slate-950' : 'bg-slate-900'}`}>
          <div className="flex items-center gap-4 text-right">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg shrink-0 ${isDeceased ? 'bg-rose-600' : isSalary ? 'bg-teal-600' : 'bg-blue-600'}`}>
              {isDeceased ? '⚰️' : isSalary ? '🏦' : '👤'}
            </div>
            <div className="text-right">
              <h2 className="text-xl font-black">{customer.name}</h2>
              <div className="flex gap-4 text-[10px] font-bold text-slate-400 mt-1">
                <span className="bg-white/10 px-2 py-0.5 rounded-lg">{customer.accountNumber}</span>
                <span className="text-teal-400 font-black">{formatCurrency(customer.amount)} ر.س</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 text-2xl">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {isDeceased && (
            <div className="p-5 bg-rose-50 border-2 border-rose-200 rounded-3xl text-right animate-pulse">
              <h4 className="text-sm font-black text-rose-800 mb-1">⚠️ القاعدة الذهبية (المتوفين):</h4>
              <p className="text-[11px] text-rose-600 font-bold leading-relaxed">
                ممنوع منعاً باتاً أي إعفاء بدون حضور الورثة للفرع ورفع (شهادة الوفاة + صك الحصر + الوكالة). لا تضيع وقتك بالحلول السهلة.
              </p>
            </div>
          )}

          {isSalary && (
            <div className="p-5 bg-teal-50 border-2 border-teal-200 rounded-3xl text-right">
              <h4 className="text-sm font-black text-teal-800 mb-1">✅ عميل راتب (العمود الفقري):</h4>
              <p className="text-[11px] text-teal-600 font-bold">
                هذا العميل هو فرصتك الكبيرة لكسر التارقت. وجهه للتسوية أو إعادة الجدولة فوراً.
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-center">
               <label className="text-[10px] font-black text-slate-400 uppercase mb-2">تاريخ المتابعة القادمة</label>
               <input 
                type="date" 
                value={localFollowUp}
                onChange={(e) => setLocalFollowUp(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-black text-slate-700 outline-none focus:ring-4 focus:ring-teal-500/10 text-center"
              />
            </div>
            
            <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-100 flex items-center justify-center gap-3">
              {!isDeceased && (
                <a href={generateWhatsAppLink()} target="_blank" className="flex-1 bg-emerald-600 text-white py-3 rounded-xl text-xs font-black shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all">واتساب 💬</a>
              )}
              <a href={`tel:${customer.mobile}`} className="flex-1 bg-blue-600 text-white py-3 rounded-xl text-xs font-black shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all">اتصال 📞</a>
            </div>
          </div>

          <div className="space-y-6">
            <section>
              <h3 className="text-[11px] font-black text-slate-800 mb-3 border-r-4 border-teal-600 pr-3 uppercase text-right">تحليل المديونية</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <DetailItem label="المبلغ (C)" value={formatCurrency(customer.amount)} highlight />
                <DetailItem label="الخصم المتاح" value={`${customer.discountRate}%`} />
                <DetailItem label="قيمة التسوية" value={formatCurrency(customer.settlementAmount)} highlight />
                <DetailItem label="نوع المنتج" value={getProductName(customer.product)} />
                <DetailItem label="عمر المديونية" value={customer.debtAge} />
                <DetailItem label="التثبيت" value={customer.fixation} />
              </div>
            </section>

            <section>
              <h3 className="text-[11px] font-black text-slate-800 mb-3 border-r-4 border-blue-600 pr-3 uppercase text-right">بيانات قانونية ومرجعية</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <DetailItem label="رقم القضية" value={customer.caseNumber} />
                <DetailItem label="مرجع التنفيذ" value={customer.executiveReferenceNumber} />
                <DetailItem label="المحكمة المختصة" value={customer.courtName} />
                <DetailItem label="رقم سِيبُل" value={customer.sabilOrderNumber} />
                <DetailItem label="تاريخ التجميد" value={customer.freezeDate} />
                <DetailItem label="تقييم الأعمال" value={customer.businessEvaluation} />
              </div>
            </section>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <h3 className="text-[11px] font-black text-slate-800 mb-3 text-right">الملاحظات والتوثيق اليومي:</h3>
            <textarea 
              value={localNotes}
              onChange={(e) => setLocalNotes(e.target.value)}
              className="w-full h-24 bg-white p-4 text-xs text-slate-700 rounded-xl border border-slate-200 outline-none focus:ring-4 focus:ring-teal-500/10 transition-all resize-none text-right font-medium"
              placeholder="سجل نتائج الاتصال هنا..."
            />
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
          <div className="text-right">
             <span className="text-[8px] font-bold text-slate-400 block mb-1">المحصل المسؤول</span>
             <span className="text-xs font-black text-slate-800 italic">{customer.collectorName}</span>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-2.5 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all">إلغاء</button>
            <button onClick={handleSaveAll} disabled={isUpdating} className="px-10 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 shadow-xl active:scale-95 disabled:opacity-50 transition-all">
              {isUpdating ? 'جاري الحفظ...' : 'حفظ التوثيق'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailModal;
