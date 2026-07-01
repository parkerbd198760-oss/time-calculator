import { FileDown, Calendar, ArrowRight, Hourglass, Percent, ShieldCheck } from 'lucide-react';
import { CalculationResult, Language } from '../types';
import { formatTime12, formatMinutesFriendly, formatDateFriendly, minutesToTime, translateDigits } from '../utils/timeUtils';
import { generateTimeReportPDF } from '../utils/pdfGenerator';
import { motion } from 'motion/react';

interface ResultCardProps {
  result: CalculationResult | null;
  language: Language;
}

export default function ResultCard({ result, language }: ResultCardProps) {
  if (!result) return null;

  const handleDownload = () => {
    generateTimeReportPDF(result);
  };

  // Convert break/gross into a percent representing break efficiency
  const breakPercentage = result.grossMinutes > 0 
    ? Math.round((result.totalBreakMinutes / result.grossMinutes) * 100) 
    : 0;

  return (
    <motion.div
      id="result-card-container"
      initial={{ opacity: 0, scale: 0.98, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="mt-6 bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 relative overflow-hidden"
    >
      {/* Dynamic Background Mesh */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Banner */}
      <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-800">
        <span className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400">
          <ShieldCheck className="w-5 h-5" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
            {language === 'en' ? 'Calculation Result' : 'হিসাবের ফলাফল'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {language === 'en' ? 'Calculated with industry standard compliance' : 'স্ট্যান্ডার্ড নিয়মে সঠিকভাবে হিসাবকৃত'}
          </p>
        </div>
      </div>

      {/* Primary KPI - Large Net Work Time Card */}
      <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl p-5 mb-5 text-center relative overflow-hidden">
        <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          ✅ {language === 'en' ? 'Billable Net Time' : '✅ নিট সময় (কাজের সময়)'}
        </span>
        <div className="text-4xl sm:text-5xl font-black mt-4 tracking-tight text-white drop-shadow-sm">
          {translateDigits(minutesToTime(result.netMinutes), language)}
        </div>
        <div className="text-sm font-semibold text-slate-300 mt-2">
          {formatMinutesFriendly(result.netMinutes, language)}
        </div>
      </div>

      {/* Metric Breakdown Grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-slate-800/40 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">
              {language === 'en' ? 'Date' : 'তারিখ'}
            </div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5 truncate max-w-[120px]">
              {formatDateFriendly(result.date, language)}
            </div>
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5">
          <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
            <Hourglass className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">
              {language === 'en' ? 'Gross Duration' : 'মোট সময়'}
            </div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              {translateDigits(minutesToTime(result.grossMinutes), language)}
            </div>
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5">
          <div className="p-2 bg-rose-500/10 text-rose-400 rounded-lg">
            ☕
          </div>
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">
              {language === 'en' ? 'Total Break' : 'মোট বিরতি'}
            </div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              {translateDigits(minutesToTime(result.totalBreakMinutes), language)}
            </div>
          </div>
        </div>

        <div className="bg-slate-800/40 border border-slate-800 p-3 rounded-xl flex items-center gap-2.5">
          <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
            <Percent className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] uppercase text-slate-400 font-bold">
              {language === 'en' ? 'Break Ratio' : 'বিরতির অনুপাত'}
            </div>
            <div className="text-xs font-semibold text-slate-100 mt-0.5">
              {translateDigits(breakPercentage, language)}% {language === 'en' ? 'of shift' : 'শিফটের'}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Chronology Timeline */}
      <div className="bg-slate-800/20 border border-slate-800/60 rounded-2xl p-4 mb-6">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
          {language === 'en' ? 'Shift Sequence' : 'শিফট সিকোয়েন্স'}
        </h4>
        <div className="flex flex-col gap-2.5 text-xs">
          <div className="flex justify-between items-center text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              {language === 'en' ? 'Start Shift' : 'শিফট শুরু'}
            </span>
            <span className="font-bold">{formatTime12(result.startTime, language)}</span>
          </div>

          {result.breaks.map((b, index) => (
            <div key={b.id} className="flex justify-between items-center text-amber-400 pl-4 border-l border-slate-800 py-0.5">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                {language === 'en' ? `Break #${index + 1}` : `বিরতি #${translateDigits(index + 1, 'bn')}`}
              </span>
              <span className="font-semibold">
                {formatTime12(b.startTime, language)} <ArrowRight className="w-3 h-3 inline mx-0.5" /> {formatTime12(b.endTime, language)}
              </span>
            </div>
          ))}

          <div className="flex justify-between items-center text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              {language === 'en' ? 'End Shift' : 'শিফট সমাপ্ত'}
            </span>
            <span className="font-bold">{formatTime12(result.endTime, language)}</span>
          </div>
        </div>
      </div>

      {/* Elegant CTA PDF Download Button */}
      <button
        id="pdfBtn"
        onClick={handleDownload}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 cursor-pointer shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-2 select-none hover:shadow-emerald-600/20 active:scale-98"
      >
        <FileDown className="w-5 h-5 animate-bounce-slow" />
        <span>
          {language === 'en' ? 'Download PDF Report' : 'PDF রিপোর্ট ডাউনলোড করুন'}
        </span>
      </button>

      {/* Quick notice */}
      <div className="text-center mt-3 text-[10px] text-slate-500">
        {language === 'en' 
          ? 'ℹ️ Report will be formatted in high-resolution A4 layout.' 
          : 'ℹ️ রিপোর্টটি হাই-রেজোলিউশন A4 লেআউটে প্রিন্ট করা হবে।'}
      </div>
    </motion.div>
  );
}
