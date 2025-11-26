import React, { useState, useRef } from 'react';
import { runAiAudit, runImageAudit } from '../services/geminiService';
import { AuditReport, Severity } from '../types';
import CodeEditor from './CodeEditor';
import { Play, Loader2, AlertTriangle, Hammer, Image as ImageIcon, Code as CodeIcon, UploadCloud, X } from 'lucide-react';

interface AuditViewProps {
  onAuditComplete: (report: AuditReport) => void;
  currentReport: AuditReport | null;
}

const AuditView: React.FC<AuditViewProps> = ({ onAuditComplete, currentReport }) => {
  const [mode, setMode] = useState<'CODE' | 'IMAGE'>('CODE');
  const [code, setCode] = useState<string>(`<button class="btn">Click me</button>
<img src="banner.jpg" />
<div onclick="submit()">Submit</div>`);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRunAudit = async () => {
    setError(null);
    setIsLoading(true);
    
    try {
      let report: AuditReport;
      if (mode === 'CODE') {
        if (!code.trim()) throw new Error("请输入一些代码。");
        report = await runAiAudit(code);
      } else {
        if (!imagePreview) throw new Error("请上传截图。");
        report = await runImageAudit(imagePreview);
      }
      onAuditComplete(report);
    } catch (err: any) {
      setError(err.message || "分析失败，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.CRITICAL: return "bg-red-50 text-red-700 border-red-200";
      case Severity.SERIOUS: return "bg-orange-50 text-orange-700 border-orange-200";
      case Severity.MODERATE: return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case Severity.MINOR: return "bg-blue-50 text-blue-700 border-blue-200";
      default: return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getSeverityLabel = (severity: Severity) => {
    switch (severity) {
      case Severity.CRITICAL: return "严重";
      case Severity.SERIOUS: return "重要";
      case Severity.MODERATE: return "中等";
      case Severity.MINOR: return "轻微";
      default: return severity;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
      {/* Input Section */}
      <div className="flex flex-col h-full space-y-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex-grow flex flex-col h-[600px]">
          <div className="flex items-center justify-between mb-6">
             <h2 className="text-lg font-semibold text-gray-800">检查来源</h2>
             <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                  onClick={() => setMode('CODE')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${mode === 'CODE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <CodeIcon size={16} /> 代码
                </button>
                <button 
                  onClick={() => setMode('IMAGE')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${mode === 'IMAGE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <ImageIcon size={16} /> 截图
                </button>
             </div>
          </div>
          
          <div className="flex-grow overflow-hidden flex flex-col">
            {mode === 'CODE' ? (
              <>
                <p className="text-gray-500 text-sm mb-4">在下方粘贴 HTML 或 React/JSX 组件以进行静态无障碍分析。</p>
                <CodeEditor 
                  code={code} 
                  onChange={setCode} 
                  label="源代码" 
                  placeholder="在此粘贴 HTML 或 JSX..."
                  height="h-full"
                />
              </>
            ) : (
              <div className="h-full flex flex-col">
                <p className="text-gray-500 text-sm mb-4">上传已安装应用（移动端或桌面端）的截图，检查视觉无障碍问题，如对比度和触控目标。</p>
                
                {!imagePreview ? (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-grow border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
                  >
                    <UploadCloud size={48} className="text-gray-400 mb-4" />
                    <p className="text-gray-600 font-medium">点击上传截图</p>
                    <p className="text-xs text-gray-400 mt-2">支持 PNG, JPG</p>
                  </div>
                ) : (
                  <div className="relative flex-grow bg-slate-900 rounded-lg flex items-center justify-center overflow-hidden border border-slate-700">
                     <img src={imagePreview} alt="Preview" className="max-w-full max-h-full object-contain" />
                     <button 
                       onClick={clearImage}
                       className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-full transition-colors"
                     >
                       <X size={16} />
                     </button>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload} 
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            {error && <span className="text-red-500 text-sm font-medium">{error}</span>}
            <button
              onClick={handleRunAudit}
              disabled={isLoading || (mode === 'CODE' && !code.trim()) || (mode === 'IMAGE' && !imagePreview)}
              className="ml-auto flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200"
            >
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} />}
              {isLoading ? '分析中...' : '运行审计'}
            </button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="flex flex-col h-full">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[600px] overflow-hidden flex flex-col">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">审计发现</h2>
          
          {!currentReport ? (
            <div className="flex flex-col items-center justify-center flex-grow text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
              <AlertTriangle size={48} className="mb-2 opacity-20" />
              <p>运行分析以查看违规项</p>
            </div>
          ) : (
            <div className="flex-grow overflow-y-auto pr-2 space-y-4">
               {/* Report Header Info */}
               <div className="flex items-center justify-between bg-slate-50 p-4 rounded-lg mb-4 border border-slate-200">
                  <div>
                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">得分</span>
                    <div className={`text-2xl font-bold ${currentReport.score >= 90 ? 'text-green-600' : currentReport.score >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {currentReport.score}/100
                    </div>
                  </div>
                  <div className="text-right max-w-[70%]">
                    <p className="text-sm text-slate-700 leading-tight">{currentReport.summary}</p>
                  </div>
               </div>

              {currentReport.violations.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-48 text-green-600">
                   <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                     <Play size={32} className="text-green-600" />
                   </div>
                   <h3 className="text-xl font-bold">未发现违规项！</h3>
                   <p className="text-gray-500">无障碍工作做得很好。</p>
                 </div>
              ) : (
                currentReport.violations.map((violation) => (
                  <div key={violation.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow group">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full border ${getSeverityColor(violation.impact)}`}>
                          {getSeverityLabel(violation.impact)}
                        </span>
                        <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                          WCAG {violation.wcagCriterion}
                        </span>
                      </div>
                    </div>
                    
                    <h3 className="font-semibold text-gray-800 mb-1">{violation.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{violation.description}</p>
                    
                    {violation.affectedCode && (
                       <div className="bg-slate-50 border border-slate-100 p-2 rounded text-xs font-mono text-slate-700 mb-3 overflow-x-auto">
                         <span className="font-bold text-slate-400 select-none mr-2">{mode === 'CODE' ? '来源:' : '目标:'}</span>
                         {violation.affectedCode}
                       </div>
                    )}

                    <div className="flex items-start gap-2 bg-indigo-50 p-3 rounded text-sm text-indigo-800 border border-indigo-100">
                      <Hammer size={16} className="mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-semibold">修复建议: </span>
                        {violation.remediation}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuditView;