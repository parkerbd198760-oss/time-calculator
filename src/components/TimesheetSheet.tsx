import { Trash2, FileDown, Calendar, RefreshCw, AlertTriangle, Edit3 } from 'lucide-react';
import { TimesheetEntry, Language } from '../types';
import { formatDateFriendly, formatTime12, formatMinutesFriendly, minutesToTime, translateDigits } from '../utils/timeUtils';
import { generateTimesheetReportPDF, generateTimeReportPDF } from '../utils/pdfGenerator';
import { motion, AnimatePresence } from 'motion/react';

interface TimesheetSheetProps {
  entries: TimesheetEntry[];
  setEntries: (entries: TimesheetEntry[]) => void;
  language: Language;
  onEdit: (entry: TimesheetEntry) => void;
}

export default function TimesheetSheet({ entries, setEntries, language, onEdit }: TimesheetSheetProps) {
  const handleDelete = (id: string) => {
    if (confirm(language === 'en' ? 'Are you sure you want to delete this entry?' : 'আপনি কি এই এন্ট্রিটি মুছে ফেলতে চান?')) {
      setEntries(entries.filter((e) => e.id !== id));
    }
  };

  const handleClearAll = () => {
    if (confirm(language === 'en' ? 'Are you sure you want to clear all 30 days of data?' : 'আপনি কি সবকটি এন্ট্রি মুছে ফেলে শিটটি খালি করতে চান?')) {
      setEntries([]);
    }
  };

  const totalNetMinutes = entries.reduce((sum, e) => sum + e.netMinutes, 0);

  // Sort entries chronologically for display
  const sortedEntries = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div id="timesheet-sheet-card" className="mt-8 bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-xl">
      {/* Title & Actions Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            📋 {language === 'en' ? '30-Day Timesheet Sheet' : '📋 ৩০ দিনের কাজের শিট'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'en'
              ? `Accumulated hours (${entries.length}/30 days posted)`
              : `জমাকৃত ঘণ্টা (৩০ দিনের মধ্যে ${translateDigits(entries.length, 'bn')} দিন পোস্ট করা হয়েছে)`}
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              id="clear-all-btn"
              onClick={handleClearAll}
              className="px-3 py-2 border border-rose-100 text-rose-600 hover:bg-rose-50 active:scale-95 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {language === 'en' ? 'Clear Sheet' : 'শিট খালি করুন'}
            </button>
            <button
              id="download-timesheet-pdf"
              onClick={() => generateTimesheetReportPDF(entries)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              <FileDown className="w-4 h-4" />
              {language === 'en' ? 'Download Sheet PDF' : 'শিট PDF ডাউনলোড'}
            </button>
          </div>
        )}
      </div>

      {/* Warning banner when approaching 30 limit */}
      {entries.length >= 30 && (
        <div className="mb-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2 animate-pulse">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            {language === 'en'
              ? '⚠️ You have reached the 30-day posting capacity. Clear the sheet to start a new month.'
              : '⚠️ আপনি ৩০ দিনের সর্বোচ্চ পোস্ট সীমাতে পৌঁছে গেছেন। নতুন মাস শুরু করতে শিটটি খালি করুন।'}
          </span>
        </div>
      )}

      {/* Sheet Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-100">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
              <th className="py-3 px-3 sm:px-4">{language === 'en' ? '📅 Date' : '📅 তারিখ'}</th>
              <th className="py-3 px-3 sm:px-4">{language === 'en' ? '🟢 Start Time' : '🟢 শুরুর সময়'}</th>
              <th className="py-3 px-3 sm:px-4">{language === 'en' ? '🔴 End Time' : '🔴 শেষের সময়'}</th>
              <th className="py-3 px-3 sm:px-4">{language === 'en' ? '☕ Break Time' : '☕ বিরতি'}</th>
              <th className="py-3 px-3 sm:px-4 font-bold text-slate-800">{language === 'en' ? '✅ Net Time' : '✅ নিট সময়'}</th>
              <th className="py-3 px-3 text-right w-28">{language === 'en' ? 'Actions' : 'অ্যাকশন'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            <AnimatePresence initial={false}>
              {sortedEntries.map((e) => (
                <motion.tr
                  key={e.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  {/* Date Column */}
                  <td className="py-3 px-3 sm:px-4 font-medium whitespace-nowrap">
                    {formatDateFriendly(e.date, language).split(',')[1] || formatDateFriendly(e.date, language)}
                  </td>
                  
                  {/* Start Column */}
                  <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                    {formatTime12(e.startTime, language)}
                  </td>
                  
                  {/* End Column */}
                  <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                    {formatTime12(e.endTime, language)}
                  </td>
                  
                  {/* Break Column */}
                  <td className="py-3 px-3 sm:px-4 text-amber-700 font-semibold whitespace-nowrap">
                    {translateDigits(minutesToTime(e.totalBreakMinutes), language)}
                  </td>
                  
                  {/* Net Column */}
                  <td className="py-3 px-3 sm:px-4 font-bold text-emerald-600 whitespace-nowrap">
                    {translateDigits(minutesToTime(e.netMinutes), language)}
                  </td>

                  {/* Actions Column */}
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* Individual Day Download PDF */}
                      <button
                        type="button"
                        onClick={() => generateTimeReportPDF(e)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                        title={language === 'en' ? 'Download PDF' : 'পিডিএফ ডাউনলোড'}
                      >
                        <FileDown className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit Entry */}
                      <button
                        type="button"
                        onClick={() => onEdit(e)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        title={language === 'en' ? 'Edit Entry' : 'এডিট করুন'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Action */}
                      <button
                        type="button"
                        onClick={() => handleDelete(e.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        title={language === 'en' ? 'Delete Entry' : 'মুছে ফেলুন'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>

            {/* Empty State */}
            {entries.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <Calendar className="w-8 h-8 text-slate-300" />
                    <span className="text-xs">
                      {language === 'en'
                        ? 'Your 30-day timesheet is empty. Please enter your working hours above and post them!'
                        : 'আপনার ৩০ দিনের কাজের শিটটি খালি। অনুগ্রহ করে ওপরে আপনার কাজের সময় হিসাব করে পোস্ট করুন!'}
                    </span>
                  </div>
                </td>
              </tr>
            )}

            {/* GRAND TOTAL SUM ROW */}
            {entries.length > 0 && (
              <tr className="bg-slate-900 text-white font-extrabold border-t-2 border-slate-800">
                <td colSpan={4} className="py-4 px-3 sm:px-4 text-left uppercase tracking-wider text-[11px] sm:text-xs">
                  {language === 'en' ? '🏁 Total Time Accumulated (30 Days)' : '🏁 ৩০ দিনের মোট জমাকৃত সময়'}
                </td>
                <td colSpan={2} className="py-4 px-3 sm:px-4 text-left text-sm sm:text-base text-emerald-400">
                  {translateDigits(minutesToTime(totalNetMinutes), language)}
                  <span className="block text-[10px] text-slate-300 font-normal mt-0.5">
                    {formatMinutesFriendly(totalNetMinutes, language)}
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {entries.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-400">
          <span>
            {language === 'en'
              ? '💡 Tip: You can download a perfectly styled, professional A4 Timesheet PDF anytime!'
              : '💡 পরামর্শ: আপনি যেকোনো সময় চমৎকারভাবে সাজানো এ৪ সাইজের প্রফেশনাল টাইমসশিট PDF ডাউনলোড করতে পারেন!'}
          </span>
          <span className="font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            {language === 'en' ? `${entries.length} postings` : `${translateDigits(entries.length, 'bn')} টি এন্ট্রি`}
          </span>
        </div>
      )}
    </div>
  );
}
