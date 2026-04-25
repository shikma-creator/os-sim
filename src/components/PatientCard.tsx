'use client';

import { Patient } from '@/lib/patients';

interface Props {
  patient: Patient;
  onClick: () => void;
}

const ageGroupLabel: Record<string, string> = {
  child: 'ילד',
  youth: 'נוער',
  adult: 'מבוגר',
  senior: 'קשיש',
};

export default function PatientCard({ patient, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className="group w-full bg-white border-2 border-gray-100 rounded-2xl p-6 text-right hover:border-blue-400 hover:shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <div className="flex items-start gap-4">
        <div
          className={`${patient.avatarColor} text-white text-xl font-bold w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-105 transition-transform`}
        >
          {patient.avatarInitials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="text-xl font-bold text-gray-800">{patient.name}</h3>
            <span className="text-gray-400 text-sm">גיל {patient.age}</span>
            <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
              {ageGroupLabel[patient.ageGroup]}
            </span>
          </div>
          <p className="text-blue-600 font-medium text-sm mb-2">
            פגישה {patient.sessionNumber === 1 ? 'ראשונה' : `מספר ${patient.sessionNumber}`}
          </p>
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
            {patient.referralReason}
          </p>
        </div>
        <div className="text-gray-300 group-hover:text-blue-400 transition-colors flex-shrink-0">
          <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </button>
  );
}
