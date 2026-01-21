
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Customer, CollectionStatus, MONTHLY_TARGET } from '../types.ts';

interface AIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const AIPanel: React.FC<AIPanelProps> = ({ isOpen, onClose, customers }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'هلا والله يا بطل! أنا "ذكي" مساعدك الشخصي في التحصيل. عطني أي سؤال عن محفظتك أو اطلب مني أرتب لك جدول اتصالات اليوم.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // تجهيز ملخص المحفظة ليراه الموديل كـ Context
  const portfolioSummary = useMemo(() => {
    const totalBalance = customers.reduce((s, c) => s + c.amount, 0);
    const collected = customers.reduce((s, c) => c.status === CollectionStatus.SETTLED ? s + (c.paymentAmount || 0) : s, 0);
    const salaryCount = customers.filter(c => c.salaryClient === 'Yes').length;
    const deceasedCount = customers.filter(c => c.isDeceased === 'Yes').length;
    const legalCount = customers.filter(c => c.caseNumber !== '-').length;
    const topDebtors = customers.slice(0, 5).map(c => `${c.name} (${c.amount} ريال)`);

    return `
      إحصائيات المحفظة الحالية للموظف:
      - إجمالي المديونية: ${totalBalance.toLocaleString()} ريال.
      - المحصل الفعلي: ${collected.toLocaleString()} ريال.
      - التارقت الشهري: ${MONTHLY_TARGET.toLocaleString()} ريال.
      - عدد عملاء الرواتب: ${salaryCount}.
      - عدد حالات الوفاة: ${deceasedCount}.
      - عدد القضايا القانونية: ${legalCount}.
      - أعلى 5 مديونيات: ${topDebtors.join(', ')}.
    `;
  }, [customers]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          {
            role: 'user',
            parts: [{ text: `
              سياق العمل: أنت "ذكي"، خبير تحصيل ديون سعودي محترف ومحفز. 
              بيانات المحفظة الحالية: ${portfolioSummary}
              تعليمات: 
              - تحدث بلهجة سعودية بيضاء مهنية.
              - ركز على قاعدة (0-2 بدون قضايا = ذهب).
              - حذر من تضييع الوقت مع المتوفين دون أوراق رسمية.
              - حفز الموظف للوصول لنسبة 60% للحصول على الحافز.
              - أجب على سؤال الموظف التالي بدقة: ${userMessage}
            `}]
          }
        ],
        config: {
          temperature: 0.7,
          topP: 0.95,
        }
      });

      const aiResponse = response.text || "المعذرة، واجهت مشكلة في التحليل. حاول مرة ثانية يا بطل.";
      setMessages(prev => [...prev, { role: 'model', text: aiResponse }]);
    } catch (error) {
      console.error('AI Error:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'يبدو أن هناك ضغط على النظام، جرب تسألني بعد شوي.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-end bg-slate-950/40 backdrop-blur-md transition-all" dir="rtl">
      <div className="w-full max-w-lg h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-500 overflow-hidden border-l border-slate-200">
        
        {/* Header */}
        <div className="p-6 bg-slate-950 text-white flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-teal-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg animate-float">🤖</div>
            <div>
              <h2 className="text-lg font-black tracking-tight">المساعد "ذكي"</h2>
              <p className="text-[9px] text-teal-400 font-bold uppercase tracking-widest">Powered by Gemini 3 Pro</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-rose-500/20 text-2xl transition-all">&times;</button>
        </div>

        {/* Chat Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50 custom-scrollbar">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-bold leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-white border border-slate-200 text-slate-700 rounded-tr-none' 
                  : 'bg-teal-600 text-white rounded-tl-none shadow-teal-500/10'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-end">
              <div className="bg-teal-100 text-teal-600 p-4 rounded-3xl rounded-tl-none flex gap-2 items-center">
                <span className="w-1.5 h-1.5 bg-teal-600 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-teal-600 rounded-full animate-bounce delay-75"></span>
                <span className="w-1.5 h-1.5 bg-teal-600 rounded-full animate-bounce delay-150"></span>
                <span className="text-[10px] font-black uppercase">جاري التحليل...</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex gap-2 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setInput('اعطني ملخص سريع لمحفظتي')}
            className="whitespace-nowrap px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 hover:border-teal-500 transition-colors"
          >
            📋 ملخص المحفظة
          </button>
          <button 
            onClick={() => setInput('من أفضل 5 عملاء أتواصل معهم اليوم؟')}
            className="whitespace-nowrap px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 hover:border-teal-500 transition-colors"
          >
            🎯 أفضل الفرص
          </button>
          <button 
            onClick={() => setInput('كيف أقدر أوصل للتارجت هذا الشهر؟')}
            className="whitespace-nowrap px-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-600 hover:border-teal-500 transition-colors"
          >
            💰 خطة الحافز
          </button>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-100">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
              placeholder="اسأل ذكي عن أي شيء..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pr-4 pl-14 text-sm font-bold outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all resize-none h-16"
            />
            <button 
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className="absolute left-3 bottom-3 w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-teal-600 transition-all disabled:opacity-30 disabled:grayscale shadow-lg"
            >
              🚀
            </button>
          </div>
          <p className="text-[8px] text-slate-400 font-bold text-center mt-3 uppercase tracking-widest">
            الذكاء الاصطناعي قد يخطئ، تأكد دائماً من الأرقام في الجدول الرئيسي.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIPanel;
