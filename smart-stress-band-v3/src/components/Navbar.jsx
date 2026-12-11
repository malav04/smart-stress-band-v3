import React, { useState, useRef, useEffect } from 'react';
import {
  Watch,
  Sliders,
  ShieldCheck,
  Bluetooth,
  Bell,
  LogOut,
  Lock,
  AlertTriangle,
  Trash2,
  UserCheck,
} from 'lucide-react';

export default function Navbar({
  currentUser,
  currentUserEmail,
  isAdmin,
  activeTab,
  setActiveTab,
  btConnected,
  btDeviceName,
  alerts,
  onClearAllAlerts,
  onLogout,
  onRequestAdminUnlock,
}) {
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowAlertsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTabClick = (tabId) => {
    if (tabId === 'admin' && !isAdmin) {
      onRequestAdminUnlock();
      return;
    }
    setActiveTab(tabId);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F19]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
            <Watch className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">PulseMind Band</h1>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <UserCheck className="h-3 w-3 text-cyan-400" />
              {isAdmin
                ? 'Owner Admin: Malav'
                : `${currentUser} (${currentUserEmail || 'No Gmail set'})`}
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-2xl border border-slate-800 bg-[#131B2E] p-1">
          <button
            onClick={() => handleTabClick('user')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'user'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Watch className="h-4 w-4" />
            <span>User Watch UI</span>
          </button>

          <button
            onClick={() => handleTabClick('input')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'input'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>Input & Bluetooth</span>
          </button>

          <button
            onClick={() => handleTabClick('admin')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
              activeTab === 'admin'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {isAdmin ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
            <span>Admin Panel</span>
          </button>
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className={`hidden md:flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
              btConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-slate-700 bg-slate-800/70 text-slate-400'
            }`}
          >
            <Bluetooth className="h-3.5 w-3.5" />
            <span>{btConnected ? btDeviceName || 'Band Connected' : 'No Watch'}</span>
          </div>

          {/* Clickable Alert Icon */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowAlertsDropdown((prev) => !prev)}
              title="Click to inspect alerts"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-[#131B2E] text-slate-200 transition hover:border-cyan-500 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {alerts.length}
                </span>
              )}
            </button>

            {showAlertsDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-700 bg-[#131B2E] p-4 shadow-2xl z-50">
                <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <AlertTriangle className="h-4 w-4 text-red-400" />
                    Stress Alerts ({alerts.length})
                  </span>
                  {alerts.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearAllAlerts}
                      className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Clear
                    </button>
                  )}
                </div>

                {alerts.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No stress alerts right now. All vitals are within safe limits.
                  </p>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {alerts.map((al) => (
                      <div
                        key={al.id}
                        className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-red-300">
                          <span>{al.user} — Score {al.score}/100</span>
                          <span className="text-[10px] font-normal text-slate-400">{al.time}</span>
                        </div>
                        <p className="mt-1 text-slate-200">{al.message}</p>
                        {al.emailStatus && (
                          <p className="mt-1 text-[10px] text-cyan-300">{al.emailStatus}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#131B2E] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-red-500/50 hover:bg-red-500/15 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
