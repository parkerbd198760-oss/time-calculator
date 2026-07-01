import { BreakItem } from '../types';

const EN_TO_BN_DIGITS: Record<string, string> = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
};

export function translateDigits(value: string | number, lang: 'en' | 'bn'): string {
  const str = String(value);
  if (lang === 'en') return str;
  return str.split('').map(char => EN_TO_BN_DIGITS[char] || char).join('');
}

export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(minutes: number): string {
  if (minutes < 0) return '00:00';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatMinutesFriendly(minutes: number, lang: 'en' | 'bn'): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  
  if (lang === 'bn') {
    if (h === 0) {
      return `${translateDigits(m, 'bn')} মিনিট`;
    }
    if (m === 0) {
      return `${translateDigits(h, 'bn')} ঘণ্টা`;
    }
    return `${translateDigits(h, 'bn')} ঘণ্টা ${translateDigits(m, 'bn')} মিনিট`;
  } else {
    if (h === 0) {
      return `${m}m`;
    }
    if (m === 0) {
      return `${h}h`;
    }
    return `${h}h ${m}m`;
  }
}

export function formatTime12(timeStr: string, lang: 'en' | 'bn'): string {
  if (!timeStr) return '-';
  const [h, m] = timeStr.split(':').map(Number);
  const isPM = h >= 12;
  const h12 = h % 12 || 12;
  const mm = String(m).padStart(2, '0');
  
  if (lang === 'bn') {
    const period = isPM ? 'অপরাহ্ন' : 'পূর্বাহ্ন';
    return `${translateDigits(String(h12).padStart(2, '0'), 'bn')}:${translateDigits(mm, 'bn')} ${period}`;
  } else {
    const period = isPM ? 'PM' : 'AM';
    return `${String(h12).padStart(2, '0')}:${mm} ${period}`;
  }
}

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateFriendly(dateStr: string, lang: 'en' | 'bn'): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  if (lang === 'bn') {
    return date.toLocaleDateString('bn-BD', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } else {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}

export function calculateBreakDuration(b: BreakItem): number {
  if (!b.startTime || !b.endTime) return 0;
  let startMin = timeToMinutes(b.startTime);
  let endMin = timeToMinutes(b.endTime);
  if (endMin < startMin) {
    endMin += 24 * 60; // overnight break
  }
  return endMin - startMin;
}
