/**
 * Shared pure utilities for task Pre-Closure detection and confirmation UX.
 * Uses local calendar year/month/day comparison to prevent UTC date-shift issues.
 */

function parseLocalDateOnly(value?: string | Date | null): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    if (isNaN(value.getTime())) {
      return null;
    }
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }
  const str = value.trim();
  const datePart = str.includes('T') ? str.split('T')[0] : str;
  const parts = datePart.split('-');
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      return new Date(year, month, day);
    }
  }
  const parsed = new Date(str);
  if (isNaN(parsed.getTime())) {
    return null;
  }
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function getTodayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function formatDisplayDate(value?: string | Date | null): string {
  const d = parseLocalDateOnly(value);
  if (!d) {
    return 'Not specified';
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function isBeforeStartDate(startDate?: string | Date | null): boolean {
  const start = parseLocalDateOnly(startDate);
  if (!start) {
    return false;
  }
  return getTodayLocal().getTime() < start.getTime();
}

export function isBeforeDueDate(dueDate?: string | Date | null): boolean {
  const due = parseLocalDateOnly(dueDate);
  if (!due) {
    return false;
  }
  return getTodayLocal().getTime() < due.getTime();
}

/**
 * Returns true if closing the task today occurs before its scheduled start date
 * or before its scheduled due date.
 */
export function isPreClosure(
  startDate?: string | Date | null,
  dueDate?: string | Date | null
): boolean {
  return isBeforeStartDate(startDate) || isBeforeDueDate(dueDate);
}

export function buildPreClosureConfirmationMessage(params: {
  taskTitle?: string | null;
  startDate?: string | Date | null;
  dueDate?: string | Date | null;
  status?: string | null;
}): string {
  const lines = [
    'This task is scheduled for a future date. Are you sure you want to close it before its scheduled period?',
    '',
    `Task Name: ${params.taskTitle || '—'}`,
    `Scheduled Start Date: ${formatDisplayDate(params.startDate)}`,
    `Scheduled Due Date: ${formatDisplayDate(params.dueDate)}`,
    `Current Status: ${params.status || '—'}`
  ];
  return lines.join('\n');
}
