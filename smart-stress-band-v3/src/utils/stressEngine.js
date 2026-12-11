/**
 * Calculates Stress Score (0-100), Depression Risk Status, and
 * detailed human-readable physiological explanations for reports & dashboards.
 */
export function calculateStressMetrics({ heartRate, hrv, skinConductance, sleepHours }) {
  const hrStress = Math.round(Math.min(100, Math.max(0, ((heartRate - 60) / 70) * 100)));
  const hrvStress = Math.round(Math.min(100, Math.max(0, ((90 - hrv) / 70) * 100)));
  const edaStress = Math.round(Math.min(100, Math.max(0, ((skinConductance - 2) / 16) * 100)));
  const sleepStress = Math.round(Math.min(100, Math.max(0, ((8 - sleepHours) / 5) * 100)));

  const score = Math.round(
    hrStress * 0.30 +
    hrvStress * 0.30 +
    edaStress * 0.25 +
    sleepStress * 0.15
  );

  let level = 'Normal';
  let color = '#10B981';
  let depressionRisk = 'Low';
  let recommendation =
    'Your autonomic nervous system is well-balanced. Continue regular sleep, hydration, and light daily movement.';

  if (score >= 80 || (score >= 70 && sleepHours <= 4.5)) {
    level = 'Severe Stress / Depression Risk';
    color = '#EF4444';
    depressionRisk = 'High';
    recommendation =
      'High sustained physiological strain detected. Pause screen work immediately, practice 4-7-8 slow breathing for 5 minutes, and connect with a trusted family member, mentor, or counselor.';
  } else if (score >= 60) {
    level = 'High Stress';
    color = '#F97316';
    depressionRisk = 'Moderate';
    recommendation =
      'Elevated sympathetic arousal is present. Step away for a 15-minute walk without your phone, drink water, and prioritize 7.5+ hours of sleep tonight.';
  } else if (score >= 40) {
    level = 'Moderate Stress';
    color = '#EAB308';
    depressionRisk = 'Low-Moderate';
    recommendation =
      'Mild mental or physical load observed. Take a 5-minute posture stretch and slow breathing break to prevent stress buildup.';
  }

  // Detailed parameter-by-parameter narrative explanation
  const hrNote =
    heartRate > 100
      ? `Elevated Heart Rate (${heartRate} BPM, load ${hrStress}/100) indicates active fight-or-flight cardiovascular stimulation.`
      : heartRate >= 80
      ? `Moderately active Heart Rate (${heartRate} BPM, load ${hrStress}/100) reflects mild mental workload or recent movement.`
      : `Calm resting Heart Rate (${heartRate} BPM, load ${hrStress}/100) shows steady cardiovascular pacing.`;

  const hrvNote =
    hrv < 35
      ? `Low Heart Rate Variability (${hrv} ms, strain ${hrvStress}/100) signals reduced parasympathetic recovery and high nervous tension.`
      : hrv < 55
      ? `Moderate HRV (${hrv} ms, strain ${hrvStress}/100) shows partial nervous system recovery; short breaks will help.`
      : `Healthy HRV (${hrv} ms, strain ${hrvStress}/100) confirms strong vagal tone and emotional resilience.`;

  const edaNote =
    skinConductance > 12
      ? `High Skin Conductance (${skinConductance} uS, arousal ${edaStress}/100) reflects sweat-gland micro-activation triggered by acute emotional or cognitive stress.`
      : skinConductance > 7
      ? `Moderate Skin Conductance (${skinConductance} uS, arousal ${edaStress}/100) indicates noticeable alertness or mild tension.`
      : `Low Skin Conductance (${skinConductance} uS, arousal ${edaStress}/100) shows relaxed skin electrodermal activity.`;

  const sleepNote =
    sleepHours < 5.5
      ? `Insufficient Sleep (${sleepHours} hrs, deficit ${sleepStress}/100) significantly amplifies cortisol sensitivity and emotional fatigue.`
      : sleepHours < 7
      ? `Slightly short Sleep (${sleepHours} hrs, deficit ${sleepStress}/100) may lower afternoon focus and stress tolerance.`
      : `Restorative Sleep (${sleepHours} hrs, deficit ${sleepStress}/100) supports healthy mood regulation and cognitive recovery.`;

  const detailedSummary = `${hrNote} ${hrvNote} ${edaNote} ${sleepNote}`;

  return {
    score,
    level,
    color,
    depressionRisk,
    recommendation,
    hrStress,
    hrvStress,
    edaStress,
    sleepStress,
    hrNote,
    hrvNote,
    edaNote,
    sleepNote,
    detailedSummary,
  };
}
