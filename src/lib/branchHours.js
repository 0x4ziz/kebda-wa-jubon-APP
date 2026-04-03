/**
 * Branch working hours utility
 * Days: 0=Sunday, 1=Monday, ..., 5=Friday, 6=Saturday
 */

// Map branch name_ar to schedule
// regular = أيام عادية (شفت متواصل بدون استراحة)
// friday  = يوم الجمعة (شفتين مع استراحة 11ص-1م)
const BRANCH_SCHEDULES = {
  'الرياض - حي الغدير': {
    regular: [{ open: 5, close: 23 }],
    friday: [
      { open: 5, close: 11 },
      { open: 13, close: 21 },
    ],
  },
  'الرياض - السليمانية': {
    regular: [{ open: 5, close: 21 }],
    friday: [
      { open: 5, close: 11 },
      { open: 13, close: 21 },
    ],
  },
  'الرياض - حي الصحافة': {
    regular: [{ open: 5, close: 15 }],
    friday: [{ open: 5, close: 11 }],
  },
  'الرياض - حي المرسلات': {
    regular: [{ open: 5, close: 15 }],
    friday: [{ open: 5, close: 11 }],
  },
  'الرياض - حي الملك فهد': {
    regular: [{ open: 5, close: 23 }],
    friday: [
      { open: 5, close: 11 },
      { open: 13, close: 21 },
    ],
  },
};

/**
 * Check if a branch is currently open
 * @param {string} branchNameAr - Arabic branch name
 * @returns {boolean}
 */
export function isBranchOpen(branchNameAr) {
  const schedule = BRANCH_SCHEDULES[branchNameAr];
  if (!schedule) return false;

  // Use Intl to get accurate Riyadh time
  const now = new Date();
  const riyadhFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Riyadh',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
    weekday: 'short',
  });

  const parts = riyadhFormatter.formatToParts(now);
  const hour = parseInt(parts.find(p => p.type === 'hour').value);
  const minute = parseInt(parts.find(p => p.type === 'minute').value);
  const weekday = parts.find(p => p.type === 'weekday').value; // e.g. "Fri"

  const riyadhHour = hour + minute / 60;
  const isFriday = weekday === 'Fri';

  const shifts = isFriday ? schedule.friday : schedule.regular;
  if (!shifts) return false;

  return shifts.some(shift => riyadhHour >= shift.open && riyadhHour < shift.close);
}

/**
 * Get human-readable hours string for a branch
 */
export function getBranchHoursText(branchNameAr) {
  const schedule = BRANCH_SCHEDULES[branchNameAr];
  if (!schedule) return null;

  const formatHour = (h) => {
    const labels = { 5: '5 صباحاً', 11: '11 صباحاً', 13: '1 مساءً', 15: '3 مساءً', 21: '9 مساءً', 23: '11 مساءً' };
    return labels[h] || `${h}:00`;
  };

  const formatShifts = (shifts) => {
    if (!shifts) return 'مغلق';
    return shifts.map(s => `${formatHour(s.open)} - ${formatHour(s.close)}`).join(' | ');
  };

  return {
    regular: formatShifts(schedule.regular),
    friday: formatShifts(schedule.friday),
  };
}

/**
 * Get current status label
 */
export function getBranchStatusLabel(branchNameAr) {
  const open = isBranchOpen(branchNameAr);
  return open ? { open: true, label: 'مفتوح الآن' } : { open: false, label: 'مغلق الآن' };
}