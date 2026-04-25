import { Session } from './types';

const SESSIONS_KEY = 'therapeutic_sessions';
const API_KEY_KEY = 'anthropic_api_key';
const STUDENT_KEY = 'therapeutic_student_info';

export interface StudentInfo {
  name: string;
  gender: 'male' | 'female';
}

export function saveStudentInfo(info: StudentInfo): void {
  localStorage.setItem(STUDENT_KEY, JSON.stringify(info));
}

export function getStudentInfo(): StudentInfo | null {
  try {
    const data = localStorage.getItem(STUDENT_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveApiKey(key: string): void {
  localStorage.setItem(API_KEY_KEY, key);
}

export function getApiKey(): string | null {
  return localStorage.getItem(API_KEY_KEY);
}

export function getSessions(): Session[] {
  try {
    const data = localStorage.getItem(SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSession(session: Session): void {
  const sessions = getSessions();
  const idx = sessions.findIndex(
    (s) => s.patientId === session.patientId && s.startedAt === session.startedAt
  );
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.push(session);
  }
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getLastSession(patientId: string): Session | null {
  const sessions = getSessions();
  const patientSessions = sessions
    .filter((s) => s.patientId === patientId)
    .sort((a, b) => b.startedAt - a.startedAt);
  return patientSessions[0] ?? null;
}

export function createSession(patientId: string): Session {
  return {
    patientId,
    messages: [],
    startedAt: Date.now(),
  };
}
