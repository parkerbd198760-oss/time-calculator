import { Clock, Globe } from 'lucide-react';
import { Language } from '../types';
import { formatDateFriendly } from '../utils/timeUtils';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  workDate: string;
}

export default function Header({ language, setLanguage, workDate }: HeaderProps) {
  return (
    <div id="app-header-container" className="relative mb-6 pb-6 border-b border-slate-100">
      {/* Language Switcher Top Right */}
      <div className="absolute top-0 right-0 flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full p-1 shadow-xs">
        <button
          id="lang-btn-en"
          onClick={() => setLanguage('en')}
          className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-200 flex items-center gap-1 ${
            language === 'en'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe className="w-3 animate-pulse" />
          English
        </button>
        <button
          id="lang-btn-bn"
          onClick={() => setLanguage('bn')}
          className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
            language === 'bn'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          বাংলা
        </button>
      </div>

      {/* Title & Icon */}
      <div className="flex flex-col items-center text-center mt-8">
        <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl text-indigo-600 mb-4 shadow-sm animate-bounce-slow">
          <Clock className="w-8 h-8" />
        </div>
        <h1 id="app-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {language === 'en' ? '⏰ Time Calculator' : '⏰ টাইম ক্যালকুলেটর'}
        </h1>
        <p id="app-subtitle" className="text-sm text-slate-500 mt-1.5 max-w-sm">
          {language === 'en'
            ? 'Calculate precise working hours and export elegant PDF reports.'
            : 'কাজের সময় সঠিকভাবে হিসাব করুন এবং চমৎকার PDF রিপোর্ট ডাউনলোড করুন।'}
        </p>
        <div id="today-date-display" className="mt-4 px-4 py-1.5 bg-indigo-50/50 rounded-full border border-indigo-100/30 text-xs font-medium text-indigo-700">
          📅 {formatDateFriendly(workDate, language)}
        </div>
      </div>
    </div>
  );
}
