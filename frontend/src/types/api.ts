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
  total: number;
  correct: number;
  accuracy: number;
  mastery?: number;
}

export interface DashboardStatsResp {
  total_answered: number;
  total_correct: number;
  overall_accuracy: number;
  wrong_count: number;
  today_answered: number;
  streak_days: number;
  domain_stats?: DomainStat[];
  recent_trend?: Array<{ date: string; count: number; accuracy: number }>;
}

export interface ExamRecord {
  id: number;
  paper_id?: string;
  paper_title: string;
  score: number;
  total_score: number;
  duration_seconds: number;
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

export interface QuestionItem {
  id: number;
  subject: string;
  domain: string;
  stem: string;
  options: Record<string, string> | string[];
  answer: string;
  explanation?: string;
  difficulty?: number;
  year?: string;
  tags?: string[];
  updated_at?: string;
}

export interface AppVersionInfo {
  app: string;
  version: string;
  build_time: string;
  git_commit: string;
  subject: string;
  status: string;
}
