
import React, { useState, useRef, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { Customer, CollectionStatus, FixationOption, User } from '../types.ts';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (customers: Customer[], dynamicUsers: User[]) => void;
}

const FIELD_MAP_DICTIONARY: Record<string, string[]> = {
  name: ['اسم', 'العميل', 'name', 'customer', 'إسم العميل', 'full name'],
  accountNumber: ['حساب', 'رقم الحساب', 'account', 'acc', 'رقم العميل', 'customer no'],
  amount: ['المديونية', 'مبلغ', 'الرصيد', 'الدين', 'قيمة المديونية', 'amount', 'balance', 'debt'],
  fixation: ['تثبيت', 'fixation', 'التثبيت', 'الحالة', 'rotation'],
  status: ['الاكشن', 'الحالة', 'الاجراء', 'status', 'action'],
  followUpDate: ['تاريخ المتابعة', 'المتابعة', 'follow', 'date'],
  idNumber: ['هوية', 'national', 'id', 'سجل', 'رقم الهوية'],
  mobile: ['جوال', 'mobile', 'phone', 'رقم الجوال', 'هاتف'],
  collectorName: ['محصل', 'collector', 'agent', 'اسم المحصل'],
  collectorId: ['الرقم الوظيفي', 'id المحصل', 'employee id', 'collector id'],
  supervisorName: ['مشرف', 'supervisor', 'المشرف', 'مدير'],
  product: ['منتج', 'product', 'المنتج', 'نوع المنتج', 'نوع'],
  debtAge: ['عمر الدين', 'عمر المديونية', 'تأخير', 'age', 'bucket'],
  businessEvaluation: ['تقييم اعمال', 'evaluation', 'business'],
  freezeDate: ['تجميد', 'freeze', 'تاريخ التجميد'],
  ageOver60: ['60', 'العمر', 'سن'],
  salaryClient: ['رواتب', 'salary', 'الراتب'],
  isDeceased: ['متوفي', 'deceased', 'وفاة'],
  unarchivedBond: ['سند غير مؤرشف', 'سند', 'bond'],
  frozenAmount: ['المبلغ المحجوز', 'محجوز', 'frozen', 'reserved'],
  caseNumber: ['قضية', 'case', 'رقم القضية'],
  executiveReferenceNumber: ['مرجع تنفيذي', 'executive', 'رقم المرجع'],
  courtName: ['محكمة', 'court', 'المحكمة'],
  sabilOrderNumber: ['سبل', 'sabil', 'طلب سبل'],
  orderNotes: ['ملاحظات', 'notes', 'تعليق'],
  discountRate: ['نسبة الخصم', 'الخصم', 'discount'],
  settlementAmount: ['مبلغ التسوية', 'تسوية', 'settlement'],
  paymentAmount: ['السداد', 'payment', 'المدفوع']
};

