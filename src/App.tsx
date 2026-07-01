import { useState, useEffect } from 'react';
import { BreakItem, CalculationResult, Language, TimesheetEntry } from './types';
import { getTodayDateString, calculateBreakDuration, timeToMinutes, formatMinutesFriendly, minutesToTime, translateDigits } from './utils/timeUtils';
import Header from './components/Header';
import BreakSection from './components/BreakSection';
import ResultCard from './components/ResultCard';
import TimesheetSheet from './components/TimesheetSheet';
import { AlertCircle, Calculator, ClipboardCopy, CheckCircle2, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [language, setLanguage] = useState<Language>('bn');
  const [workDate, setWorkDate] = useState<string>(getTodayDateString());
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [breaks, setBreaks] = useState<BreakItem[]>([]);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Load timesheet entries from localStorage
  const [entries, setEntries] = useState<TimesheetEntry[]>(() => {
    try {
      const saved = localStorage.getItem('timesheet_entries');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save entries to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('timesheet_entries', JSON.stringify(entries));
  }, [entries]);

  const handleEdit = (entry: TimesheetEntry) => {
    setWorkDate(entry.date);
    setStartTime(entry.startTime);
    setEndTime(entry.endTime);
    setBreaks(entry.breaks);
    setEditingId(entry.id);
    setResult(null); // Reset day's preview results
    setErrorMsg(null);

    // Smooth scroll back to form
    const container = document.getElementById('app-main-container');
    if (container) {
      container.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCalculate = () => {
    // 1. Validate main times
    if (!startTime || !endTime) {
      setErrorMsg(
        language === 'en'
          ? '⚠️ Please specify both Start Time and End Time!'
          : '⚠️ শুরু করার সময় (Start Time) এবং শেষ করার সময় (End Time) দিন!'
      );
      setResult(null);
      return;
    }

    // 2. Validate breaks are fully filled
    const hasUnfilledBreaks = breaks.some((b) => !b.startTime || !b.endTime);
    if (hasUnfilledBreaks) {
      setErrorMsg(
        language === 'en'
          ? '⚠️ Please complete both Start and End times for all breaks, or remove empty ones!'
          : '⚠️ সবকটি বিরতির শুরু ও শেষ সময় দিন অথবা খালি বিরতি মুছে দিন!'
      );
      setResult(null);
      return;
    }

    setErrorMsg(null);

    // 3. Calculate gross time
    let startMin = timeToMinutes(startTime);
    let endMin = timeToMinutes(endTime);

    // Handle overnight shifts (e.g. 10 PM to 6 AM)
    if (endMin < startMin) {
      endMin += 24 * 60;
    }

    const grossMinutes = endMin - startMin;

    // 4. Calculate total breaks
    const totalBreakMinutes = breaks.reduce((sum, b) => sum + calculateBreakDuration(b), 0);

    // 5. Calculate net working time
    const netMinutes = grossMinutes - totalBreakMinutes;

    if (netMinutes < 0) {
      setErrorMsg(
        language === 'en'
          ? '⚠️ Total break time exceeds shift duration! Please review your input times.'
          : '⚠️ বিরতির সময় মোট শিফট সময় থেকে বেশি! দয়া করে সময়গুলো যাচাই করুন।'
      );
      setResult(null);
      return;
    }

    const calculation = {
      date: workDate,
      startTime,
      endTime,
      breaks,
      totalBreakMinutes,
      grossMinutes,
      netMinutes,
    };

    setResult(calculation);
    return calculation;
  };

  const handlePostToTimesheet = () => {
    // Calculate first to ensure we have the freshest input values
    const freshResult = handleCalculate();
    if (!freshResult) return;

    if (editingId) {
      // Replace existing entry by ID
      const updatedEntries = entries.map((e) => {
        if (e.id === editingId) {
          return {
            id: editingId,
            ...freshResult,
          };
        }
        return e;
      });
      setEntries(updatedEntries);
      setSuccessToast(
        language === 'en'
          ? `✅ Entry updated successfully for ${freshResult.date}!`
          : `✅ ${freshResult.date} তারিখের এন্ট্রি সফলভাবে আপডেট করা হয়েছে!`
      );
      setEditingId(null);
    } else {
      // Check capacity (Limit to 30 postings max)
      if (entries.length >= 30) {
        setErrorMsg(
          language === 'en'
            ? '⚠️ Timesheet capacity reached (Max 30 days). Please clear the sheet to start a new month.'
            : '⚠️ শিটের সর্বোচ্চ ধারণক্ষমতা পূর্ণ (সর্বোচ্চ ৩০ দিন)। নতুন মাস শুরু করতে শিটটি খালি করুন।'
        );
        return;
      }

      // Check if an entry for this date already exists
      const existingIndex = entries.findIndex((e) => e.date === freshResult.date);
      if (existingIndex !== -1) {
        const confirmReplace = confirm(
          language === 'en'
            ? `An entry for ${freshResult.date} already exists. Do you want to overwrite it?`
            : `${freshResult.date} তারিখের একটি এন্ট্রি ইতিমধ্যেই রয়েছে। আপনি কি এটি পরিবর্তন করতে চান?`
        );
        if (!confirmReplace) return;

        // Replace existing entry
        const updatedEntries = [...entries];
        updatedEntries[existingIndex] = {
          id: entries[existingIndex].id,
          ...freshResult,
        };
        setEntries(updatedEntries);
      } else {
        // Add new entry
        const newEntry: TimesheetEntry = {
          id: crypto.randomUUID(),
          ...freshResult,
        };
        setEntries([...entries, newEntry]);
      }

      // Success Notification & Toast
      setSuccessToast(
        language === 'en'
          ? `✅ Timesheet posted successfully for ${freshResult.date}!`
          : `✅ ${freshResult.date} তারিখের কাজের সময় শিটে সফলভাবে যোগ করা হয়েছে!`
      );

      // Auto-advance date by 1 day (only when adding, not updating)
      const currentDate = new Date(workDate);
      if (!isNaN(currentDate.getTime())) {
        currentDate.setDate(currentDate.getDate() + 1);
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        setWorkDate(`${year}-${month}-${day}`);
      }
    }

    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);

    // Reset inputs for convenience
    setStartTime('');
    setEndTime('');
    setBreaks([]);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-indigo-100 py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
      {/* Container Grid Layout */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Input Form & Calculator (takes 5 columns on desktop) */}
        <div className="lg:col-span-5 w-full flex flex-col gap-6">
          <div
            id="app-main-container"
            className="w-full bg-white rounded-3xl p-6 shadow-2xl shadow-indigo-900/10 border border-slate-100 flex flex-col"
          >
            {/* Header Section */}
            <Header language={language} setLanguage={setLanguage} workDate={workDate} />

            {/* Editing Mode Indicator Banner */}
            {editingId && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="mb-4 p-3.5 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center justify-between text-xs text-indigo-800"
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                  </span>
                  <span className="font-bold">
                    {language === 'en'
                      ? `✏️ Editing Entry for ${workDate}`
                      : `✏️ ${workDate} তারিখের এন্ট্রি এডিট করা হচ্ছে`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setStartTime('');
                    setEndTime('');
                    setBreaks([]);
                    setResult(null);
                  }}
                  className="px-3 py-1 bg-white hover:bg-slate-100 text-indigo-700 rounded-xl border border-indigo-200 transition-all font-bold text-[11px] shadow-xs"
                >
                  {language === 'en' ? 'Cancel' : 'বাতিল'}
                </button>
              </motion.div>
            )}

            {/* Info Box */}
            <div id="info-box-display" className="p-4 bg-indigo-50/70 border border-indigo-100/50 rounded-2xl text-xs text-indigo-800 leading-relaxed mb-6">
              <div className="font-bold mb-1 flex items-center gap-1.5 text-indigo-900">
                <Award className="w-4 h-4 text-indigo-600 animate-spin-slow" />
                {language === 'en' ? 'Quick Instruction' : 'নির্দেশনা'}
              </div>
              {language === 'en'
                ? 'Fill in your start time, end time and breaks, then click "Post to Timesheet" to save each day up to a 30-day work cycle.'
                : 'প্রতিদিনের শুরুর সময়, শেষের সময় এবং বিরতি দিয়ে "Post to Timesheet" বাটনে ক্লিক করুন। এভাবে ৩০ দিন পর্যন্ত কাজের সময় শিটে সংরক্ষণ করতে পারবেন।'}
            </div>

            {/* Form Fields */}
            <div className="space-y-4 mb-6" id="input-form">
              {/* Work Date Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
                  📅 {language === 'en' ? 'Work Date' : 'কাজের তারিখ'}
                </label>
                <input
                  id="workDate"
                  type="date"
                  value={workDate}
                  onChange={(e) => setWorkDate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-xs"
                />
              </div>

              {/* Start and End Times */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    {language === 'en' ? 'Start Time' : 'শুরুর সময় (Start)'}
                  </label>
                  <input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-xs"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                    {language === 'en' ? 'End Time' : 'শেষের সময় (End)'}
                  </label>
                  <input
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-xs"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Break Section */}
            <BreakSection breaks={breaks} setBreaks={setBreaks} language={language} />

            {/* TWO ACTION BUTTONS FOR MAXIMUM FLEXIBILITY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                id="calculate-btn"
                onClick={handleCalculate}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3.5 px-4 rounded-2xl transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 select-none active:scale-95 text-xs sm:text-sm border border-slate-200"
              >
                <Calculator className="w-4 h-4 text-slate-600" />
                <span>
                  {language === 'en' ? 'Preview Day' : 'দিনটি হিসাব করুন'}
                </span>
              </button>

              <button
                id="post-timesheet-btn"
                onClick={handlePostToTimesheet}
                className="bg-gradient-to-r from-indigo-600 to-violet-700 hover:from-indigo-500 hover:to-violet-600 text-white font-bold py-3.5 px-4 rounded-2xl transition-all duration-300 cursor-pointer shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 select-none hover:-translate-y-0.5 active:translate-y-0 active:scale-98 text-xs sm:text-sm"
              >
                {editingId ? <CheckCircle2 className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
                <span>
                  {editingId
                    ? (language === 'en' ? 'Update Entry' : 'আপডেট করুন')
                    : (language === 'en' ? 'Post to Sheet' : 'শিটে সংরক্ষণ করুন')}
                </span>
              </button>
            </div>

            {/* Validation Errors banner */}
            {errorMsg && (
              <motion.div
                id="error-msg-banner"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5 shadow-xs"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="font-semibold leading-relaxed">{errorMsg}</span>
              </motion.div>
            )}

            {/* Success Toast Notification */}
            <AnimatePresence>
              {successToast && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs text-emerald-800 flex items-start gap-2.5 shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-semibold leading-relaxed">{successToast}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Interactive Single-Day Preview results Display */}
            <ResultCard result={result} language={language} />
          </div>
        </div>

        {/* Right Side: Accumulated 30-Day Timesheet Table (takes 7 columns on desktop) */}
        <div className="lg:col-span-7 w-full">
          <TimesheetSheet entries={entries} setEntries={setEntries} language={language} onEdit={handleEdit} />
        </div>

      </div>
    </div>
  );
}
