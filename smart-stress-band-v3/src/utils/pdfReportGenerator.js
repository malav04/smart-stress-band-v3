import { jsPDF } from 'jspdf';

function renderStressChartImage(history, threshold) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 310;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const padLeft = 65;
  const padRight = 30;
  const padTop = 38;
  const padBottom = 48;
  const plotW = canvas.width - padLeft - padRight;
  const plotH = canvas.height - padTop - padBottom;

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Chart 1: Stress Score Progression (0 - 100 Scale)', padLeft, 24);

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#94A3B8';
  ctx.font = '12px sans-serif';
  for (let val = 0; val <= 100; val += 25) {
    const y = padTop + plotH - (val / 100) * plotH;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.fillText(String(val), 25, y + 4);
  }

  const threshY = padTop + plotH - (threshold / 100) * plotH;
  ctx.save();
  ctx.strokeStyle = '#EF4444';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padLeft, threshY);
  ctx.lineTo(padLeft + plotW, threshY);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#FCA5A5';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`Alert Threshold (${threshold})`, padLeft + plotW - 155, threshY - 6);

  const data = history.slice(-12);
  if (data.length > 0) {
    const stepX = data.length > 1 ? plotW / (data.length - 1) : plotW / 2;

    ctx.beginPath();
    data.forEach((d, idx) => {
      const x = data.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
      const y = padTop + plotH - (d.score / 100) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    const lastX = data.length > 1 ? padLeft + (data.length - 1) * stepX : padLeft + plotW / 2;
    const firstX = data.length > 1 ? padLeft : padLeft + plotW / 2;
    ctx.lineTo(lastX, padTop + plotH);
    ctx.lineTo(firstX, padTop + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = '#06B6D4';
    ctx.lineWidth = 3.5;
    data.forEach((d, idx) => {
      const x = data.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
      const y = padTop + plotH - (d.score / 100) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    data.forEach((d, idx) => {
      const x = data.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
      const y = padTop + plotH - (d.score / 100) * plotH;

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = d.score >= threshold ? '#EF4444' : '#22D3EE';
      ctx.fill();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(String(d.score), x - 8, y - 10);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '11px sans-serif';
      ctx.fillText(d.time, x - 22, padTop + plotH + 20);
    });
  }

  return canvas.toDataURL('image/png');
}

function renderVitalsChartImage(history) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 310;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const padLeft = 65;
  const padRight = 30;
  const padTop = 42;
  const padBottom = 48;
  const plotW = canvas.width - padLeft - padRight;
  const plotH = canvas.height - padTop - padBottom;

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Chart 2: Heart Rate (BPM) vs HRV (ms) Comparison', padLeft, 24);

  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(padLeft + 460, 12, 14, 14);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '12px sans-serif';
  ctx.fillText('Heart Rate (BPM)', padLeft + 480, 24);

  ctx.fillStyle = '#10B981';
  ctx.fillRect(padLeft + 620, 12, 14, 14);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('HRV (ms)', padLeft + 640, 24);

  const maxVal = 160;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#94A3B8';
  ctx.font = '12px sans-serif';
  for (let val = 0; val <= maxVal; val += 40) {
    const y = padTop + plotH - (val / maxVal) * plotH;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.fillText(String(val), 22, y + 4);
  }

  const data = history.slice(-12);
  if (data.length > 0) {
    const stepX = data.length > 1 ? plotW / (data.length - 1) : plotW / 2;

    ctx.beginPath();
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 3;
    data.forEach((d, idx) => {
      const x = data.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
      const y = padTop + plotH - (Math.min(maxVal, d.heartRate) / maxVal) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 3;
    data.forEach((d, idx) => {
      const x = data.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
      const y = padTop + plotH - (Math.min(maxVal, d.hrv) / maxVal) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    data.forEach((d, idx) => {
      const x = data.length > 1 ? padLeft + idx * stepX : padLeft + plotW / 2;
      const yHr = padTop + plotH - (Math.min(maxVal, d.heartRate) / maxVal) * plotH;
      const yHrv = padTop + plotH - (Math.min(maxVal, d.hrv) / maxVal) * plotH;

      ctx.beginPath();
      ctx.arc(x, yHr, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F43F5E';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, yHrv, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#10B981';
      ctx.fill();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '11px sans-serif';
      ctx.fillText(d.time, x - 22, padTop + plotH + 20);
    });
  }

  return canvas.toDataURL('image/png');
}

function renderEdaBarChartImage(history) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 290;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const padLeft = 65;
  const padRight = 30;
  const padTop = 38;
  const padBottom = 46;
  const plotW = canvas.width - padLeft - padRight;
  const plotH = canvas.height - padTop - padBottom;

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Chart 3: Skin Conductance / Electrodermal Arousal (uS)', padLeft, 24);

  const maxEda = 20;
  ctx.strokeStyle = '#1E293B';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '12px sans-serif';
  for (let val = 0; val <= maxEda; val += 5) {
    const y = padTop + plotH - (val / maxEda) * plotH;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.fillText(`${val} uS`, 16, y + 4);
  }

  const data = history.slice(-10);
  if (data.length > 0) {
    const slotW = plotW / data.length;
    const barW = Math.min(36, slotW * 0.55);

    data.forEach((d, idx) => {
      const barH = (Math.min(maxEda, d.skinConductance) / maxEda) * plotH;
      const x = padLeft + idx * slotW + (slotW - barW) / 2;
      const y = padTop + plotH - barH;

      ctx.fillStyle = d.skinConductance > 12 ? '#F59E0B' : '#38BDF8';
      ctx.fillRect(x, y, barW, barH);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(String(d.skinConductance), x + 4, y - 6);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '10px sans-serif';
      ctx.fillText(d.time, x - 4, padTop + plotH + 18);
    });
  }

  return canvas.toDataURL('image/png');
}

/**
 * Generates a detailed 2-page PDF report with full physiological explanations + 3 charts.
 * Optionally triggers browser download AND returns { fileName, pdfBase64 } for Gmail delivery.
 */
export function buildDetailedPdfReport({
  userName,
  userEmail = 'Not Provided',
  latestReading,
  history,
  alerts,
  alertThreshold = 75,
  reportType = 'Daily Final Report',
  autoDownload = true,
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // ================= PAGE 1: SUMMARY & DETAILED EXPLANATION =================
  doc.setFillColor(11, 15, 25);
  doc.rect(0, 0, pageWidth, 38, 'F');

  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('PulseMind Smart Band — Detailed Stress & Wellness Report', 14, 14);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`User Name: ${userName}   |   Recipient Gmail: ${userEmail}`, 14, 22);
  doc.text(`Report Type: ${reportType}   |   Generated: ${new Date().toLocaleString()}`, 14, 29);
  doc.text(`Confidentiality: Prepared exclusively for ${userName} (${userEmail})`, 14, 35);

  // Section 1: Vitals Box
  let y = 46;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.text('1. Physiological Vitals & Stress Assessment Overview', 14, y);

  y += 4;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, y, pageWidth - 28, 34, 3, 3, 'F');

  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text(`Overall Stress Score: ${latestReading.score} / 100`, 18, y + 8);
  doc.text(`Classification: ${latestReading.level}`, 82, y + 8);
  doc.text(`Depression Risk: ${latestReading.depressionRisk}`, 152, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.text(`Heart Rate: ${latestReading.heartRate} BPM (Load: ${latestReading.hrStress ?? '-'}%)`, 18, y + 17);
  doc.text(`HRV: ${latestReading.hrv} ms (Strain: ${latestReading.hrvStress ?? '-'}%)`, 82, y + 17);
  doc.text(`Skin Conductance: ${latestReading.skinConductance} uS`, 148, y + 17);

  doc.text(`Sleep Duration: ${latestReading.sleepHours} hrs`, 18, y + 26);
  doc.text(`Data Source: ${latestReading.source}`, 82, y + 26);
  doc.text(`Logged Readings: ${history.length}`, 148, y + 26);

  // Section 2: Detailed Parameter-by-Parameter Explanation
  y += 43;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Detailed Parameter-by-Parameter Explanation', 14, y);

  const explanations = [
    {
      title: 'A. Cardiovascular Response (Heart Rate Analysis):',
      body:
        latestReading.hrNote ||
        `Recorded Heart Rate is ${latestReading.heartRate} BPM. Sustained elevation above resting baseline indicates sympathetic nervous system activation.`,
    },
    {
      title: 'B. Autonomic Recovery & Resilience (HRV Analysis):',
      body:
        latestReading.hrvNote ||
        `Heart Rate Variability (HRV) is ${latestReading.hrv} ms. Higher HRV reflects calm parasympathetic recovery, while lower HRV signals mental strain.`,
    },
    {
      title: 'C. Emotional & Cognitive Arousal (Skin Conductance / EDA):',
      body:
        latestReading.edaNote ||
        `Skin conductance measured ${latestReading.skinConductance} uS, capturing subtle sweat-gland changes linked to acute cognitive or emotional stress.`,
    },
    {
      title: 'D. Sleep Recovery & Mood Stability Impact:',
      body:
        latestReading.sleepNote ||
        `Logged sleep duration is ${latestReading.sleepHours} hours. Adequate sleep restores prefrontal emotional regulation and lowers depression vulnerability.`,
    },
  ];

  y += 6;
  explanations.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(item.title, 16, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(item.body, pageWidth - 34);
    doc.text(wrapped, 18, y);
    y += wrapped.length * 4.5 + 3.5;
  });

  // Section 3: Depression Risk & Personalized Action Plan
  y += 2;
  const isHigh = latestReading.score >= alertThreshold;
  doc.setFillColor(isHigh ? 254 : 236, isHigh ? 226 : 253, isHigh ? 226 : 245);
  doc.roundedRect(14, y, pageWidth - 28, 34, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(isHigh ? 185 : 6, isHigh ? 28 : 95, isHigh ? 28 : 70);
  doc.text('3. Actionable Wellness & Stress-Reduction Guidance', 18, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.3);
  const recLines = doc.splitTextToSize(
    `${latestReading.recommendation} Daily Checklist: (1) Practice 5 minutes of slow diaphragmatic breathing (4s inhale, 6s exhale). (2) Maintain consistent sleep and wake times. (3) If stress remains above ${alertThreshold}/100 for multiple days, consult a qualified wellness professional.`,
    pageWidth - 36
  );
  doc.text(recLines, 18, y + 14);

  // Averages across session
  const avgScore = Math.round(history.reduce((s, r) => s + r.score, 0) / history.length);
  const avgHr = Math.round(history.reduce((s, r) => s + r.heartRate, 0) / history.length);
  const avgHrv = Math.round(history.reduce((s, r) => s + r.hrv, 0) / history.length);

  y += 41;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('4. Session Statistical Summary', 14, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Average Stress Score: ${avgScore}/100   |   Average Heart Rate: ${avgHr} BPM   |   Average HRV: ${avgHrv} ms   |   Alerts Triggered: ${alerts.length}`,
    16,
    y
  );

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Page 1 of 2 — PulseMind Smart Band Automated Health Analytics', 14, 290);

  // ================= PAGE 2: GRAPHS & CHARTS =================
  doc.addPage();
  doc.setFillColor(11, 15, 25);
  doc.rect(0, 0, pageWidth, 22, 'F');
  doc.setTextColor(34, 211, 238);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`Visual Charts & Physiological Graphs — ${userName}`, 14, 14);

  let py = 30;
  const stressChartImg = renderStressChartImage(history, alertThreshold);
  doc.addImage(stressChartImg, 'PNG', 14, py, pageWidth - 28, 62);

  py += 68;
  const vitalsChartImg = renderVitalsChartImage(history);
  doc.addImage(vitalsChartImg, 'PNG', 14, py, pageWidth - 28, 62);

  py += 68;
  const edaChartImg = renderEdaBarChartImage(history);
  doc.addImage(edaChartImg, 'PNG', 14, py, pageWidth - 28, 58);

  // Recent Readings Mini-Table
  py += 64;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Recent Logged Readings Snapshot', 14, py);
  py += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  history.slice(-5).forEach((row) => {
    doc.text(
      `• [${row.time}]  Score: ${row.score}/100 (${row.level})  |  HR: ${row.heartRate} BPM  |  HRV: ${row.hrv} ms  |  EDA: ${row.skinConductance} uS`,
      16,
      py
    );
    py += 4.5;
  });

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Page 2 of 2 — Sent exclusively to ${userEmail} via PulseMind Admin Mailer`,
    14,
    290
  );

  const safeName = userName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const tag = reportType.toLowerCase().includes('alert')
    ? 'Alert_Report'
    : reportType.toLowerCase().includes('daily')
    ? 'Daily_Final_Report'
    : 'Stress_Report';
  const dateStr = new Date().toISOString().slice(0, 10);
  const timeStr = new Date().toTimeString().slice(0, 5).replace(':', '-');
  const fileName = `PulseMind_${tag}_${safeName}_${dateStr}_${timeStr}.pdf`;

  if (autoDownload) {
    doc.save(fileName);
  }

  const pdfBase64 = doc.output('datauristring');
  return { fileName, pdfBase64 };
}