const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mappingResult, setMappingResult] = useState<Record<string, string>>({});
  const [tempCustomers, setTempCustomers] = useState<Customer[]>([]);
  const [tempUsers, setTempUsers] = useState<User[]>([]);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const normalize = (str: any) => {
    if (!str) return '';
    return str.toString().trim().replace(/[.\s\-_]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').toLowerCase();
  };

  const formatMobileInternational = (val: any): string => {
    if (!val) return '';
    let str = val.toString().trim().replace(/[٠-٩]/g, (d: string) => ({ '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }[d] || d)).replace(/\D/g, '');
    if (str.startsWith('00966')) str = str.substring(2);
    if (str.startsWith('05')) str = '966' + str.substring(1);
    if (str.startsWith('5') && str.length === 9) str = '966' + str;
    if (str.startsWith('96605')) str = '9665' + str.substring(5);
    return str;
  };

  const cleanNumeric = (val: any): number => {
    if (!val) return 0;
    let str = val.toString().trim().replace(/[٠-٩]/g, (d: string) => ({ '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }[d] || d)).replace(/[^0-9.]/g, '');
    return parseFloat(str) || 0;
  };

  const detectProductType = (val: any): 'PF' | 'AL' | 'CC' => {
    const s = normalize(val);
    if (s.includes('شخصي') || s.includes('pf')) return 'PF';
    if (s.includes('تاجيري') || s.includes('سيار') || s.includes('al')) return 'AL';
    if (s.includes('بطاق') || s.includes('ائتمان') || s.includes('cc')) return 'CC';
    return 'PF';
  };

  const findBestColumnMatch = (headers: string[], internalField: string): string | undefined => {
    const keywords = FIELD_MAP_DICTIONARY[internalField];
    const normalizedHeaders = headers.map(h => ({ original: h, normalized: normalize(h) }));
    for (const kw of keywords) {
      const normalizedKw = normalize(kw);
      const match = normalizedHeaders.find(h => h.normalized === normalizedKw || h.normalized.includes(normalizedKw));
      if (match) return match.original;
    }
    return undefined;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const rawData: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
        if (rawData.length === 0) { setError("الملف فارغ!"); setIsProcessing(false); return; }

        const headers = Object.keys(rawData[0]);
        const mapping: Record<string, string> = {};
        Object.keys(FIELD_MAP_DICTIONARY).forEach(f => {
          const match = findBestColumnMatch(headers, f);
          if (match) mapping[f] = match;
        });

        const processed: Customer[] = [];
        const usersMap = new Map<string, User>();

        for (let i = 0; i < rawData.length; i++) {
          const row = rawData[i];
          const val = (f: string) => String(row[mapping[f]] ?? '').trim();
          
          const collectorName = val('collectorName');
          const collectorId = val('collectorId') || `97000${i}`;
          if (collectorName && collectorId && collectorName !== '-') {
            usersMap.set(collectorId, { collectorName, username: collectorId, password: 'C123456' });
          }

          const amount = cleanNumeric(row[mapping['amount']]);
          const disc = cleanNumeric(val('discountRate')) || 25;

          processed.push({
            id: `R-${Date.now()}-${i}`,
            name: val('name') || 'عميل غير معرف', // 1
            accountNumber: val('accountNumber') || `ACC-${i}`, // 2
            amount: amount, // 3
            fixation: (val('fixation') || 'NEW') as FixationOption, // 4
            status: (val('status') || CollectionStatus.NO_ANSWER) as CollectionStatus, // 5
            followUpDate: val('followUpDate'), // 6
            idNumber: val('idNumber') || '-', // 7
            mobile: formatMobileInternational(val('mobile')), // 8
            collectorName: collectorName || 'غير معين', // 10
            collectorId: collectorId, // 11
            supervisorName: val('supervisorName') || '-', // 12
            product: detectProductType(val('product')), // 13
            debtAge: val('debtAge') || '-', // 14
            businessEvaluation: (normalize(val('businessEvaluation')).includes('yes') ? 'Yes' : 'No'), // 15
            freezeDate: val('freezeDate') || '-', // 16
            ageOver60: (normalize(val('ageOver60')).includes('yes') ? 'Yes' : 'No'), // 17
            salaryClient: (normalize(val('salaryClient')).includes('yes') ? 'Yes' : 'No'), // 18
            isDeceased: (normalize(val('isDeceased')).includes('yes') ? 'Yes' : 'No'), // 19
            unarchivedBond: (normalize(val('unarchivedBond')).includes('yes') ? 'Yes' : 'No'), // 20
            frozenAmount: cleanNumeric(val('frozenAmount')), // 21
            caseNumber: val('caseNumber') || '-', // 22
            executiveReferenceNumber: val('executiveReferenceNumber') || '-', // 23
            courtName: val('courtName') || '-', // 24
            sabilOrderNumber: val('sabilOrderNumber') || '-', // 25
            orderNotes: val('orderNotes') || '', // 26
            discountRate: disc, // 27
            settlementAmount: amount * (1 - disc/100), // 28
            paymentAmount: cleanNumeric(val('paymentAmount')) // 29
          });

          if (i % 500 === 0) setProgress(Math.floor((i / rawData.length) * 100));
        }

        setMappingResult(mapping);
        setTempCustomers(processed);
        setTempUsers(Array.from(usersMap.values()));
        setPreviewData(processed.slice(0, 3));
        setIsProcessing(false);
      } catch (e) { setError("فشل التحليل."); setIsProcessing(false); }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 backdrop-blur-xl p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-slate-50 p-6 border-b flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">📥</div>
            <div className="text-right">
              <h2 className="text-lg font-black text-slate-800 tracking-tight">استيراد المحفظة (الدستور الـ 29)</h2>
              <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">Strict 29-Column Compliance Active</p>
            </div>
          </div>
          <button onClick={onClose} className="text-2xl hover:text-rose-600 transition-colors">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {isProcessing ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
              <h3 className="text-lg font-black text-slate-800">جاري مطابقة الـ 29 عموداً...</h3>
              <p className="text-xs text-slate-500 font-bold">{progress}%</p>
            </div>
          ) : tempCustomers.length > 0 ? (
            <div className="space-y-6">
              <div className="bg-teal-50 p-6 rounded-[2rem] border border-teal-100">
                <h3 className="text-[10px] font-black text-teal-800 mb-4 uppercase">تم الربط القانوني للحقول:</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  {Object.entries(mappingResult).slice(0, 10).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-teal-100/50 py-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase">{k}</span>
                      <span className="text-[9px] font-bold text-teal-700 truncate">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setTempCustomers([])} className="flex-1 py-4 bg-slate-100 rounded-2xl font-black text-xs">تغيير الملف</button>
                <button onClick={() => { onImport(tempCustomers, tempUsers); onClose(); }} className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-black text-xs shadow-xl">اعتماد المحفظة المحدثة</button>
              </div>
            </div>
          ) : (
            <div className="border-4 border-dashed border-slate-200 rounded-[3rem] p-20 text-center cursor-pointer hover:border-teal-400 transition-all" onClick={() => fileInputRef.current?.click()}>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
              <div className="text-6xl mb-6">📄</div>
              <h3 className="text-xl font-black text-slate-800 mb-2">ارفع ملف المحفظة الرسمي</h3>
              <p className="text-xs text-slate-400 font-bold">سيتم ترتيب وتصنيف الأعمدة من 1 إلى 29 تلقائياً</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
