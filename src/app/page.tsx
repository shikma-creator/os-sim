'use client';

import { useState, useEffect } from 'react';
import { patients, Patient } from '@/lib/patients';
import PatientCard from '@/components/PatientCard';
import ChatInterface from '@/components/ChatInterface';
import ApiKeyModal from '@/components/ApiKeyModal';
import OnboardingModal from '@/components/OnboardingModal';
import { getApiKey, saveApiKey, getStudentInfo, saveStudentInfo, StudentInfo } from '@/lib/storage';

export default function Home() {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null);
  const [showApiModal, setShowApiModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const key = getApiKey();
    const info = getStudentInfo();
    setApiKey(key);
    setStudentInfo(info);
    if (!info) setShowOnboarding(true);
  }, []);

  const handleOnboardingSave = (info: StudentInfo) => {
    saveStudentInfo(info);
    setStudentInfo(info);
    setShowOnboarding(false);
  };

  const handlePatientSelect = (patient: Patient) => {
    if (!apiKey) {
      setShowApiModal(true);
      return;
    }
    setSelectedPatient(patient);
  };

  const handleApiKeySave = (key: string) => {
    saveApiKey(key);
    setApiKey(key);
    setShowApiModal(false);
  };

  if (!mounted) return null;

  if (selectedPatient) {
    return (
      <ChatInterface
        patient={selectedPatient}
        onBack={() => setSelectedPatient(null)}
      />
    );
  }

  const greeting = studentInfo
    ? `שלום, ${studentInfo.name}!`
    : 'ברוכ/ה הבא/ה!';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50" dir="rtl">
      {showOnboarding && <OnboardingModal onSave={handleOnboardingSave} />}
      {showApiModal && <ApiKeyModal onSave={handleApiKeySave} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-blue-700 leading-tight">תרגול מיומנויות שיח</h1>
              <p className="text-gray-500 text-sm mt-0.5">סימולטור שיחה טיפולית לסטודנטים לעבודה סוציאלית</p>
            </div>
            <div className="flex items-center gap-2">
              {studentInfo && (
                <button
                  onClick={() => setShowOnboarding(true)}
                  className="text-xs text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 hidden sm:flex items-center gap-1"
                >
                  <span className="text-blue-500">👤</span>
                  {studentInfo.name}
                </button>
              )}
              {apiKey ? (
                <button
                  onClick={() => setShowApiModal(true)}
                  className="text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5"
                >
                  <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
                  API מחובר
                </button>
              ) : (
                <button
                  onClick={() => setShowApiModal(true)}
                  className="text-xs text-amber-600 border border-amber-200 bg-amber-50 rounded-lg px-3 py-1.5 hover:bg-amber-100 font-semibold"
                >
                  הגדר API Key
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">

        {/* Welcome */}
        <div className="bg-gradient-to-l from-blue-600 to-blue-800 text-white rounded-2xl p-6 shadow-md">
          <h2 className="text-xl font-bold mb-1">{greeting}</h2>
          <p className="text-blue-100 text-sm">
            כאן תתרגל/י שיחות טיפוליות עם מטופלים מדומים שמגיבים באופן אמיתי לאיכות התקשורת שלך.
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-2xl border-2 border-blue-100 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>📋</span> הוראות עבודה
          </h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0 text-sm">1</div>
              <div>
                <p className="font-semibold text-gray-800">בחר/י מטופל</p>
                <p className="text-sm text-gray-500 mt-0.5">קרא/י את ההקשר הטיפולי בכל כרטיס — הסיפור האישי, הסיבה לפנייה, ומספר הפגישה.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0 text-sm">2</div>
              <div>
                <p className="font-semibold text-gray-800">נהל/י שיחה</p>
                <p className="text-sm text-gray-500 mt-0.5">הקלד/י את מה שתאמר/י למטופל. המטופל מגיב באופן אמיתי — פתוח יותר לתגובות אמפתיות, וסגור יותר לשאלות שיפוטיות או סגורות.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-amber-400 text-amber-900 rounded-full flex items-center justify-center font-bold flex-shrink-0 text-sm">💡</div>
              <div>
                <p className="font-semibold text-gray-800">בקש/י הדרכה — "בקש הדרכה"</p>
                <p className="text-sm text-gray-500 mt-0.5">כפתור ה<strong>בקש הדרכה</strong> יציג רמז קליני קצר (כגון: "נסה לשקף את הרגש") מבלי לשבור את הסימולציה.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0 text-sm">📊</div>
              <div>
                <p className="font-semibold text-gray-800">קבל/י משוב — "סיים וקבל משוב"</p>
                <p className="text-sm text-gray-500 mt-0.5">לאחר 5–10 חילופים, לחץ/י <strong>סיים וקבל משוב</strong> לניתוח מפורט של המיומנויות: אימות, רפלקציה, סוגי שאלות — עם ציטוטים מהשיחה.</p>
              </div>
            </div>
          </div>

          <div className="mt-5 bg-gray-50 rounded-xl p-4 text-sm text-gray-600 border border-gray-100">
            <span className="font-semibold text-gray-700">שים/י לב לפורמט התשובות: </span>
            הטקסט המודגש הוא <strong>מה שהמטופל אומר בקול</strong>, והטקסט
            {' '}<span className="text-blue-500 italic">הכחול/נטוי בסוגריים</span>{' '}
            מייצג שפת גוף, מחשבות פנימיות ותנועות.
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-4 text-center shadow-sm">
            <span className="text-3xl block mb-2">👥</span>
            <h3 className="font-bold text-gray-700">6 מטופלים מדומים</h3>
            <p className="text-xs text-gray-400 mt-1">ילד, נוער, מבוגרים, קשיש</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 text-center shadow-sm">
            <span className="text-3xl block mb-2">🧠</span>
            <h3 className="font-bold text-gray-700">תגובה דינמית</h3>
            <p className="text-xs text-gray-400 mt-1">המטופל מגיב לאיכות השיחה שלך</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 text-center shadow-sm">
            <span className="text-3xl block mb-2">🔒</span>
            <h3 className="font-bold text-gray-700">פרטיות מלאה</h3>
            <p className="text-xs text-gray-400 mt-1">כל הנתונים נשמרים מקומית בלבד</p>
          </div>
        </div>

        {/* Patient Selection */}
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">בחר/י מטופל לתרגול</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patients.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                onClick={() => handlePatientSelect(patient)}
              />
            ))}
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-gray-400 mt-4">
        תרגול מיומנויות שיח • כל הנתונים נשמרים מקומית בלבד • לא נאסף מידע אישי
      </footer>
    </div>
  );
}
