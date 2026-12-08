export interface UserProfile {
  id: number;
  username: string;
  created_at?: string;
  is_admin: boolean;
  is_default_password?: boolean;
}

export interface LoginReq {
  username: string;
  password: string;
}

export interface LoginResp {
  token: string;
  username: string;
  is_default_password?: boolean;
}

export interface SubjectConfig {
  id: number;
  name: string;
  enabled: boolean;
  exam_date?: string;
}

export interface DomainStat {
  domain: string;
  bank_total: number;
  total: number;
  correct: number;
  accuracy: number; // 0-100 百分比
}

export interface DashboardStatsResp {
  streak_days: number;
  today_answered: number;
  total_answered: number;
  overall_accuracy: number; // 0-100 百分比
  wrong_book_count: number;
  total_in_bank: number;
  due_reviews_count: number;
  domain_accuracy: DomainStat[];
}

export interface ExamRecord {
  id: number;
  user_id?: number;
  subject?: string;
  score: number;
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  duration_seconds: number;
  is_pass: boolean;
  details_json?: string;
  created_at: string;
}

export interface DailyCheckinResp {
  date: string;
  checked_in: boolean;
  answered_today: number;
  target: number;
}

export interface BootstrapResp {
  profile: UserProfile;
  subjects: SubjectConfig[];
  dashboard?: DashboardStatsResp;
  exam_history?: ExamRecord[];
  afternoon_readiness?: Record<string, unknown>;
  daily_checkin?: DailyCheckinResp;
  kv_states?: Record<string, string>;
  active_exam_session?: Record<string, unknown> | null;
}

export interface UserQuestionState {
  id: number;
  user_id: number;
  question_id: number;
  wrong_count: number;
  consecutive_correct: number;
  is_in_wrong_book: boolean;
  mastery_level: number;
  ease_factor: number;
  interval_days: number;
  next_review_at?: string | null;
  last_answered_at?: string | null;
  last_result: number;
  last_answer?: string;
  note: string;
}

export interface Question {
  id: number;
  subject: string;
  domain: string;
  type: 'single' | 'multiple' | 'spell' | string;
  title: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: number;
  word_phonetic?: string;
  word_audio_text?: string;
  created_at?: string;
  updated_at?: string;
  user_state?: UserQuestionState | null;
}

export interface SubmitAnswerReq {
  question_id: number;
  user_answer: string;
  mode?: string;
  rating?: number;
}

export interface SubmitAnswerResp {
  is_correct: boolean;
  correct_answer: string;
  explanation: string;
  consecutive_correct: number;
  is_in_wrong_book: boolean;
  wrong_count: number;
  next_review_at?: string | null;
  last_answered_at?: string | null;
  last_answer?: string;
  blank_results?: boolean[];
  target_blanks?: string[];
  offline?: boolean;
}

export interface AppVersionInfo {
  app: string;
  version: string;
  build_time: string;
  git_commit: string;
  subject: string;
  status: string;
}
