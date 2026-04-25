'use client';

import { useState } from 'react';
import { StudentInfo } from '@/lib/storage';

interface Props {
  onSave: (info: StudentInfo) => void;
}

export default function OnboardingModal({ onSave }: Props) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('נא להזין שם פרטי');
      return;
    }
    if (!gender) {
      setError('נא לבחור מגדר');
      return;
    }
    onSave({ name: name.trim(), gender });
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-900/80 to-slate-900/80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-right">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎓</div>
          <h2 className="text-2xl font-bold text-gray-800">ברוכ/ה הבא/ה</h2>
          <p className="text-gray-500 text-sm mt-1">תרגול מיומנויות שיח — נא להזין פרטים להתחלה</p>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">שם פרטי</label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="הקלד/י את שמך"
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 transition-colors"
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            autoFocus
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">מגדר</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setGender('female'); setError(''); }}
              className={`py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                gender === 'female'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-blue-300'
              }`}
            >
              נקבה
            </button>
            <button
              onClick={() => { setGender('male'); setError(''); }}
              className={`py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                gender === 'male'
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-blue-300'
              }`}
            >
              זכר
            </button>
          </div>
        </div>

        {error && (
          <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-colors text-base shadow-md"
        >
          התחל/י לתרגל
        </button>

        <p className="text-xs text-gray-400 mt-4 text-center">
          הפרטים נשמרים מקומית בדפדפן בלבד
        </p>
      </div>
    </div>
  );
}
