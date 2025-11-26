import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { AuditReport, Severity } from '../types';
import { AlertCircle, CheckCircle, Award } from 'lucide-react';

interface DashboardProps {
  report: AuditReport | null;
}

const COLORS = {
  [Severity.CRITICAL]: '#ef4444', // Red-500
  [Severity.SERIOUS]: '#f97316', // Orange-500
  [Severity.MODERATE]: '#eab308', // Yellow-500
  [Severity.MINOR]: '#3b82f6', // Blue-500
  PASS: '#22c55e' // Green-500
};

const SEVERITY_LABELS: Record<string, string> = {
  [Severity.CRITICAL]: '严重 (Critical)',
  [Severity.SERIOUS]: '重要 (Serious)',
  [Severity.MODERATE]: '中等 (Moderate)',
  [Severity.MINOR]: '轻微 (Minor)',
  'Pass': '通过 (Pass)'
};

const Dashboard: React.FC<DashboardProps> = ({ report }) => {
  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-400">
        <Award size={64} className="mb-4 opacity-50" />
        <p className="text-xl">暂无审计数据</p>
        <p className="text-sm">请运行审计以查看分析结果。</p>
      </div>
    );
  }

  // Process data for charts
  const severityCounts = report.violations.reduce((acc, v) => {
    acc[v.impact] = (acc[v.impact] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData: { name: string; value: number; key: Severity | 'Pass' }[] = [
    { name: SEVERITY_LABELS[Severity.CRITICAL], value: severityCounts[Severity.CRITICAL] || 0, key: Severity.CRITICAL },
    { name: SEVERITY_LABELS[Severity.SERIOUS], value: severityCounts[Severity.SERIOUS] || 0, key: Severity.SERIOUS },
    { name: SEVERITY_LABELS[Severity.MODERATE], value: severityCounts[Severity.MODERATE] || 0, key: Severity.MODERATE },
    { name: SEVERITY_LABELS[Severity.MINOR], value: severityCounts[Severity.MINOR] || 0, key: Severity.MINOR },
  ].filter(d => d.value > 0);

  if (pieData.length === 0) {
    pieData.push({ name: '通过 (Pass)', value: 1, key: 'Pass' });
  }

  // Mock trend data for the bar chart
  const wcagData = [
    { name: '感知 (Perceivable)', issues: pieData.filter(p => p.key === Severity.CRITICAL).length + 2 },
    { name: '操作 (Operable)', issues: pieData.filter(p => p.key === Severity.SERIOUS).length + 1 },
    { name: '理解 (Understandable)', issues: pieData.filter(p => p.key === Severity.MODERATE).length + 1 },
    { name: '鲁棒 (Robust)', issues: 1 },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Score Card */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">无障碍评分</h2>
          <p className="text-gray-500 text-sm mt-1">基于 WCAG 2.1 AA 标准</p>
        </div>
        <div className={`relative w-24 h-24 flex items-center justify-center rounded-full border-4 ${report.score >= 90 ? 'border-green-500 text-green-600' : report.score >= 70 ? 'border-yellow-500 text-yellow-600' : 'border-red-500 text-red-600'}`}>
          <span className="text-3xl font-bold">{report.score}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Severity Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertCircle size={20} /> 违规严重程度分布
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.key === 'Pass' ? COLORS.PASS : COLORS[entry.key as Severity]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* WCAG Principles */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle size={20} /> WCAG 原则
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={wcagData}>
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} interval={0} />
              <YAxis fontSize={12} tickLine={false} axisLine={false}/>
              <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="issues" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Text */}
      <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
        <h4 className="font-semibold text-blue-900 mb-2">执行摘要</h4>
        <p className="text-blue-800 leading-relaxed">{report.summary}</p>
      </div>
    </div>
  );
};

export default Dashboard;