// Unit conversion helpers (Metric <-> Imperial)

export function formatWeight(kg, units = 'metric') {
  if (kg === null || kg === undefined || kg === '') return '—';
  const num = Number(kg);
  if (Number.isNaN(num)) return '—';
  if (units === 'imperial') return `${(num * 2.20462).toFixed(1)} lbs`;
  return `${num.toFixed(1)} kg`;
}

export function convertWeightValue(kg, units = 'metric') {
  if (kg === null || kg === undefined) return 0;
  return units === 'imperial' ? Number((Number(kg) * 2.20462).toFixed(1)) : Number(Number(kg).toFixed(1));
}

export function weightInputToKg(val, units = 'metric') {
  if (val === '' || val === null || val === undefined) return '';
  const num = Number(val);
  if (Number.isNaN(num)) return '';
  return units === 'imperial' ? Number((num / 2.20462).toFixed(2)) : num;
}

export function weightLabel(units = 'metric') {
  return units === 'imperial' ? 'lbs' : 'kg';
}

export function formatLength(cm, units = 'metric') {
  if (cm === null || cm === undefined || cm === '') return '—';
  const num = Number(cm);
  if (Number.isNaN(num)) return '—';
  if (units === 'imperial') return `${(num / 2.54).toFixed(1)} in`;
  return `${num.toFixed(1)} cm`;
}

export function lengthInputToCm(val, units = 'metric') {
  if (val === '' || val === null || val === undefined) return '';
  const num = Number(val);
  if (Number.isNaN(num)) return '';
  return units === 'imperial' ? Number((num * 2.54).toFixed(2)) : num;
}

export function lengthLabel(units = 'metric') {
  return units === 'imperial' ? 'in' : 'cm';
}

// Local YYYY-MM-DD string (avoids UTC off-by-one-day bugs)
export function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
