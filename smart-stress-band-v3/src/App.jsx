import React, { useState, useCallback, useEffect } from 'react';
import Navbar from './components/Navbar';
import InputDashboard from './components/InputDashboard';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';
import LoginScreen from './components/LoginScreen';
import { calculateStressMetrics } from './utils/stressEngine';
import { buildDetailedPdfReport } from './utils/pdfReportGenerator';
import { ShieldCheck, X } from 'lucide-react';

function createDefaultHistory() {
  return [
    { time: '09:00', heartRate: 72, hrv: 68, skinConductance: 4.2, sleepHours: 7.5, source: 'Baseline' },
    { time: '11:00', heartRate: 79, hrv: 60, skinConductance: 5.5, sleepHours: 7.5, source: 'Baseline' },
    { time: '13:30', heartRate: 75, hrv: 64, skinConductance: 4.8, sleepHours: 7.5, source: 'Baseline' },
  ].map((item) => ({
    ...item,
    ...calculateStressMetrics(item),
  }));
}

const STORAGE_KEY_USERS = 'pulsemind_users_v3';
const STORAGE_KEY_ALERTS = 'pulsemind_alerts_v3';
const STORAGE_KEY_DAILY = 'pulsemind_daily_done_v3';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [showAdminModal, setShowAdminModal] = useState(false);
  const [modalAdminUser, setModalAdminUser] = useState('');
  const [modalAdminPass, setModalAdminPass] = useState('');
  const [modalError, setModalError] = useState('');

  const [activeTab, setActiveTab] = useState('user');
  const [alertThreshold, setAlertThreshold] = useState(75);
  const [activeAlert, setActiveAlert] = useState(false);
  const [lastNotificationBanner, setLastNotificationBanner] = useState('');

  const [dailyReportTime, setDailyReportTime] = useState('21:00');
  const [dailyDoneMap, setDailyDoneMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_DAILY)) || {};
    } catch {
      return {};
    }
  });

  const [allUsersData, setAllUsersData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_USERS));
      if (saved && Object.keys(saved).length > 0) return saved;
    } catch {
      // ignore
    }
    return {
      Aarav: {
        email: 'aarav.demo@gmail.com',
        history: createDefaultHistory(),
      },
    };
  });

  const [alerts, setAlerts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_ALERTS)) || [];
    } catch {
      return [];
    }
  });

  const [btConnected, setBtConnected] = useState(false);
  const [btDeviceName, setBtDeviceName] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(allUsersData));
  }, [allUsersData]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ALERTS, JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DAILY, JSON.stringify(dailyDoneMap));
  }, [dailyDoneMap]);

  // Helper: Generate detailed PDF and send strictly to that individual user's Gmail
  const dispatchUserPdfAndEmail = useCallback(
    async ({ targetUserName, overrideHistory, reportType, autoDownload = true }) => {
      const userObj = allUsersData[targetUserName];
      if (!userObj) return { fileName: '', emailStatus: 'User not found' };

      const hist = overrideHistory || userObj.history || createDefaultHistory();
      const latest = hist[hist.length - 1];
      const userEmail = userObj.email || '';
      const userAlerts = alerts.filter((a) => a.user === targetUserName);

      const { fileName, pdfBase64 } = buildDetailedPdfReport({
        userName: targetUserName,
        userEmail: userEmail || 'Not Set',
        latestReading: latest,
        history: hist,
        alerts: userAlerts,
        alertThreshold,
        reportType,
        autoDownload,
      });

      if (!userEmail || !userEmail.includes('@')) {
        return {
          fileName,
          emailStatus: 'PDF downloaded locally (Add user Gmail to auto-email)',
        };
      }

      try {
        const res = await fetch('/api/send-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userName: targetUserName,
            userEmail,
            reportType,
            fileName,
            pdfBase64,
            summary: latest,
          }),
        });
        const data = await res.json();
        return {
          fileName,
          emailStatus: data.ok
            ? `Sent via Admin Gmail strictly to ${userEmail}`
            : data.message || 'Queued locally',
        };
      } catch {
        return {
          fileName,
          emailStatus: `PDF downloaded (Start backend server to email ${userEmail})`,
        };
      }
    },
    [allUsersData, alerts, alertThreshold]
  );

  // Standard Username + Gmail Login
  const handleUserLogin = (name, email) => {
    setAllUsersData((prev) => {
      const existing = prev[name];
      return {
        ...prev,
        [name]: {
          email: email || existing?.email || '',
          history: existing?.history || createDefaultHistory(),
        },
      };
    });
    setCurrentUser(name);
    setIsAdmin(false);
    setActiveTab('user');
    setActiveAlert(false);
    setLastNotificationBanner('');
  };

  // Direct Bluetooth Band Login
  const handleBluetoothDirectLogin = async ({ device, server, userName, userEmail }) => {
    const devName = device.name || 'PulseMind-Band';
    setBtConnected(true);
    setBtDeviceName(devName);

    device.addEventListener('gattserverdisconnected', () => {
      setBtConnected(false);
      setBtDeviceName('');
    });

    setAllUsersData((prev) => {
      const existing = prev[userName];
      return {
        ...prev,
        [userName]: {
          email: userEmail || existing?.email || '',
          history: existing?.history || createDefaultHistory(),
        },
      };
    });

    setCurrentUser(userName);
    setIsAdmin(false);
    setActiveTab('user');
    setActiveAlert(false);
    setLastNotificationBanner(`Logged in directly via Bluetooth (${devName})!`);

    // Subscribe to live Heart Rate notifications if supported by the paired watch
    try {
      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');
      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const value = event.target.value;
        const flags = value.getUint8(0);
        const rate16Bits = flags & 0x1;
        const liveHr = rate16Bits ? value.getUint16(1, true) : value.getUint8(1);
        const estimatedHrv = Math.max(18, Math.min(90, Math.round(115 - liveHr * 0.7)));
        const estimatedEda = Number(Math.max(2, Math.min(18, (liveHr - 55) * 0.22)).toFixed(1));

        const analysis = calculateStressMetrics({
          heartRate: liveHr,
          hrv: estimatedHrv,
          skinConductance: estimatedEda,
          sleepHours: 7.0,
        });

        const timeLabel = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });

        setAllUsersData((prev) => {
          const currHist = prev[userName]?.history || createDefaultHistory();
          return {
            ...prev,
            [userName]: {
              ...prev[userName],
              history: [
                ...currHist.slice(-19),
                {
                  time: timeLabel,
                  heartRate: liveHr,
                  hrv: estimatedHrv,
                  skinConductance: estimatedEda,
                  sleepHours: 7.0,
                  source: `Bluetooth (${devName})`,
                  ...analysis,
                },
              ],
            },
          };
        });
      });
    } catch {
      // Paired cleanly even if watch uses custom BLE profile
    }
  };

  const handleAdminLogin = () => {
    setCurrentUser('Malav');
    setIsAdmin(true);
    setActiveTab('admin');
    setShowAdminModal(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAdmin(false);
    setActiveAlert(false);
    setLastNotificationBanner('');
    setActiveTab('user');
  };

  const handleModalAdminSubmit = (e) => {
    e.preventDefault();
    if (modalAdminUser.trim() === 'Malav' && modalAdminPass === 'malav123') {
      setModalError('');
      setModalAdminUser('');
      setModalAdminPass('');
      handleAdminLogin();
    } else {
      setModalError('Incorrect Admin username or password!');
    }
  };

  const activeProfileName = isAdmin
    ? Object.keys(allUsersData)[0] || 'Aarav'
    : currentUser;

  const activeUserObj = activeProfileName ? allUsersData[activeProfileName] : null;
  const activeUserHistory = activeUserObj?.history || createDefaultHistory();
  const activeUserEmail = activeUserObj?.email || '';
  const latestReading = activeUserHistory[activeUserHistory.length - 1];

  const handleUpdateUserEmail = (newEmail) => {
    if (!activeProfileName) return;
    setAllUsersData((prev) => ({
      ...prev,
      [activeProfileName]: {
        ...prev[activeProfileName],
        email: newEmail,
      },
    }));
  };

  // Daily 1 Automatic Final Report Scheduler (sends strictly to active user's Gmail)
  const todayKey = `${activeProfileName}_${new Date().toISOString().slice(0, 10)}`;
  const dailyReportDoneToday = Boolean(dailyDoneMap[todayKey]);

  const triggerDailyFinalForActiveUser = useCallback(async () => {
    if (!activeProfileName) return;
    const result = await dispatchUserPdfAndEmail({
      targetUserName: activeProfileName,
      reportType: 'Daily Automatic Final Report',
      autoDownload: true,
    });
    setLastNotificationBanner(`Daily Final Report: ${result.fileName} — ${result.emailStatus}`);
    setDailyDoneMap((prev) => ({ ...prev, [todayKey]: true }));
  }, [activeProfileName, dispatchUserPdfAndEmail, todayKey]);

  useEffect(() => {
    if (!currentUser || isAdmin || dailyReportDoneToday) return;

    const timer = setInterval(() => {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      if (currentHHMM >= dailyReportTime && !dailyDoneMap[todayKey]) {
        triggerDailyFinalForActiveUser();
      }
    }, 15000);

    return () => clearInterval(timer);
  }, [
    currentUser,
    isAdmin,
    dailyReportDoneToday,
    dailyReportTime,
    dailyDoneMap,
    todayKey,
    triggerDailyFinalForActiveUser,
  ]);

  // Handle new reading (Manual / Simulator / Bluetooth)
  const handleNewReading = useCallback(
    async (rawData) => {
      if (!activeProfileName) return;

      const analysis = calculateStressMetrics(rawData);
      const timeLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const entry = {
        time: timeLabel,
        ...rawData,
        ...analysis,
      };

      const updatedHistory = [...activeUserHistory.slice(-19), entry];

      setAllUsersData((prev) => ({
        ...prev,
        [activeProfileName]: {
          ...prev[activeProfileName],
          history: updatedHistory,
        },
      }));

      // On High Stress Alert: auto-download detailed PDF + email strictly to THIS user's Gmail
      if (analysis.score >= alertThreshold) {
        setActiveAlert(true);
        const result = await dispatchUserPdfAndEmail({
          targetUserName: activeProfileName,
          overrideHistory: updatedHistory,
          reportType: 'High-Stress Alert Auto-Report',
          autoDownload: true,
        });

        setLastNotificationBanner(
          `Alert PDF (${result.fileName}) downloaded & ${result.emailStatus}`
        );

        setAlerts((prev) => [
          {
            id: Date.now(),
            user: activeProfileName,
            score: analysis.score,
            message: `${analysis.level} detected via ${rawData.source}`,
            time: timeLabel,
            emailStatus: result.emailStatus,
          },
          ...prev.slice(0, 29),
        ]);
      }
    },
    [activeProfileName, activeUserHistory, alertThreshold, dispatchUserPdfAndEmail]
  );

  // Admin bulk dispatch: sends each user's own report ONLY to their own Gmail
  const handleSendAllDailyReports = async () => {
    const names = Object.keys(allUsersData);
    for (const uName of names) {
      await dispatchUserPdfAndEmail({
        targetUserName: uName,
        reportType: 'Daily Automatic Final Report',
        autoDownload: false,
      });
    }
  };

  if (!currentUser) {
    const existingList = Object.entries(allUsersData).map(([name, d]) => ({
      name,
      email: d.email,
    }));
    return (
      <LoginScreen
        existingUsers={existingList}
        onUserLogin={handleUserLogin}
        onAdminLogin={handleAdminLogin}
        onBluetoothDirectLogin={handleBluetoothDirectLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100">
      <Navbar
        currentUser={currentUser}
        currentUserEmail={activeUserEmail}
        isAdmin={isAdmin}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        btConnected={btConnected}
        btDeviceName={btDeviceName}
        alerts={alerts}
        onClearAllAlerts={() => setAlerts([])}
        onLogout={handleLogout}
        onRequestAdminUnlock={() => {
          setModalError('');
          setShowAdminModal(true);
        }}
      />

      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-700 bg-[#131B2E] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldCheck className="h-5 w-5" />
                <h3 className="text-base font-bold text-white">Owner Admin Login</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-xs text-slate-400">
              Only authorized Owner Admin can access the Admin Panel.
            </p>

            {modalError && (
              <div className="mb-3 rounded-xl border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs text-red-300">
                {modalError}
              </div>
            )}

            <form onSubmit={handleModalAdminSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Admin Username"
                value={modalAdminUser}
                onChange={(e) => setModalAdminUser(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                autoFocus
              />
              <input
                type="password"
                placeholder="Admin Password"
                value={modalAdminPass}
                onChange={(e) => setModalAdminPass(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0B0F19] px-3.5 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
              >
                Verify & Open Admin Panel
              </button>
            </form>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'user' && (
          <UserDashboard
            userName={activeProfileName}
            userEmail={activeUserEmail}
            onUpdateUserEmail={handleUpdateUserEmail}
            latestReading={latestReading}
            history={activeUserHistory}
            alertThreshold={alertThreshold}
            activeAlert={activeAlert}
            onClearAlert={() => setActiveAlert(false)}
            dailyReportTime={dailyReportTime}
            setDailyReportTime={setDailyReportTime}
            dailyReportDoneToday={dailyReportDoneToday}
            onDownloadAndEmailReport={async (type, markDailyDone = false) => {
              const res = await dispatchUserPdfAndEmail({
                targetUserName: activeProfileName,
                reportType: type,
                autoDownload: true,
              });
              setLastNotificationBanner(`${type}: ${res.fileName} — ${res.emailStatus}`);
              if (markDailyDone) {
                setDailyDoneMap((prev) => ({ ...prev, [todayKey]: true }));
              }
            }}
          />
        )}

        {activeTab === 'input' && (
          <InputDashboard
            onSubmitReading={handleNewReading}
            btConnected={btConnected}
            setBtConnected={setBtConnected}
            btDeviceName={btDeviceName}
            setBtDeviceName={setBtDeviceName}
            lastNotificationBanner={lastNotificationBanner}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminPanel
            allUsersData={allUsersData}
            allAlerts={alerts}
            alertThreshold={alertThreshold}
            setAlertThreshold={setAlertThreshold}
            onAdminSendUserReport={async (uName, downloadLocal) => {
              await dispatchUserPdfAndEmail({
                targetUserName: uName,
                reportType: 'Admin Audit Detailed PDF Report',
                autoDownload: downloadLocal,
              });
            }}
            onSendAllDailyReports={handleSendAllDailyReports}
          />
        )}
      </main>
    </div>
  );
}
