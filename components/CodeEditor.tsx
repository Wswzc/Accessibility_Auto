import React from 'react';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  height?: string;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, placeholder, label, height = "h-64" }) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className={`relative w-full ${height} bg-slate-900 rounded-lg overflow-hidden border border-slate-700 shadow-inner group`}>
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-full p-4 bg-transparent text-slate-100 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder={placeholder}
          spellCheck={false}
        />
        <div className="absolute top-2 right-2 px-2 py-1 bg-slate-800 rounded text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          HTML / JSX
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;