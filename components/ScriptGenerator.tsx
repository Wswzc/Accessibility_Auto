import React, { useState, useEffect } from 'react';
import { generateAutomationScript } from '../services/geminiService';
import { TestScript } from '../types';
import { Code, Loader2, Copy, Check, Monitor, Globe, Download } from 'lucide-react';

const ScriptGenerator: React.FC = () => {
  const [description, setDescription] = useState('');
  const [framework, setFramework] = useState<'Playwright' | 'Cypress'>('Playwright');
  const [platform, setPlatform] = useState<'Web' | 'Desktop'>('Web');
  const [script, setScript] = useState<TestScript | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Pre-fill prompt when switching to Desktop for better UX
  useEffect(() => {
    if (platform === 'Desktop' && !description) {
      setDescription("应用程序路径: 'C:\\Program Files\\Lenovo\\Smart Meeting\\Lenovo Smart Meeting.exe'。\n\n测试流程：\n1. 启动应用并等待加载。\n2. 扫描首页 (Home) 的无障碍问题。\n3. 点击 '历史记录' 按钮并扫描该页面。\n4. 重点检查键盘焦点可见性和文字对比度。");
    } else if (platform === 'Web' && description.includes('Lenovo Smart Meeting')) {
      setDescription('');
    }
  }, [platform]);

  const handleGenerate = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setScript(null);
    try {
      const result = await generateAutomationScript(description, framework, platform);
      setScript(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (script) {
      navigator.clipboard.writeText(script.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const downloadScript = () => {
    if (!script) return;
    const blob = new Blob([script.code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = platform === 'Desktop' ? 'a11y-audit-desktop.js' : 'a11y-test.spec.ts';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full animate-in fade-in duration-500">
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-full">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Code size={20} className="text-indigo-600"/> 自动生成测试脚本
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            描述用户流程或页面组件，AI 将生成可直接使用的自动化测试脚本。支持 Web 网页与 Electron 桌面应用。
          </p>

          <div className="space-y-6 flex-grow">
            {/* Platform Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">目标平台</label>
              <div className="flex gap-4">
                <button
                  onClick={() => { setPlatform('Web'); setFramework('Playwright'); }}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all flex items-center justify-center gap-2 ${platform === 'Web' ? 'border-indigo-600 text-indigo-700 bg-indigo-50' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  <Globe size={18} /> Web 网页
                </button>
                <button
                  onClick={() => { setPlatform('Desktop'); setFramework('Playwright'); }}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all flex items-center justify-center gap-2 ${platform === 'Desktop' ? 'border-indigo-600 text-indigo-700 bg-indigo-50' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  <Monitor size={18} /> 桌面应用 (.exe)
                </button>
              </div>
            </div>

            {/* Framework Selection (Conditional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">测试框架</label>
              <div className="flex gap-4">
                <button
                  onClick={() => setFramework('Playwright')}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all ${framework === 'Playwright' ? 'border-indigo-600 text-indigo-700 bg-indigo-50' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  Playwright {platform === 'Desktop' ? '(_electron)' : '(@axe-core)'}
                </button>
                <button
                  onClick={() => setFramework('Cypress')}
                  disabled={platform === 'Desktop'}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium transition-all ${framework === 'Cypress' ? 'border-green-600 text-green-700 bg-green-50' : 'border-gray-200 text-gray-600 hover:border-gray-300'} ${platform === 'Desktop' ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}
                >
                  Cypress {platform === 'Desktop' ? '(不支持桌面端)' : '(cypress-axe)'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">场景描述与配置</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full h-40 p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none text-sm font-mono"
                placeholder={platform === 'Desktop' 
                  ? "请输入应用路径和测试流程..."
                  : "例如：导航到登录页面，填写用户名和密码字段，然后检查结果仪表板上的无障碍违规。"}
              ></textarea>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !description.trim()}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : null}
              {loading ? '正在生成完整代码...' : '生成本地运行脚本'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg flex flex-col h-full border border-slate-700 max-h-[800px]">
        <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex items-center justify-between">
          <span className="text-slate-200 font-mono text-sm">
            {platform === 'Desktop' ? 'audit.js' : (framework === 'Playwright' ? 'accessibility.spec.ts' : 'accessibility.cy.js')}
          </span>
          <div className="flex gap-2">
            {script && (
              <button 
                onClick={downloadScript}
                className="text-white hover:bg-indigo-600 bg-indigo-500 transition-colors flex items-center gap-1.5 text-xs px-3 py-1.5 rounded font-medium shadow-sm"
              >
                <Download size={14} />
                下载脚本
              </button>
            )}
            {script && (
              <button 
                onClick={copyToClipboard}
                className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs bg-slate-700 px-2 py-1 rounded"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? '已复制' : '复制'}
              </button>
            )}
          </div>
        </div>
        <div className="flex-grow p-4 overflow-auto font-mono text-sm text-blue-100/90 leading-relaxed custom-scrollbar">
           {script ? (
             <pre className="whitespace-pre-wrap">{script.code}</pre>
           ) : (
             <div className="h-full flex flex-col items-center justify-center text-slate-500">
               <Code size={48} className="mb-4 opacity-20" />
               <p>点击“生成本地运行脚本”</p>
               {platform === 'Desktop' && (
                 <div className="mt-4 text-xs text-slate-400 text-center max-w-xs">
                    <p className="mb-2">生成后，请下载并运行：</p>
                    <code className="bg-slate-800 px-2 py-1 rounded block mb-1">npm install playwright axe-core axe-html-reporter</code>
                    <code className="bg-slate-800 px-2 py-1 rounded block">node audit.js</code>
                 </div>
               )}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ScriptGenerator;