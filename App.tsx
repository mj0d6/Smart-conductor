
import React, { useState, useEffect, useMemo } from 'react';
import { Customer, CollectionStatus, TARGET_COUNT, User } from './types.ts';
import { SAMPLE_PORTFOLIO } from './data/samplePortfolio.ts';
import Dashboard from './components/Dashboard.tsx';
import CustomerTable from './components/CustomerTable.tsx';
import StatsCards from './components/StatsCards.tsx';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import MessageTemplateEditor from './components/MessageTemplateEditor.tsx';
import ImportModal from './components/ImportModal.tsx';
import EmployeeDashboard from './components/EmployeeDashboard.tsx';
import LoginModal from './components/LoginModal.tsx';

const STORAGE_KEY = 'SMART_COLLECTOR_DATA_V4';
const AUTH_KEY = 'SMART_COLLECTOR_AUTH_V1';
const DYNAMIC_USERS_KEY = 'SMART_COLLECTOR_DYNAMIC_USERS_V1';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [dynamicUsers, setDynamicUsers] = useState<User[]>([]);
  const [isDefaultPortfolio, setIsDefaultPortfolio] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'reports'>('dashboard');
  const [customerViewMode, setCustomerViewMode] = useState<'selection' | 'full' | 'employee'>('selection');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isMessageEditorOpen, setIsMessageEditorOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [messageTemplate, setMessageTemplate] = useState(`السلام عليكم ورحمة الله
الأخ: {customerName}
معاك {collectorName} من قسم التحصيل - Smart Collector.
بخصوص منتج {product} بمبلغ {amount} ريال.
نحيطكم علماً بعرض التسوية المتاح: {settlementAmount} ريال.`);

  useEffect(() => {
    // تحميل التوثيق
    const savedAuth = localStorage.getItem(AUTH_KEY);
    if (savedAuth) {
      try { 
        const user = JSON.parse(savedAuth);
        setCurrentUser(user);
        if (user && !user.isAdmin) {
          setCustomerViewMode('employee');
          setSelectedEmployee(user.collectorName);
        }
      } catch(e) {}
    }

    // تحميل الموظفين المستوردين
    const savedUsers = localStorage.getItem(DYNAMIC_USERS_KEY);
    if (savedUsers) {
      try { setDynamicUsers(JSON.parse(savedUsers)); } catch(e) {}
    }

    // تحميل البيانات
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try { 
        const parsed = JSON.parse(savedData);
        if (parsed.length > 0) {
          setCustomers(parsed);
          setIsDefaultPortfolio(false);
        } else {
          loadDefaultPortfolio();
        }
      } catch (e) { 
        loadDefaultPortfolio();
      }
    } else {
      loadDefaultPortfolio();
    }
  }, []);

  const loadDefaultPortfolio = () => {
    setCustomers(SAMPLE_PORTFOLIO);
    setIsDefaultPortfolio(true);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    setIsLoginModalOpen(false);
    
    if (!user.isAdmin) {
      setActiveTab('dashboard');
      setCustomerViewMode('employee');
      setSelectedEmployee(user.collectorName);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(AUTH_KEY);
    setSelectedEmployee(null);
    setActiveTab('dashboard');
    setCustomerViewMode('selection');
  };

  const handleUpdateField = (id: string, field: keyof Customer, value: any) => {
    const updated = customers.map(c => c.id === id ? { ...c, [field]: value } : c);
    setCustomers(updated);
    setIsDefaultPortfolio(false); 
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch(e) {}
  };

  const handleImport = (newCustomers: Customer[], newUsers: User[]) => {
    setCustomers(newCustomers);
    setIsDefaultPortfolio(false);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(newCustomers)); } catch(e) {}
    
    // دمج الموظفين الجدد مع الحاليين
    if (newUsers.length > 0) {
      setDynamicUsers(newUsers);
      try { localStorage.setItem(DYNAMIC_USERS_KEY, JSON.stringify(newUsers)); } catch(e) {}
    }
  };

  const dynamicEmployeesList = useMemo(() => {
    const uniqueNames = Array.from(new Set(
      customers.map(c => c.collectorName).filter(name => name && name !== '-' && name !== 'غير معين')
    ));
    return uniqueNames.sort();
  }, [customers]);

  const filteredEmployees = useMemo(() => {
    if (!employeeSearchTerm) return dynamicEmployeesList;
    return dynamicEmployeesList.filter(emp => emp.toLowerCase().includes(employeeSearchTerm.toLowerCase()));
  }, [employeeSearchTerm, dynamicEmployeesList]);

  const filtered = useMemo(() => {
    let result = [...customers];
    
    if (currentUser && !currentUser.isAdmin) {
      result = result.filter(c => c.collectorName === currentUser.collectorName);
    } else if (activeTab === 'customers' && customerViewMode === 'employee' && selectedEmployee) {
      result = result.filter(c => c.collectorName === selectedEmployee);
    }
    
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(s) || 
        c.accountNumber.includes(s) || 
        c.idNumber.includes(s)
      );
    }
    
    return result.sort((a, b) => b.amount - a.amount);
  }, [customers, searchTerm, activeTab, customerViewMode, selectedEmployee, currentUser]);

  const handleTabChange = (t: 'dashboard' | 'customers' | 'reports') => {
    setActiveTab(t);
    if (t === 'customers' && (!currentUser || currentUser.isAdmin)) {
      if (!selectedEmployee) setCustomerViewMode('selection');
    }
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden" dir="rtl">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        onReset={() => {
          if (confirm('هل أنت متأكد من استعادة "المحفظة الرئيسية"؟ سيتم فقدان كافة المديونيات والموظفين المستوردين.')) {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(DYNAMIC_USERS_KEY);
            setDynamicUsers([]);
            loadDefaultPortfolio();
          }
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          searchTerm={searchTerm} 
          setSearchTerm={setSearchTerm} 
          onImportClick={() => setIsImportModalOpen(true)}
          onTemplateClick={() => setIsMessageEditorOpen(true)}
          onMenuClick={() => setIsSidebarOpen(true)}
          currentUser={currentUser}
          onLogout={handleLogout}
          onLoginClick={() => setIsLoginModalOpen(true)}
          isDefaultPortfolio={isDefaultPortfolio}
        />
        
        <div className={`flex-1 overflow-y-auto overflow-x-hidden ${activeTab === 'customers' && customerViewMode !== 'selection' ? 'p-0' : 'p-3 md:p-4 space-y-4'}`}>
          {isDefaultPortfolio && (
            <div className="bg-teal-50 border border-teal-200 p-4 rounded-2xl flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg">📁</div>
                <div>
                  <h4 className="text-xs font-black text-teal-800">أنت تستعرض "المحفظة الرئيسية المعتمدة" ({TARGET_COUNT.toLocaleString()} سجل)</h4>
                  <p className="text-[10px] text-teal-600 font-bold uppercase tracking-tight">استورد ملفك الخاص لتفعيل الموظفين المكتشفين تلقائياً.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsImportModalOpen(true)}
                  className="bg-slate-900 text-white px-4 py-1.5 rounded-xl text-[10px] font-black shadow-md hover:bg-slate-800 transition-colors"
                >
                  استيراد شامل
                </button>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-4">
              {currentUser && !currentUser.isAdmin && (
                <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center justify-between shrink-0">
                  <div>
                    <h2 className="text-xl font-black text-slate-800">مرحباً بك، {currentUser.collectorName}</h2>
                    <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest mt-1">المعرف الوظيفي النشط: {currentUser.username}</p>
                  </div>
                  <div className="bg-teal-50 px-4 py-2 rounded-xl border border-teal-100">
                    <span className="text-xs font-black text-teal-700">إجمالي مديونيتك: {filtered.reduce((s,c) => s+c.amount, 0).toLocaleString()} ر.س</span>
                  </div>
                </div>
              )}
              
              <StatsCards customers={filtered} />
              
              <Dashboard 
                customers={filtered} 
                onUpdateField={handleUpdateField} 
                messageTemplate={messageTemplate}
                currentUser={currentUser}
              />

              {currentUser && !currentUser.isAdmin && (
                <div className="flex flex-col bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm mt-4 min-h-[600px]">
                   <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center text-white text-xs">📋</div>
                         <h3 className="text-sm font-black text-slate-800">قائمة مديونياتك المباشرة</h3>
                      </div>
                      <div className="bg-teal-100 text-teal-700 px-3 py-1 rounded-lg text-[10px] font-black">{filtered.length} سجل</div>
                   </div>
                   <div className="flex-1">
                      <CustomerTable customers={filtered} onUpdateField={handleUpdateField} messageTemplate={messageTemplate} />
                   </div>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'customers' && (
            <div className="min-h-[calc(100vh-64px)] flex flex-col">
              {(!currentUser || currentUser.isAdmin) && customerViewMode === 'selection' ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] space-y-8 p-4">
                  <div className="text-center">
                    <h2 className="text-2xl font-black text-slate-800 mb-2">إدارة المحفظة الرئيسية</h2>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">SMART COLLECTOR • CENTRAL DATABASE</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 w-full max-w-4xl">
                    <button onClick={() => setCustomerViewMode('full')} className="group bg-white p-10 rounded-[2.5rem] border border-slate-200 hover:border-teal-500 transition-all shadow-xl flex flex-col items-center text-center">
                      <div className="w-20 h-20 bg-teal-50 rounded-3xl flex items-center justify-center text-4xl mb-6">🌍</div>
                      <h3 className="text-lg font-black text-slate-800 mb-2">استعراض المحفظة بالكامل</h3>
                      <p className="text-[10px] text-slate-400 font-bold px-4">استعراض وتحليل كافة السجلات ({customers.length.toLocaleString()}) سجل.</p>
                    </button>

                    <button onClick={() => setCustomerViewMode('employee')} className="group bg-white p-10 rounded-[2.5rem] border border-slate-200 hover:border-blue-500 transition-all shadow-xl flex flex-col items-center text-center">
                      <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center text-4xl mb-6">👤</div>
                      <h3 className="text-lg font-black text-slate-800 mb-2">توزيع المحافظ على الموظفين</h3>
                      <p className="text-[10px] text-slate-400 font-bold px-4">تتبع الأداء بناءً على توزيع المحفظة لكل محصل مديونية.</p>
                    </button>
                  </div>
                </div>
              ) : (!currentUser || currentUser.isAdmin) && customerViewMode === 'employee' && !selectedEmployee ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] p-4">
                  <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100 w-full max-w-lg">
                    <div className="flex items-center gap-4 mb-6">
                       <button onClick={() => setCustomerViewMode('selection')} className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-800 transition-colors">←</button>
                       <h3 className="text-lg font-black text-slate-800">اختيار المحصل</h3>
                    </div>
                    <div className="relative mb-6">
                      <input type="text" placeholder="بحث عن موظف..." value={employeeSearchTerm} onChange={(e) => setEmployeeSearchTerm(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pr-10 pl-4 focus:ring-2 focus:ring-teal-500/20 outline-none text-xs font-bold" />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                    </div>
                    <div className="max-h-[350px] overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                      {filteredEmployees.map((emp, idx) => (
                        <button key={idx} onClick={() => setSelectedEmployee(emp)} className="w-full text-right p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-teal-50 hover:border-teal-200 transition-all flex items-center justify-between group">
                          <span className="text-xs font-black text-slate-700">{emp}</span>
                          <span>📂</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col min-h-full">
                  <div className="bg-slate-950 p-3 flex justify-between items-center px-4 md:px-6 shrink-0 text-white sticky top-0 z-20">
                    <div className="flex items-center gap-2 md:gap-4">
                      {(!currentUser || currentUser.isAdmin) && (
                        <button 
                          onClick={() => { setCustomerViewMode('selection'); setSelectedEmployee(null); setEmployeeSearchTerm(''); }}
                          className="bg-white/10 hover:bg-white/20 text-white px-2 py-1.5 rounded-lg text-[10px] font-black"
                        >
                          🔄 عودة
                        </button>
                      )}
                      <h3 className="text-[11px] font-black truncate">
                        {(!currentUser || currentUser.isAdmin) && customerViewMode === 'full' ? 'المحفظة الكاملة' : `الموظف: ${selectedEmployee || currentUser?.collectorName}`}
                      </h3>
                    </div>
                    <div className="text-[9px] text-teal-400 font-black uppercase tracking-widest">{filtered.length.toLocaleString()} سجل</div>
                  </div>
                  
                  <div className="flex-1 flex flex-col">
                    <EmployeeDashboard customers={filtered} employeeName={selectedEmployee || currentUser?.collectorName || 'Guest'} />
                    <div className="flex-1 min-h-[400px]">
                      <CustomerTable customers={filtered} onUpdateField={handleUpdateField} messageTemplate={messageTemplate} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {isLoginModalOpen && (
        <LoginModal 
          onLoginSuccess={handleLogin} 
          onClose={() => setIsLoginModalOpen(false)} 
          dynamicUsers={dynamicUsers}
        />
      )}

      <ImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} onImport={handleImport} />
      <MessageTemplateEditor isOpen={isMessageEditorOpen} onClose={() => setIsMessageEditorOpen(false)} template={messageTemplate} onSave={setMessageTemplate} />
    </div>
  );
};

export default App;
