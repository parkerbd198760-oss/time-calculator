import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { BreakItem, Language } from '../types';
import { calculateBreakDuration, formatMinutesFriendly, translateDigits } from '../utils/timeUtils';
import { motion, AnimatePresence } from 'motion/react';

interface BreakSectionProps {
  breaks: BreakItem[];
  setBreaks: (breaks: BreakItem[]) => void;
  language: Language;
}

export default function BreakSection({ breaks, setBreaks, language }: BreakSectionProps) {
  const addBreak = () => {
    const newBreak: BreakItem = {
      id: crypto.randomUUID(),
      startTime: '',
      endTime: '',
    };
    setBreaks([...breaks, newBreak]);
  };

  const updateBreak = (id: string, field: 'startTime' | 'endTime', value: string) => {
    const updated = breaks.map((b) => {
      if (b.id === id) {
        return { ...b, [field]: value };
      }
      return b;
    });
    setBreaks(updated);
  };

  const removeBreak = (id: string) => {
    setBreaks(breaks.filter((b) => b.id !== id));
  };

  const calculateTotalBreakMinutes = () => {
    return breaks.reduce((total, b) => total + calculateBreakDuration(b), 0);
  };

  const totalBreakMinutes = calculateTotalBreakMinutes();

  return (
    <div id="break-section-container" className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-amber-800 flex items-center gap-1.5">
            ☕ {language === 'en' ? 'Break Time (Rest Periods)' : '☕ বিরতি (ব্রেক টাইম)'}
          </h3>
          <p className="text-xs text-amber-600/80 mt-0.5">
            {language === 'en'
              ? 'Add lunch, tea, or other rest intervals'
              : 'দুপুরের খাবার, চা বা অন্যান্য বিশ্রামের সময় যোগ করুন'}
          </p>
        </div>
        <button
          id="add-break-btn"
          type="button"
          onClick={addBreak}
          className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          {language === 'en' ? 'Add Break' : 'ব্রেক যোগ করুন'}
        </button>
      </div>

      <div className="space-y-3" id="break-items-list">
        <AnimatePresence initial={false}>
          {breaks.map((b, index) => {
            const duration = calculateBreakDuration(b);
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col sm:flex-row gap-3 items-center bg-white p-3 border border-amber-100 rounded-xl shadow-xs relative"
              >
                {/* Break Label Badge */}
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md self-start sm:self-center">
                  {language === 'en' ? `Break ${index + 1}` : `বিরতি ${translateDigits(index + 1, 'bn')}`}
                </span>

                <div className="grid grid-cols-2 gap-3 w-full sm:flex-1">
                  {/* Break Start */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold px-1">
                      {language === 'en' ? 'Start' : 'শুরু'}
                    </span>
                    <input
                      type="time"
                      value={b.startTime}
                      onChange={(e) => updateBreak(b.id, 'startTime', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  {/* Break End */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold px-1">
                      {language === 'en' ? 'End' : 'শেষ'}
                    </span>
                    <input
                      type="time"
                      value={b.endTime}
                      onChange={(e) => updateBreak(b.id, 'endTime', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Duration Preview Badge */}
                {b.startTime && b.endTime && (
                  <div className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded-lg self-end sm:self-center">
                    ⏳ {formatMinutesFriendly(duration, language)}
                  </div>
                )}

                {/* Delete button */}
                <button
                  type="button"
                  onClick={() => removeBreak(b.id)}
                  className="p-2 text-slate-400 hover:text-rose-500 active:scale-95 hover:bg-rose-50 rounded-xl transition-all self-end sm:self-center"
                  title={language === 'en' ? 'Remove Break' : 'ব্রেকটি মুছুন'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {breaks.length === 0 && (
        <div className="text-center py-6 text-amber-700/60 text-xs flex flex-col items-center gap-1.5 border border-dashed border-amber-200 rounded-xl bg-amber-50/20">
          <HelpCircle className="w-5 h-5 text-amber-400" />
          <span>
            {language === 'en'
              ? 'No break intervals added yet.'
              : 'এখনো কোনো বিরতি যোগ করা হয়নি।'}
          </span>
        </div>
      )}

      {/* Aggregate Break Display */}
      {breaks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-amber-200/50 flex justify-between items-center text-xs font-bold text-amber-800">
          <span>{language === 'en' ? 'Total Break Time:' : 'মোট বিরতির সময়:'}</span>
          <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full text-xs">
            {formatMinutesFriendly(totalBreakMinutes, language)}
          </span>
        </div>
      )}
    </div>
  );
}
