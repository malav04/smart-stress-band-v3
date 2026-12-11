import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  AlertTriangle,
  Heart,
  Activity,
  Droplets,
  Moon,
  Download,
  CheckCircle2,
  Watch,
  CalendarClock,
  FileText,
  Mail,
  BookOpen,
} from 'lucide-react';

export default function UserDashboard({
  userName,
  userEmail,
  onUpdateUserEmail,
  latestReading,
  history,
  alertThreshold,
  onClearAlert,
  activeAlert,
  dailyReportTime,
  setDailyReportTime,
  dailyReportDoneToday,
  onDownloadAndEmailReport,
}) {
  const [editingEmail, setEditingEmail] = useState(userEmail || '');

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (latestReading.score / 100) * circumference;

  // Radar chart data (4 physiological stress dimensions)
  const radarData = [
    { metric: 'Heart Load', value: latestReading.hrStress ?? 40 },
    { metric: 'HRV Strain', value: latestReading.hrvStress ?? 45 },
    { metric: 'Skin Arousal', value: latestReading.edaStress ?? 35 },
    { metric: 'Sleep Deficit', value: latestReading.sleepStress ?? 30 },
  ];

  const handleSaveEmail = (e) => {
    e.preventDefault();
    if (editingEmail.trim() && editingEmail.includes('@')) {
      onUpdateUserEmail(editingEmail.trim());
    }
  };

  return (
    <div className="space-y-6">
      {/* High Stress / Depression Alert Banner */}
      {activeAlert && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-red-500/50 bg-red-500/15 p-5 shadow-lg shadow-red-500/10">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-red-400" />
            <div>
              <h3 className="text-base font-bold text-red-300">
                High Stress / Depression Risk Alert! (PDF Downloaded & Sent to {userEmail})
              </h3>
              <p className="text-sm text-red-200/90">
                Stress score reached <strong>{latestReading.score}/100</strong> (Threshold: {alertThreshold}).{' '}
                {latestReading.recommendation}
              </p>
            </div>
          </div>
          <button
            onClick={onClearAlert}
            className="rounded-xl bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
          >
            Acknowledge Alert
          </button>
        </div>
      )}

      {/* Top Row: Smartwatch Face + Vitals + Report Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Smartwatch Companion Dial Card */}
        <div className="flex flex-col items-center justify-between rounded-[2rem] border-2 border-slate-700/80 bg-gradient-to-b from-[#131B2E] to-[#0B0F19] p-6 shadow-2xl">
          <div className="flex w-full items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium text-cyan-400">
              <Watch className="h-4 w-4" /> LIVE BAND DIAL
            </span>
            <span>{latestReading.time}</span>
          </div>

          <div className="relative my-5 flex items-center justify-center">
            <svg className="h-44 w-44 -rotate-90 transform">
              <circle
                cx="88"
                cy="88"
                r={radius}
                stroke="#1E293B"
                strokeWidth="12"
                fill="transparent"
              />
              <circle
                cx="88"
                cy="88"
                r={radius}
                stroke={latestReading.color}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <span className="text-4xl font-extrabold text-white">{latestReading.score}</span>
              <span className="text-[11px] uppercase tracking-wider text-slate-400">Stress Index</span>
            </div>
          </div>

          <div className="w-full space-y-2 text-center">
            <span
              className="inline-block rounded-full px-3.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: `${latestReading.color}20`,
                color: latestReading.color,
                border: `1px solid ${latestReading.color}50`,
              }}
            >
              {latestReading.level}
            </span>
            <p className="text-xs text-slate-400">
              Depression Risk: <strong className="text-slate-200">{latestReading.depressionRisk}</strong>
            </p>
            <p className="text-[11px] text-slate-500">Input Source: {latestReading.source}</p>
          </div>
        </div>

        {/* Right 2 Columns */}
        <div className="lg:col-span-2 flex flex-col justify-between gap-4">
          {/* 4 Vital Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-4">
              <Heart className="mb-2 h-5 w-5 text-rose-500" />
              <p className="text-xs text-slate-400">Heart Rate</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {latestReading.heartRate} <span className="text-xs font-normal text-slate-400">BPM</span>
              </p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-4">
              <Activity className="mb-2 h-5 w-5 text-cyan-400" />
              <p className="text-xs text-slate-400">HRV</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {latestReading.hrv} <span className="text-xs font-normal text-slate-400">ms</span>
              </p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-4">
              <Droplets className="mb-2 h-5 w-5 text-amber-400" />
              <p className="text-xs text-slate-400">Skin Conductance</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {latestReading.skinConductance} <span className="text-xs font-normal text-slate-400">µS</span>
              </p>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-4">
              <Moon className="mb-2 h-5 w-5 text-indigo-400" />
              <p className="text-xs text-slate-400">Sleep Logged</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {latestReading.sleepHours} <span className="text-xs font-normal text-slate-400">hrs</span>
              </p>
            </div>
          </div>

          {/* Personal Gmail Recipient Confirmation Bar */}
          <form
            onSubmit={handleSaveEmail}
            className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-800 bg-[#131B2E] p-4"
          >
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <Mail className="h-4 w-4 text-cyan-400 shrink-0" />
              <span>
                Private Report Gmail (Sent ONLY to you):
              </span>
            </div>
            <div className="flex flex-1 min-w-[230px] max-w-md items-center gap-2">
              <input
                type="email"
                value={editingEmail}
                onChange={(e) => setEditingEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-700"
              >
                Save Gmail
              </button>
            </div>
          </form>

          {/* Download & Email Detailed PDF Report Box */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-[#131B2E] p-5">
            <div className="max-w-md">
              <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Wellness Summary for {userName}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{latestReading.recommendation}</p>
            </div>

            <button
              onClick={() => onDownloadAndEmailReport('Detailed PDF Report')}
              className="flex items-center gap-2 rounded-2xl bg-cyan-500 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:bg-cyan-400"
            >
              <Download className="h-4 w-4" />
              Download & Email Detailed PDF
            </button>
          </div>

          {/* Daily 1 Automatic Final Report Box */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800 bg-[#131B2E] p-4">
            <div className="flex items-start gap-3">
              <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white">
                  Daily 1 Automatic Final Report (Sent to {userEmail || 'your Gmail'})
                </h4>
                <p className="text-[11px] text-slate-400">
                  Auto-sends 1 final PDF daily at <strong className="text-slate-200">{dailyReportTime}</strong>.{' '}
                  {dailyReportDoneToday ? (
                    <span className="text-emerald-400 font-semibold">(Today&apos;s Final Sent)</span>
                  ) : (
                    <span className="text-amber-300">(Scheduled today)</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="time"
                value={dailyReportTime}
                onChange={(e) => setDailyReportTime(e.target.value)}
                className="rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onDownloadAndEmailReport('Daily Automatic Final Report', true)}
                className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
              >
                <FileText className="h-3.5 w-3.5" />
                Send Final Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Report Explanation Card (Matches PDF Explanation) */}
      <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-cyan-400" />
          <div>
            <h3 className="text-base font-bold text-white">
              Detailed Physiological Report Explanation
            </h3>
            <p className="text-xs text-slate-400">
              Complete breakdown included inside your personal PDF report
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-rose-400">
              1. Heart Rate Response
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">{latestReading.hrNote}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-cyan-400">
              2. HRV & Nervous Recovery
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">{latestReading.hrvNote}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-amber-400">
              3. Skin Conductance (EDA Arousal)
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">{latestReading.edaNote}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
            <h4 className="mb-1 text-xs font-bold uppercase tracking-wider text-indigo-400">
              4. Sleep Recovery & Depression Risk
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">{latestReading.sleepNote}</p>
          </div>
        </div>
      </div>

      {/* 4 Charts Grid on User Dashboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 1: Stress Score Trend */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-base font-bold text-white">1. Real-Time Stress Score Trend</h3>
          <p className="mb-4 text-xs text-slate-400">Tracks overall stress intensity (0–100)</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history}>
                <defs>
                  <linearGradient id="stressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Stress Score"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#stressGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Heart Rate vs HRV */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-base font-bold text-white">2. Heart Rate & HRV Comparison</h3>
          <p className="mb-4 text-xs text-slate-400">Higher HR with lower HRV signals acute stress</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="heartRate"
                  name="Heart Rate (BPM)"
                  stroke="#F43F5E"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="hrv"
                  name="HRV (ms)"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: 4-Axis Stress Factor Radar Chart */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-base font-bold text-white">3. Multi-Factor Stress Balance Radar</h3>
          <p className="mb-4 text-xs text-slate-400">Pinpoints which vital is driving your stress score</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="#1E293B" />
                <PolarAngleAxis dataKey="metric" stroke="#CBD5E1" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} stroke="#475569" fontSize={10} />
                <Radar
                  name="Stress Contribution (%)"
                  dataKey="value"
                  stroke="#22D3EE"
                  fill="#06B6D4"
                  fillOpacity={0.35}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Skin Conductance (EDA) Bar Chart */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-base font-bold text-white">4. Skin Conductance (EDA) Arousal Graph</h3>
          <p className="mb-4 text-xs text-slate-400">Electrodermal sweat response (µS) across readings</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 20]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="skinConductance"
                  name="Skin Conductance (µS)"
                  fill="#F59E0B"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
