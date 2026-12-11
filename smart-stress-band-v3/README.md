# PulseMind v3 — Smart Band Stress Monitor with Bluetooth Login & Private Gmail PDF Reports

## Features
1. **Direct Bluetooth Band Login + User Gmail Registration**:
   - Users can enter their **Username + Personal Gmail** OR click **Connect PulseMind Band via Bluetooth & Login** directly on the login screen.
2. **Strict Per-User Gmail PDF Delivery (From Admin Gmail)**:
   - Each user's daily final PDF report and high-stress alert PDF report are sent **strictly to that individual user's registered Gmail** (`to: userEmail`) — never shared with any other user.
   - Configure Admin Gmail & 16-character Gmail App Password right inside **Admin Panel -> Gmail Auto-Report Dispatcher** (or in `.env`).
3. **2-Page Detailed PDF Report + 3 Embedded Graphs**:
   - Page 1 explains Heart Rate response, HRV recovery, Skin Conductance arousal, Sleep impact, Depression Risk, and a step-by-step action plan.
   - Page 2 embeds 3 high-DPI charts + recent readings snapshot.
4. **Expanded Analytics**:
   - **User Dashboard (4 Charts)**: Stress Score AreaChart, Heart Rate vs HRV LineChart, 4-Axis Stress Balance RadarChart, and Skin Conductance BarChart.
   - **Admin Panel (3 Charts)**: Stress Severity Distribution BarChart, User-Wise Stress Comparison BarChart, and Depression Risk Breakdown PieChart.

## Run in VS Code (Single Command)
```powershell
cd smart-stress-band-v3
npm install
npm run dev
```
This starts both the Gmail backend server (`http://localhost:5000`) and the React Smartwatch UI (`http://localhost:5173`).
