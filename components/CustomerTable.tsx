
import React, { useState, useMemo, useRef } from 'react';
import { Customer, CollectionStatus, FixationOption } from '../types.ts';
import CustomerDetailModal from './CustomerDetailModal.tsx';

interface CustomerTableProps {
  customers: Customer[];
  onUpdateField: (id: string, field: keyof Customer, value: any) => void;
  messageTemplate: string;
}

type Filters = Partial<Record<keyof Customer, string>>;

const ROW_HEIGHT = 56;

const CustomerTable: React.FC<CustomerTableProps> = ({ customers, onUpdateField, messageTemplate }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [isPinned, setIsPinned] = useState(true);
  const [filters, setFilters] = useState<Filters>({});
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFilterChange = (field: keyof Customer, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  // Fixed error: Property 'toLowerCase' does not exist on type 'unknown'
  const filteredData = useMemo(() => {
    return customers.filter(c => {
      return Object.entries(filters).every(([field, value]) => {
        if (!value) return true;
        // Ensure value is treated as string to avoid unknown type error
        const searchStr = String(value).toLowerCase();
        const customerValue = String(c[field as keyof Customer] || '').toLowerCase();
        return customerValue.includes(searchStr);
      });
    });
  }, [customers, filters]);

  const getStatusColor = (s: string) => {
    if (s.includes('سداد')) return 'bg-emerald-600 text-white';
    if (s.includes('وعد')) return 'bg-yellow-400 text-slate-900';
    if (s.includes('خطأ')) return 'bg-rose-600 text-white';
    return 'bg-slate-400 text-white';
  };

  const FilterInput = ({ field, placeholder, type = 'text', options }: { field: keyof Customer, placeholder: string, type?: 'text' | 'select', options?: string[] }) => (
    <div className="px-1 pb-2">
      {type === 'select' ? (
        <select
          value={filters[field] || ''}
          onChange={(e) => handleFilterChange(field, e.target.value)}
          className="w-full bg-white/10 border border-white/20 rounded-lg py-1 px-2 text-[9px] font-bold text-white outline-none focus:ring-2 focus:ring-teal-500/50 appearance-none cursor-pointer"
        >
          <option value="" className="text-slate-900">الكل</option>
          {options?.map(opt => (
            <option key={opt} value={opt} className="text-slate-900">{opt}</option>
          ))}
        </select>
      ) : (
        <input
          type="text"
          value={filters[field] || ''}
          onChange={(e) => handleFilterChange(field, e.target.value)}
          placeholder={placeholder}
          className="w-full bg-white/10 border border-white/20 rounded-lg py-1 px-2 text-[9px] font-bold text-white placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-teal-500/50 text-center"
        />
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden relative">
      <div 
        ref={containerRef}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        className="flex-1 overflow-auto custom-scrollbar relative bg-white" 
        dir="ltr"
      >
        <div style={{ height: `${filteredData.length * ROW_HEIGHT}px`, position: 'relative' }}>
          <table className="w-full text-[10px] text-center border-separate border-spacing-0 min-w-[4200px] table-fixed">
            <thead className="sticky top-0 z-50">
              <tr className="bg-slate-950 text-white font-black uppercase whitespace-nowrap shadow-md">
                {/* 1: اسم العميل */}
                <th style={{ width: '250px' }} className={`px-4 py-4 border-b border-r border-white/5 transition-all ${isPinned ? 'sticky left-0 z-[51] bg-slate-950 shadow-xl' : ''}`}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => setIsPinned(!isPinned)} className={`w-7 h-7 rounded-lg flex items-center justify-center ${isPinned ? 'bg-teal-600' : 'bg-slate-800'}`}>📌</button>
                      <span>1. اسم العميل</span>
                    </div>
                    <FilterInput field="name" placeholder="فلترة بالاسم..." />
                  </div>
                </th>
                <th style={{ width: '150px' }} className="px-2 py-4 border-b border-r border-white/5">
                  <div className="flex flex-col gap-2">
                    <span>2. رقم الحساب</span>
                    <FilterInput field="accountNumber" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '160px' }} className="px-2 py-4 border-b border-r border-white/5 text-teal-400">
                  <div className="flex flex-col gap-2">
                    <span>3. المديونية (C)</span>
                    <FilterInput field="amount" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '110px' }} className="px-2 py-4 border-b border-r border-white/5">
                  <div className="flex flex-col gap-2">
                    <span>4. التثبيت</span>
                    <FilterInput field="fixation" placeholder="الكل" type="select" options={['KEEP', 'Rotation 1', 'Rotation 2', 'Rotation 3', 'NEW']} />
                  </div>
                </th>
                <th style={{ width: '130px' }} className="px-2 py-4 border-b border-r border-white/5">
                  <div className="flex flex-col gap-2">
                    <span>5. الاكشن</span>
                    <FilterInput field="status" placeholder="الكل" type="select" options={Object.values(CollectionStatus)} />
                  </div>
                </th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>6. تاريخ المتابعة</span>
                    <FilterInput field="followUpDate" placeholder="YYYY-MM-DD" />
                  </div>
                </th>
                <th style={{ width: '150px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>7. رقم الهوية</span>
                    <FilterInput field="idNumber" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '150px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>8. رقم الجوال</span>
                    <FilterInput field="mobile" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '110px' }} className="px-2 py-4 border-b border-r border-white/5">9. واتساب</th>
                <th style={{ width: '220px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>10. اسم المحصل</span>
                    <FilterInput field="collectorName" placeholder="فلترة بالاسم..." />
                  </div>
                </th>
                <th style={{ width: '130px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>11. ID المحصل</span>
                    <FilterInput field="collectorId" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '200px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>12. اسم المشرف</span>
                    <FilterInput field="supervisorName" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>13. نوع المنتج</span>
                    <FilterInput field="product" placeholder="الكل" type="select" options={['PF', 'AL', 'CC']} />
                  </div>
                </th>
                <th style={{ width: '110px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>14. عمر الدين</span>
                    <FilterInput field="debtAge" placeholder="Bucket..." />
                  </div>
                </th>
                <th style={{ width: '110px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>15. تقييم اعمال</span>
                    <FilterInput field="businessEvaluation" placeholder="الكل" type="select" options={['Yes', 'No']} />
                  </div>
                </th>
                <th style={{ width: '140px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>16. تاريخ التجميد</span>
                    <FilterInput field="freezeDate" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '110px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>17. العمر 60+</span>
                    <FilterInput field="ageOver60" placeholder="الكل" type="select" options={['Yes', 'No']} />
                  </div>
                </th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>18. عميل رواتب</span>
                    <FilterInput field="salaryClient" placeholder="الكل" type="select" options={['Yes', 'No']} />
                  </div>
                </th>
                <th style={{ width: '90px' }} className="px-2 py-4 border-b border-r border-rose-400 text-rose-400">
                   <div className="flex flex-col gap-2">
                    <span>19. متوفي</span>
                    <FilterInput field="isDeceased" placeholder="الكل" type="select" options={['Yes', 'No']} />
                  </div>
                </th>
                <th style={{ width: '130px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>20. سند غير مؤرشف</span>
                    <FilterInput field="unarchivedBond" placeholder="الكل" type="select" options={['Yes', 'No']} />
                  </div>
                </th>
                <th style={{ width: '160px' }} className="px-2 py-4 border-b border-r border-white/5 bg-amber-500/10 text-amber-500">
                   <div className="flex flex-col gap-2">
                    <span>21. المبلغ المحجوز</span>
                    <FilterInput field="frozenAmount" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '150px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>22. رقم القضية</span>
                    <FilterInput field="caseNumber" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '150px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>23. مرجع تنفيذي</span>
                    <FilterInput field="executiveReferenceNumber" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '220px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>24. اسم المحكمة</span>
                    <FilterInput field="courtName" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '180px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>25. رقم طلب سبل</span>
                    <FilterInput field="sabilOrderNumber" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '300px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>26. ملاحظات الطلب</span>
                    <FilterInput field="orderNotes" placeholder="بحث بالملاحظات..." />
                  </div>
                </th>
                <th style={{ width: '100px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>27. نسبة الخصم</span>
                    <FilterInput field="discountRate" placeholder="%" />
                  </div>
                </th>
                <th style={{ width: '150px' }} className="px-2 py-4 border-b border-r border-white/5">
                   <div className="flex flex-col gap-2">
                    <span>28. مبلغ التسوية</span>
                    <FilterInput field="settlementAmount" placeholder="فلترة..." />
                  </div>
                </th>
                <th style={{ width: '160px' }} className="px-2 py-4 border-b bg-slate-900 text-yellow-400">
                   <div className="flex flex-col gap-2">
                    <span>29. السداد</span>
                    <FilterInput field="paymentAmount" placeholder="فلترة..." />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((c, idx) => (
                <tr key={c.id} onClick={() => setSelectedCustomer(c)} style={{ height: `${ROW_HEIGHT}px` }} className={`transition-all duration-200 cursor-pointer border-b border-slate-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} hover:bg-teal-50`}>
                  <td className={`px-4 py-0 font-black text-center border-r border-slate-200 truncate transition-all ${isPinned ? 'sticky left-0 z-40 bg-inherit shadow-md' : ''}`} dir="rtl">{c.name}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-bold tabular-nums">{c.accountNumber}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-black text-slate-950 tabular-nums bg-teal-50/30">{c.amount.toLocaleString()}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-bold text-blue-600">{c.fixation}</td>
                  <td className="px-2 py-0 border-r border-slate-100">
                    <div className={`rounded-lg px-2 py-1 text-[8px] font-black truncate border ${getStatusColor(c.status)}`}>{c.status}</div>
                  </td>
                  <td className="px-2 py-0 border-r border-slate-100 font-bold">{c.followUpDate || '-'}</td>
                  <td className="px-2 py-0 border-r border-slate-100 tabular-nums">{c.idNumber}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-black tabular-nums">{c.mobile}</td>
                  <td className="px-2 py-0 border-r border-slate-100">
                    <button onClick={(e) => { e.stopPropagation(); window.open(`https://wa.me/${c.mobile}`, '_blank'); }} className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-[9px] font-black">واتساب</button>
                  </td>
                  <td className="px-2 py-0 border-r border-slate-100 font-bold truncate" dir="rtl">{c.collectorName}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-bold tabular-nums">{c.collectorId}</td>
                  <td className="px-2 py-0 border-r border-slate-100 truncate" dir="rtl">{c.supervisorName}</td>
                  <td className="px-2 py-0 border-r border-slate-100">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black ${c.product === 'PF' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{c.product}</span>
                  </td>
                  <td className="px-2 py-0 border-r border-slate-100">{c.debtAge}</td>
                  <td className="px-2 py-0 border-r border-slate-100">{c.businessEvaluation}</td>
                  <td className="px-2 py-0 border-r border-slate-100 tabular-nums">{c.freezeDate}</td>
                  <td className="px-2 py-0 border-r border-slate-100">{c.ageOver60}</td>
                  <td className="px-2 py-0 border-r border-slate-100">{c.salaryClient}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-black text-rose-600">{c.isDeceased}</td>
                  <td className="px-2 py-0 border-r border-slate-100">{c.unarchivedBond}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-black text-amber-600 tabular-nums bg-amber-50/30">{c.frozenAmount.toLocaleString()}</td>
                  <td className="px-2 py-0 border-r border-slate-100 tabular-nums">{c.caseNumber}</td>
                  <td className="px-2 py-0 border-r border-slate-100 tabular-nums">{c.executiveReferenceNumber}</td>
                  <td className="px-2 py-0 border-r border-slate-100 truncate" dir="rtl">{c.courtName}</td>
                  <td className="px-2 py-0 border-r border-slate-100 tabular-nums">{c.sabilOrderNumber}</td>
                  <td className="px-2 py-0 border-r border-slate-100 truncate" dir="rtl">{c.orderNotes}</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-black">{c.discountRate}%</td>
                  <td className="px-2 py-0 border-r border-slate-100 font-black text-teal-700 tabular-nums">{c.settlementAmount.toLocaleString()}</td>
                  <td className="px-2 py-0 bg-yellow-400/10 font-black text-slate-900 tabular-nums">{c.paymentAmount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedCustomer && (
        <CustomerDetailModal customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} onUpdateField={onUpdateField} messageTemplate={messageTemplate} />
      )}
    </div>
  );
};

export default CustomerTable;
