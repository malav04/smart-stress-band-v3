import React, { useState } from 'react';
import {
  Watch,
  User,
  ShieldCheck,
  Lock,
  ArrowRight,
  Users,
  Bluetooth,
  Mail,
} from 'lucide-react';

export default function LoginScreen({
  existingUsers,
  onUserLogin,
  onAdminLogin,
  onBluetoothDirectLogin,
}) {
  const [mode, setMode] = useState('user'); // 'user' | 'admin'
  const [userNameInput, setUserNameInput] = useState('');
  const [userEmailInput, setUserEmailInput] = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [error, setError] = useState('');
  const [btConnecting, setBtConnecting] = useState(false);

  const handleUserSubmit = (e) => {
    e.preventDefault();
    const trimmedName = userNameInput.trim();
    const trimmedEmail = userEmailInput.trim();

    if (!trimmedName) {
      setError('Please enter your Username.');
      return;
    }
    if (trimmedName.toLowerCase() === 'malav') {
      setError('Username "Malav" is reserved for Admin. Switch to Admin Login tab.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter your valid Gmail ID so your personal daily PDF report reaches only you.');
      return;
    }

    setError('');
    onUserLogin(trimmedName, trimmedEmail);
  };

  const handleBluetoothLoginClick = async () => {
    if (!navigator.bluetooth) {
      setError('Web Bluetooth is not supported in this browser. Please use Google Chrome or Edge.');
      return;
    }

    try {
      setError('');
      setBtConnecting(true);

      let device;
      try {
        device = await navigator.bluetooth.requestDevice({
          filters: [{ services: ['heart_rate'] }],
          optionalServices: ['battery_service', 'device_information'],
        });
      } catch (filterErr) {
        // Fallback so any nearby BLE smartwatch/band can be paired cleanly
        if (filterErr.name === 'NotFoundError') {
          device = await navigator.bluetooth.requestDevice({
            acceptAllDevices: true,
            optionalServices: ['heart_rate', 'battery_service'],
          });
        } else {
          throw filterErr;
        }
      }

      const server = await device.gatt.connect();
      const deviceName = device.name || 'PulseMind-Band';
      const chosenUser = userNameInput.trim() || deviceName;
      const chosenEmail = userEmailInput.trim();

      await onBluetoothDirectLogin({
        device,
        server,
        userName: chosenUser,
        userEmail: chosenEmail,
      });
    } catch (err) {
      setError(`Bluetooth login failed or cancelled: ${err.message}`);
    } finally {
      setBtConnecting(false);
    }
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (adminUser.trim() === 'Malav' && adminPass === 'malav123') {
      setError('');
      onAdminLogin();
    } else {
      setError('Invalid Admin credentials! Only authorized Admin can access.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0F19] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#131B2E] p-7 shadow-2xl">
        {/* Logo Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
            <Watch className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">PulseMind Smart Band</h1>
          <p className="mt-1 text-xs text-slate-400">
            Bluetooth Smart Band & Automated Personal Stress Reporting
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-[#0B0F19] p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('user');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
              mode === 'user'
                ? 'bg-cyan-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="h-4 w-4" />
            User Access
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('admin');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
              mode === 'admin'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Login
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        {mode === 'user' ? (
          <div className="space-y-4">
            <form onSubmit={handleUserSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  placeholder="Enter your name (e.g. Rahul, Priya)"
                  value={userNameInput}
                  onChange={(e) => setUserNameInput(e.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-[#0B0F19] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Mail className="h-3.5 w-3.5 text-cyan-400" />
                  Your Personal Gmail (For Private Daily PDF Report)
                </label>
                <input
                  type="email"
                  placeholder="yourname@gmail.com"
                  value={userEmailInput}
                  onChange={(e) => setUserEmailInput(e.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-[#0B0F19] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Privacy lock: Only YOU receive your daily PDF & alert reports on this Gmail.
                </p>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                <span>Login with Username & Gmail</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="mx-3 text-[11px] uppercase tracking-wider text-slate-500">OR</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Direct Bluetooth Login Button */}
            <button
              type="button"
              disabled={btConnecting}
              onClick={handleBluetoothLoginClick}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-500/40 bg-blue-600/20 py-3.5 text-sm font-semibold text-blue-300 transition hover:bg-blue-600/30 disabled:opacity-50"
            >
              <Bluetooth className="h-4 w-4 text-blue-400" />
              <span>
                {btConnecting
                  ? 'Pairing PulseMind Band...'
                  : 'Connect PulseMind Band via Bluetooth & Login'}
              </span>
            </button>

            {existingUsers.length > 0 && (
              <div className="pt-3 border-t border-slate-800">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Users className="h-3.5 w-3.5 text-cyan-400" /> Quick Switch Saved User:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {existingUsers.map((u) => (
                    <button
                      key={u.name}
                      type="button"
                      onClick={() => onUserLogin(u.name, u.email)}
                      className="rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-1 text-xs text-slate-300 hover:border-cyan-500 hover:text-cyan-300"
                    >
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Admin Username
              </label>
              <input
                type="text"
                placeholder="Enter Admin Username"
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-[#0B0F19] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="Enter Admin Password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-[#0B0F19] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <Lock className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-500" />
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Unlock Admin Panel</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
