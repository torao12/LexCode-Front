/*
 * Tipos y llamadas de la parte B del backend (contenido, evaluación, progreso,
 * grupos, constancias y dashboards). Las formas siguen las respuestas reales de la API.
 */
import { api } from './api';

export type Area = 'ethics' | 'legislation' | 'cybersecurity';
export type ModuleStatus = 'locked' | 'available' | 'in_progress' | 'completed';
export type Activity = 'quiz' | 'dilemma' | 'memory_match' | 'fill_blank';

export const AREA_LABELS: Record<Area, string> = {
  ethics: 'Ética',
  legislation: 'Legislación',
  cybersecurity: 'Ciberseguridad',
};

// ── Contenido ────────────────────────────────────────────────────────────────

export interface PathModule {
  id: string;
  title: string;
  standard: string | null;
  interaction_type: string;
  xp_reward: number;
  status: ModuleStatus;
  percent: number;
  unlocked: boolean;
}

export interface LearningPath {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  area: Area;
  modules: PathModule[];
  completed: number;
  total: number;
}

export interface DilemmaSummary {
  id: string;
  number: number;
  title: string;
  category: string | null;
  subtitle: string | null;
  scenario: string;
  law_quote: string | null;
  status: 'active' | 'locked' | 'completed';
}

export interface DilemmaOption {
  id: string;
  label: string;
  body: string;
}

export interface DilemmaDetail extends DilemmaSummary {
  module_id: string | null;
  is_weekly: boolean;
  options: DilemmaOption[];
  legal_reference: { law: string; article: string | null; summary: string | null; official_url: string | null } | null;
}

export interface QuizSummary {
  id: string;
  title: string;
  description: string | null;
  area: Area | null;
  time_limit_seconds: number | null;
  max_attempts: number;
  group_id?: string | null;
  due_at?: string | null;
  is_published?: boolean;
}

export interface QuizQuestion {
  id: string;
  type: 'multiple_choice' | 'true_false';
  prompt: string;
  options: DilemmaOption[];
  xp_correct: number;
  xp_wrong: number;
}

export interface QuizDetail extends QuizSummary {
  questions: QuizQuestion[];
}

export interface GameModule {
  id: string;
  title: string;
  standard: string | null;
  xp_reward: number;
  completed: boolean;
  unlocked: boolean;
}

export interface Activities {
  audit: QuizSummary[];
  memoryMatch: GameModule[];
  fillBlank: GameModule[];
}

export interface MemoryBoard {
  module: { id: string; title: string; standard: string | null; xp_reward: number };
  total: number;
  concepts: { id: string; text: string }[];
  definitions: { id: string; text: string }[];
}

export interface FillBlankBoard {
  module: { id: string; title: string; standard: string | null; xp_reward: number };
  total: number;
  items: { id: string; rule_title: string; prefix: string; suffix: string; options: string[] }[];
}

// ── Intentos ─────────────────────────────────────────────────────────────────

export interface AttemptStart {
  attempt: { id: string; activity: Activity; attemptNumber: number };
  answered: { questionId?: string; itemId?: string }[];
  total: number;
  timer: { perQuestionSeconds: number | null; untimed: boolean };
  isOpen: boolean;
  resumed: boolean;
}

export interface DilemmaAnswer {
  isCorrect: boolean;
  xpDelta: number;
  feedbackTitle: string;
  feedbackText: string;
  expectedLabel: string;
  sanction: string | null;
}

export interface QuizAnswer {
  isCorrect: boolean;
  xpDelta: number;
  timedOut: boolean;
  explanation: string;
  correctLabel: string;
}

export interface FinishResult {
  score: number;
  correct: number;
  total: number;
  xpEarned: number;
  xpTotal: number;
  level: number;
  currentStreak: number;
  newBadges: { code: string; title: string; variant: string }[];
  certificateFolio: string | null;
}

export const startAttempt = (activity: Activity, targetId: string) =>
  api<AttemptStart>('/attempts', { method: 'POST', body: { activity, targetId } });

export const sendAnswer = <T>(attemptId: string, body: Record<string, unknown>) =>
  api<T>(`/attempts/${attemptId}/answers`, { method: 'POST', body });

export const finishAttempt = (attemptId: string) =>
  api<FinishResult>(`/attempts/${attemptId}/finish`, { method: 'POST', body: {} });

// ── Progreso, gamificación y constancias ─────────────────────────────────────

export interface StudentDashboard {
  xp: { level: number; total: number; levelTitle: string; levelMinXp: number; nextLevelXp: number | null };
  streak: { current: number; longest: number };
  missions: { total: number; completed: number };
  paths: { id: string; area: Area; slug: string; title: string; total: number; completed: number }[];
  recentBadges: { code: string; title: string; variant: string; earnedAt?: string }[];
  recentActivity: { activity: Activity; title: string; score: number | null; xp: number; finishedAt: string }[];
  recommendedDilemma: { id: string; title: string; number: number; category: string | null; subtitle: string | null } | null;
}

export interface BadgeInfo {
  code: string;
  title: string;
  description: string;
  variant: string;
  requirement: string;
  earned: boolean;
  earnedAt: string | null;
}

export interface Certificate {
  id: string;
  folio: string;
  holderName: string;
  pathTitle: string;
  finalScore: number;
  issuedAt: string;
  revoked: boolean;
}

export interface TeacherComment {
  id: string;
  body: string;
  created_at: string;
  teacher?: { full_name: string } | null;
}

// ── Grupos y docente ─────────────────────────────────────────────────────────

export interface Group {
  id: string;
  name: string;
  subject: string | null;
  term: string | null;
  invite_code?: string;
  is_active: boolean;
  student_count?: number;
}

export interface GroupStudent {
  student_id: string;
  full_name: string;
  student_number: string | null;
  xp_total: number;
  level: number;
  status: string;
  average_score: number | null;
  modules_completed: number;
  current_module: string | null;
  last_activity_at: string | null;
}

export interface TeacherDashboard {
  groups: { id: string; name: string; subject: string | null; isActive: boolean }[];
  studentCount: number;
  publishedModules: number;
  groupAverage: { current: number | null; previous: number | null; delta: number | null };
  pendingReview: number;
  students: {
    groupId: string;
    groupName: string;
    studentId: string;
    fullName: string;
    studentNumber: string | null;
    xpTotal: number;
    level: number;
    averageScore: number | null;
    modulesCompleted: number;
    currentModule: string | null;
  }[];
  progressChart: { moduleId: string; moduleTitle: string; pathTitle: string; started: number; completed: number }[];
  recentSubmissions: { attemptId: string; fullName: string; activity: Activity; activityTitle: string; score: number | null; finishedAt: string }[];
}

export const ACTIVITY_LABELS: Record<Activity, string> = {
  quiz: 'Quiz',
  dilemma: 'Dilema',
  memory_match: 'Memorama',
  fill_blank: 'Completa la frase',
};

/** "Hace 5 min", "Hace 2 h", "Hace 3 días". */
export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'Hace un momento';
  if (s < 3600) return `Hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `Hace ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  return `Hace ${d} ${d === 1 ? 'día' : 'días'}`;
}

/** Milisegundos transcurridos desde una marca de `performance.now()` (para el tiempo de respuesta). */
export const elapsedMs = (since: number) => Math.round(performance.now() - since);
