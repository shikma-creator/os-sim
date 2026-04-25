'use client';

import { useState } from 'react';

interface Props {
  onSave: (key: string) => void;
}

export default function ApiKeyModal({ onSave }: Props) {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!key.trim().startsWith('sk-')) {
      setError('מפתח API חייב להתחיל ב-sk-');
      return;
    }
    onSave(key.trim());
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-right">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">הגדרת מפתח API</h2>
        <p className="text-gray-500 mb-6 text-sm leading-relaxed">
          כדי להפעיל את הסימולציה, יש להזין מפתח API של Anthropic.
          המפתח נשמר מקומית בדפדפן בלבד ואינו נשלח לשרת חיצוני.
        </p>
        <input
          type="password"
          value={key}
          onChange={(e) => { setKey(e.target.value); setError(''); }}
          placeholder="sk-ant-..."
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-left font-mono text-sm focus:outline-none focus:border-blue-400 mb-3"
          dir="ltr"
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
        <button
          onClick={handleSubmit}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          שמור והמשך
        </button>
        <p className="text-xs text-gray-400 mt-4 text-center">
          ניתן לקבל מפתח API בכתובת console.anthropic.com
        </p>
      </div>
    </div>
  );
}
