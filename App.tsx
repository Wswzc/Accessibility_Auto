import React, { useState } from 'react';
import { AppView, AuditReport } from './types';
import Dashboard from './components/Dashboard';
import AuditView from './components/AuditView';
import ScriptGenerator from './components/ScriptGenerator';
import { LayoutDashboard, ScanSearch, FileCode, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [lastReport, setLastReport] = useState<AuditReport | null>(null);

  const handleAuditComplete = (report: AuditReport) => {
    setLastReport(report);
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard report={lastReport} />;
      case AppView.AUDIT:
        return <AuditView onAuditComplete={handleAuditComplete} currentReport={lastReport} />;
      case AppView.GENERATOR:
        return <ScriptGenerator />;
      default:
        return <Dashboard report={lastReport} />;
    }
  };

  const NavItem = ({ view, icon: Icon, label }: { view: AppView; icon: any; label: string }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors mb-1 ${
        currentView === view
          ? 'bg-indigo-50 text-indigo-700 font-medium'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full hidden md:block z-10">
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-xl font-bold text-gray-900">A11yGuard</h1>
        </div>
        
        <nav className="p-4 mt-4">
          <NavItem view={AppView.DASHBOARD} icon={LayoutDashboard} label="数据仪表盘" />
          <NavItem view={AppView.AUDIT} icon={ScanSearch} label="AI 智能检查" />
          <NavItem view={AppView.GENERATOR} icon={FileCode} label="脚本生成器" />
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-gray-100">
           <p className="text-xs text-gray-400">由 Gemini 2.5 Flash 驱动</p>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed w-full bg-white border-b border-gray-200 z-20 p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded text-white">
                <ShieldCheck size={20} />
            </div>
            <span className="font-bold">A11yGuard</span>
        </div>
        <div className="flex gap-2">
            <button onClick={() => setCurrentView(AppView.DASHBOARD)} className="p-2 text-gray-600"><LayoutDashboard size={20}/></button>
            <button onClick={() => setCurrentView(AppView.AUDIT)} className="p-2 text-gray-600"><ScanSearch size={20}/></button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 pt-20 md:pt-8 h-screen overflow-y-auto">
        <div className="max-w-7xl mx-auto h-full flex flex-col">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        {currentView === AppView.DASHBOARD && '总览'}
                        {currentView === AppView.AUDIT && '无障碍检查器'}
                        {currentView === AppView.GENERATOR && '自动化脚本生成'}
                    </h2>
                    <p className="text-gray-500 mt-1">
                        {currentView === AppView.DASHBOARD && '查看最新的审计合规指标。'}
                        {currentView === AppView.AUDIT && '基于 WCAG 2.1 AA 标准的静态分析。'}
                        {currentView === AppView.GENERATOR && '为您的 CI/CD 流水线生成自动化测试脚本。'}
                    </p>
                </div>
                {lastReport && currentView === AppView.DASHBOARD && (
                    <span className="text-sm text-gray-400">上次运行：{new Date(lastReport.timestamp).toLocaleTimeString()}</span>
                )}
            </header>
            
            <div className="flex-grow">
                {renderContent()}
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;