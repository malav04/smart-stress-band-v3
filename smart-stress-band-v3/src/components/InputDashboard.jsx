import React, { useState, useEffect, useRef } from 'react';
import { Bluetooth, Play, Square, Send, Activity, Heart, Droplets, Moon, Zap, FileCheck2 } from 'lucide-react';

export default function InputDashboard({
  onSubmitReading,
  btConnected,
  setBtConnected,
  btDeviceName,
  setBtDeviceName,
  lastNotificationBanner,
}) {
  const [heartRate, setHeartRate] = useState(78);
  const [hrv, setHrv] = useState(55);
  const [skinConductance, setSkinConductance] = useState(6.5);
  const [sleepHours, setSleepHours] = useState(7.0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [btStatusMsg, setBtStatusMsg] = useState(
    btConnected
      ? `Paired with ${btDeviceName || 'PulseMind Band'} via Web Bluetooth.`
      : 'Ready to pair with any BLE Heart Rate smartwatch/band.'
  );
  const simRef = useRef(null);

  useEffect(() => {
    if (isSimulating) {
      simRef.current = setInterval(() => {
        const simHr = Math.floor(65 + Math.random() * 65);
        const simHrv = Math.floor(20 + Math.random() * 65);
        const simEda = Number((3 + Math.random() * 14).toFixed(1));
        const simSleep = Number((3.5 + Math.random() * 5).toFixed(1));

        setHeartRate(simHr);
        setHrv(simHrv);
        setSkinConductance(simEda);
        setSleepHours(simSleep);

        onSubmitReading({
          heartRate: simHr,
          hrv: simHrv,
          skinConductance: simEda,
          sleepHours: simSleep,
          source: 'Auto Simulator',
        });
      }, 3000);
    } else if (simRef.current) {
      clearInterval(simRef.current);
    }
    return () => {
      if (simRef.current) clearInterval(simRef.current);
    };
  }, [isSimulating, onSubmitReading]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    onSubmitReading({
      heartRate: Number(heartRate),
      hrv: Number(hrv),
      skinConductance: Number(skinConductance),
      sleepHours: Number(sleepHours),
      source: 'Manual Input',
    });
  };

  const applyPreset = (type) => {
    if (type === 'calm') {
      setHeartRate(68);
      setHrv(78);
      setSkinConductance(3.2);
      setSleepHours(8.0);
    } else if (type === 'moderate') {
      setHeartRate(92);
      setHrv(45);
      setSkinConductance(9.5);
      setSleepHours(6.0);
    } else if (type === 'high') {
      setHeartRate(128);
      setHrv(20);
      setSkinConductance(17.5);
      setSleepHours(4.0);
    }
  };

  const connectBluetoothWatch = async () => {
    if (!navigator.bluetooth) {
      setBtStatusMsg('Web Bluetooth is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      setBtStatusMsg('Scanning for Bluetooth smartwatches/bands...');
      let device;
      try {
        device = await navigator.bluetooth.requestDevice({
          filters: [{ services: ['heart_rate'] }],
          optionalServices: ['battery_service'],
        });
      } catch (err) {
        if (err.name === 'NotFoundError') {
          device = await navigator.bluetooth.requestDevice({
            acceptAllDevices: true,
            optionalServices: ['heart_rate', 'battery_service'],
          });
        } else {
          throw err;
        }
      }

      setBtDeviceName(device.name || 'PulseMind Band');
      const server = await device.gatt.connect();
      setBtConnected(true);
      setBtStatusMsg(`Connected to ${device.name || 'PulseMind Band'}. Listening for live data...`);

      device.addEventListener('gattserverdisconnected', () => {
        setBtConnected(false);
        setBtDeviceName('');
        setBtStatusMsg('Bluetooth device disconnected.');
      });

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

          setHeartRate(liveHr);
          setHrv(estimatedHrv);
          setSkinConductance(estimatedEda);

          onSubmitReading({
            heartRate: liveHr,
            hrv: estimatedHrv,
            skinConductance: estimatedEda,
            sleepHours: Number(sleepHours),
            source: `Bluetooth (${device.name || 'PulseMind Band'})`,
          });
        });
      } catch {
        setBtStatusMsg(
          `Paired with ${device.name || 'PulseMind Band'}. Standard Heart Rate GATT service not exposed; use manual sliders or simulator with band connected.`
        );
      }
    } catch (err) {
      setBtStatusMsg(`Bluetooth connection cancelled or failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {lastNotificationBanner && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <FileCheck2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>{lastNotificationBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-slate-800 bg-[#131B2E] p-6 shadow-xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">Direct Sensor Input Dashboard</h2>
              <p className="text-sm text-slate-400">
                Hardware-free controls to feed vitals. High stress downloads PDF & sends it strictly to your Gmail.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('calm')}
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20"
              >
                Normal Preset
              </button>
              <button
                type="button"
                onClick={() => applyPreset('moderate')}
                className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-3 py-1.5 text-xs font-medium text-yellow-400 hover:bg-yellow-500/20"
              >
                Moderate Preset
              </button>
              <button
                type="button"
                onClick={() => applyPreset('high')}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
              >
                High Stress (Alert + Auto PDF & Gmail)
              </button>
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Heart className="h-4 w-4 text-rose-500" /> Heart Rate (BPM)
                  </label>
                  <span className="text-lg font-bold text-rose-400">{heartRate} BPM</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={heartRate}
                  onChange={(e) => setHeartRate(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>50 (Resting)</span>
                  <span>150 (Peak Stress)</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Activity className="h-4 w-4 text-cyan-400" /> HRV (ms)
                  </label>
                  <span className="text-lg font-bold text-cyan-400">{hrv} ms</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="100"
                  value={hrv}
                  onChange={(e) => setHrv(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>15 (High Stress)</span>
                  <span>100 (Relaxed)</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Droplets className="h-4 w-4 text-amber-400" /> Skin Conductance (µS)
                  </label>
                  <span className="text-lg font-bold text-amber-400">{skinConductance} µS</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.5"
                  value={skinConductance}
                  onChange={(e) => setSkinConductance(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>1 µS (Calm)</span>
                  <span>20 µS (Sweating/Stress)</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Moon className="h-4 w-4 text-indigo-400" /> Sleep Duration (hrs)
                  </label>
                  <span className="text-lg font-bold text-indigo-400">{sleepHours} hrs</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>2 hrs (Deprived)</span>
                  <span>10 hrs (Rested)</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Send className="h-4 w-4" />
              Send Data to Smartwatch Dashboard
            </button>
          </form>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
                <Bluetooth className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">PulseMind Bluetooth</h3>
                <p className="text-xs text-slate-400">Web Bluetooth API (BLE)</p>
              </div>
            </div>

            <p className="mb-4 rounded-xl border border-slate-800 bg-[#0B0F19] p-3 text-xs leading-relaxed text-slate-300">
              {btStatusMsg}
            </p>

            {btConnected && (
              <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
                <span>Paired Device:</span>
                <span className="font-semibold">{btDeviceName}</span>
              </div>
            )}

            <button
              type="button"
              onClick={connectBluetoothWatch}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-500/40 bg-blue-600/20 px-4 py-3 text-sm font-semibold text-blue-300 transition hover:bg-blue-600/30"
            >
              <Bluetooth className="h-4 w-4" />
              {btConnected ? 'Reconnect PulseMind Band' : 'Connect PulseMind Band via Bluetooth'}
            </button>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-[#131B2E] p-6 shadow-xl">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Live Band Simulator</h3>
                <p className="text-xs text-slate-400">Auto-streams test data every 3s</p>
              </div>
            </div>

            <p className="mb-4 text-xs text-slate-400">
              Automatically simulates live band readings and updates all 4 charts in real time.
            </p>

            <button
              type="button"
              onClick={() => setIsSimulating((prev) => !prev)}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isSimulating
                  ? 'border border-red-500/40 bg-red-500/20 text-red-400 hover:bg-red-500/30'
                  : 'border border-purple-500/40 bg-purple-600/20 text-purple-300 hover:bg-purple-600/30'
              }`}
            >
              {isSimulating ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isSimulating ? 'Stop Live Simulator' : 'Start Live Simulator'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
