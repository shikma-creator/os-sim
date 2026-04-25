'use client';

import { FeedbackResult } from '@/lib/types';

interface Props {
  feedback: FeedbackResult;
  patientName: string;
  onClose: () => void;
  onNewSession: () => void;
}

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 8 ? 'bg-green-500' : score >= 5 ? 'bg-yellow-500' : 'bg-red-400';
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all`}
          style={{ width: `${score * 10}%` }}
        />
      </div>
      <span className="text-sm font-semibold text-gray-600 w-6">{score}</span>
    </div>
  );
}

export default function FeedbackPanel({ feedback, patientName, onClose, onNewSession }: Props) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-start justify-center z-50 overflow-y-auto p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 text-right">
        <div className="bg-gradient-to-l from-blue-600 to-blue-800 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold">משוב על הפגישה</h2>
          <p className="text-blue-200 mt-1">שיחה עם {patientName}</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Overall */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <h3 className="font-bold text-blue-800 mb-2">סיכום כללי</h3>
            <p className="text-gray-700 leading-relaxed">{feedback.overall}</p>
          </div>

          {/* Encouragement */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <span className="text-2xl">⭐</span>
            <p className="text-green-800 font-semibold mt-1">{feedback.encouragement}</p>
          </div>

          {/* Strengths */}
          {feedback.strengths?.length > 0 && (
            <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span className="text-green-500">✓</span> חוזקות שהפגנת
              </h3>
              <ul className="space-y-2">
                {feedback.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">•</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improvements */}
          {feedback.improvements?.length > 0 && (
            <div>
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <span className="text-amber-500">→</span> הצעות לשיפור
              </h3>
              <ul className="space-y-2">
                {feedback.improvements.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700">
                    <span className="text-amber-500 mt-0.5 flex-shrink-0">•</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills Analysis */}
          <div>
            <h3 className="font-bold text-gray-800 mb-4">ניתוח מיומנויות</h3>
            <div className="space-y-4">
              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-500">ציון</span>
                  <h4 className="font-semibold text-gray-800">אימות רגשי (Validation)</h4>
                </div>
                <ScoreBar score={feedback.skillsAnalysis.validation.score} />
                <p className="text-sm text-gray-600 mt-2">{feedback.skillsAnalysis.validation.comment}</p>
                {feedback.skillsAnalysis.validation.examples?.map((ex, i) => (
                  <blockquote key={i} className="border-r-4 border-blue-300 pr-3 mt-2 text-sm text-gray-500 italic">
                    "{ex}"
                  </blockquote>
                ))}
              </div>

              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-500">ציון</span>
                  <h4 className="font-semibold text-gray-800">רפלקציה</h4>
                </div>
                <ScoreBar score={feedback.skillsAnalysis.reflection.score} />
                <p className="text-sm text-gray-600 mt-2">{feedback.skillsAnalysis.reflection.comment}</p>
                {feedback.skillsAnalysis.reflection.examples?.map((ex, i) => (
                  <blockquote key={i} className="border-r-4 border-blue-300 pr-3 mt-2 text-sm text-gray-500 italic">
                    "{ex}"
                  </blockquote>
                ))}
              </div>

              <div className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-500">ציון</span>
                  <h4 className="font-semibold text-gray-800">שאלות פתוחות</h4>
                </div>
                <ScoreBar score={feedback.skillsAnalysis.openQuestions.score} />
                <p className="text-sm text-gray-600 mt-2">{feedback.skillsAnalysis.openQuestions.comment}</p>
                {feedback.skillsAnalysis.openQuestions.examples?.map((ex, i) => (
                  <blockquote key={i} className="border-r-4 border-blue-300 pr-3 mt-2 text-sm text-gray-500 italic">
                    "{ex}"
                  </blockquote>
                ))}
              </div>

              <div className="flex gap-3">
                <div className="flex-1 border border-gray-100 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-1">שאלות סגורות</h4>
                  <p className="text-3xl font-bold text-gray-400">{feedback.skillsAnalysis.closedQuestions.count}</p>
                  <p className="text-xs text-gray-400 mt-1">עדיף להמעיט</p>
                </div>
                <div className="flex-1 border border-gray-100 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-1">שאלות הבהרה</h4>
                  <p className="text-3xl font-bold text-blue-400">{feedback.skillsAnalysis.clarification.count}</p>
                  <p className="text-xs text-gray-400 mt-1">שימוש מאוזן</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 flex gap-3 flex-row-reverse">
          <button
            onClick={onNewSession}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            בחר מטופל חדש
          </button>
          <button
            onClick={onClose}
            className="flex-1 border-2 border-gray-200 hover:border-gray-300 text-gray-600 font-semibold py-3 rounded-xl transition-colors"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
}
