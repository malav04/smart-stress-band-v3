import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Users,
  AlertOctagon,
  SlidersHorizontal,
  Activity,
  Download,
  Mail,
  Send,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';

const RISK_COLORS = {
  Low: '#10B981',
  'Low-Moderate': '#EAB308',
  Moderate: '#F97316',
  High: '#EF4444',
};

export default function AdminPanel({
  allUsersData,
  allAlerts,
  alertThreshold,
  setAlertThreshold,
  onAdminSendUserReport,
  onSendAllDailyReports,
}) {
  const [adminGmail, setAdminGmail] = useState('malavlaxmikant09@gmail.com');
  const [appPassword, setAppPassword] = useState('');
  const [hasSavedPass, setHasSavedPass] = useState(false);
  const [emailLogs, setEmailLogs] = useState([]);
  const [configMsg, setConfigMsg] = useState('');
  const [sendingAll, setSendingAll] = useState(false);

  const loadGmailStatus = async () => {
    try {
      const res = await fetch('/api/gmail-config');
      if (res.ok) {
        const data = await res.json();
        setAdminGmail(data.adminEmail || 'malavlaxmikant09@gmail.com');
        setHasSavedPass(Boolean(data.hasPassword));
        setEmailLogs(data.logs || []);
      }
    } catch {
      // ignore if backend not reachable
    }
  };

  useEffect(() => {
    loadGmailStatus();
  }, []);

  const handleSaveGmailConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/gmail-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail: adminGmail, appPassword }),
      });
      const data = await res.json();
      if (data.ok) {
        setHasSavedPass(data.hasPassword);
        setAppPassword('');
        setConfigMsg(data.message);
      }
    } catch (err) {
      setConfigMsg(`Failed to save config: ${err.message}`);
    }
  };

  const handleBulkSend = async () => {
    setSendingAll(true);
    await onSendAllDailyReports();
    await loadGmailStatus();
    setSendingAll(false);
  };

  const userEntries = Object.entries(allUsersData);
  const allReadingsFlat = userEntries.flatMap(([, uData]) => uData.history || []);
  const avgStress =
    allReadingsFlat.length > 0
      ? Math.round(allReadingsFlat.reduce((sum, item) => sum + item.score, 0) / allReadingsFlat.length)
      : 0;

  // Chart 1: Stress Category Distribution
  const statusDistribution = [
    { name: 'Normal', count: allReadingsFlat.filter((h) => h.score < 40).length },
    { name: 'Moderate', count: allReadingsFlat.filter((h) => h.score >= 40 && h.score < 60).length },
    { name: 'High', count: allReadingsFlat.filter((h) => h.score >= 60 && h.score < 80).length },
    { name: 'Severe', count: allReadingsFlat.filter((h) => h.score >= 80).length },
  ];

  // Chart 2: User-wise Latest vs Average Stress Score
  const userComparisonData = userEntries.map(([uName, uData]) => {
    const hist = uData.history || [];
    const latest = hist[hist.length - 1]?.score ?? 0;
    const avg = hist.length
      ? Math.round(hist.reduce((s, x) => s + x.score, 0) / hist.length)
      : 0;
    return { name: uName, latestScore: latest, avgScore: avg };
  });

  // Chart 3: Depression Risk Breakdown PieChart
  const riskCounts = { Low: 0, 'Low-Moderate': 0, Moderate: 0, High: 0 };
  userEntries.forEach(([, uData]) => {
    const latestRisk = uData.history?.[uData.history.length - 1]?.depressionRisk || 'Low';
    riskCounts[latestRisk] = (riskCounts[latestRisk] || 0) + 1;
  });
  const pieData = Object.entries(riskCounts)
    .filter(([, val]) => val > 0)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Registered Users</span>
            <Users className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{userEntries.length}</p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Global Avg Stress</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{avgStress}/100</p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Alerts Triggered</span>
            <AlertOctagon className="h-4 w-4 text-red-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-red-400">{allAlerts.length}</p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Alert Threshold</span>
            <SlidersHorizontal className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-2xl font-bold text-amber-400">{alertThreshold}</span>
            <input
              type="range"
              min="50"
              max="95"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Admin Gmail Automatic Report Sender Configuration */}
      <div className="rounded-3xl border border-amber-500/30 bg-[#131B2E] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Admin Gmail Auto-Report Dispatcher (Strict Per-User Isolation)
              </h3>
              <p className="text-xs text-slate-400">
                Sends each user&apos;s personal PDF report ONLY to that specific user&apos;s registered Gmail.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={sendingAll}
            onClick={handleBulkSend}
            className="flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow hover:bg-amber-400 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {sendingAll ? 'Dispatching...' : 'Send Individual Daily PDF to All Users Now'}
          </button>
        </div>

        <form onSubmit={handleSaveGmailConfig} className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-300">
              Admin Sender Gmail ID
            </label>
            <input
              type="email"
              value={adminGmail}
              onChange={(e) => setAdminGmail(e.target.value)}
              placeholder="malavlaxmikant09@gmail.com"
              className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-slate-300">
              <KeyRound className="h-3 w-3 text-amber-400" />
              Gmail 16-Digit App Password {hasSavedPass && '(Saved)'}
            </label>
            <input
              type="password"
              value={appPassword}
              onChange={(e) => setAppPassword(e.target.value)}
              placeholder={hasSavedPass ? '•••••••••••••••• (Saved)' : 'Paste Google App Password'}
              className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save Admin Gmail Credentials
            </button>
          </div>
        </form>

        {configMsg && <p className="mt-2.5 text-xs text-emerald-400">{configMsg}</p>}
      </div>

      {/* 3 Charts Grid on Admin Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart 1: Stress Category Distribution */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-sm font-bold text-white">1. Stress Severity Distribution</h3>
          <p className="mb-4 text-xs text-slate-400">All logged readings by category</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Readings" fill="#38BDF8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: User-wise Stress Comparison */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-sm font-bold text-white">2. User-Wise Stress Comparison</h3>
          <p className="mb-4 text-xs text-slate-400">Latest vs Average score per user</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="latestScore" name="Latest Score" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="avgScore" name="Average Score" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Depression Risk Pie Chart */}
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-1 text-sm font-bold text-white">3. Depression Risk Breakdown</h3>
          <p className="mb-4 text-xs text-slate-400">Active users grouped by risk level</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name] || '#38BDF8'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Users Monitoring Table */}
      <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
        <h3 className="mb-4 text-base font-bold text-white">
          All Registered Users & Private Gmail Targets
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="pb-3">User Name</th>
                <th className="pb-3">User&apos;s Private Gmail</th>
                <th className="pb-3">Latest Score</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Depression Risk</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {userEntries.map(([uName, uData], idx) => {
                const latest = uData.history[uData.history.length - 1];
                return (
                  <tr key={uName + idx} className="hover:bg-slate-800/30">
                    <td className="py-3.5 font-semibold text-white">{uName}</td>
                    <td className="py-3.5 text-xs font-mono text-cyan-300">
                      {uData.email || 'Not Provided'}
                    </td>
                    <td className="py-3.5 font-bold text-cyan-400">{latest.score}/100</td>
                    <td className="py-3.5 text-slate-300">{latest.level}</td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          latest.depressionRisk === 'High'
                            ? 'bg-red-500/20 text-red-400'
                            : latest.depressionRisk === 'Moderate'
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {latest.depressionRisk}
                      </span>
                    </td>
                    <td className="py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await onAdminSendUserReport(uName, true);
                          await loadGmailStatus();
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
                      >
                        <Download className="h-3.5 w-3.5" /> PDF + Email
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Email Delivery Audit Log */}
      {emailLogs.length > 0 && (
        <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6">
          <h3 className="mb-3 text-base font-bold text-white">
            Gmail Delivery Log (Strict User-Only Routing)
          </h3>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1 text-xs">
            {emailLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B0F19] px-4 py-2.5"
              >
                <div>
                  <span className="font-semibold text-white">{log.userName}</span> →{' '}
                  <span className="font-mono text-cyan-300">{log.toEmail}</span> ({log.reportType})
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={
                      log.status.startsWith('Sent') ? 'text-emerald-400' : 'text-amber-400'
                    }
                  >
                    {log.status}
                  </span>
                  <span className="text-slate-500">{log.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
