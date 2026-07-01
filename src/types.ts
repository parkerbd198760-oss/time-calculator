export interface BreakItem {
  id: string;
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
}

export interface CalculationResult {
  date: string;
  startTime: string;
  endTime: string;
  breaks: BreakItem[];
  totalBreakMinutes: number;
  grossMinutes: number;
  netMinutes: number;
}

export interface TimesheetEntry {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  breaks: BreakItem[];
  totalBreakMinutes: number;
  grossMinutes: number;
  netMinutes: number;
}

export type Language = 'en' | 'bn';

