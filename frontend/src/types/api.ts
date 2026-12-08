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
  id?: number;
  name: string;
  display_name?: string;
  is_active?: boolean;
  enabled?: boolean;
  exam_date?: string;
  remaining_days?: number;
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

export interface ExamGenerateResp {
  paper_id: string;
  subject?: string;
  duration_minutes?: number;
  questions: Question[];
  resumed?: boolean;
  answers?: Record<string, string>;
  flagged_map?: Record<string, boolean>;
  current_index?: number;
  remaining_seconds?: number;
  elapsed_seconds?: number;
}

export interface ExamReviewItem {
  index: number;
  question: Question;
  user_answer: string;
  is_correct: boolean;
  is_answered: boolean;
}

export interface ExamResultResp {
  record_id: number;
  score: number;
  total: number;
  is_pass: boolean;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  duration_seconds: number;
  domain_stats: DomainStat[];
  wrong_questions: Question[];
  review_items: ExamReviewItem[];
}

export interface CaseBlank {
  index: number;
  prompt: string;
  answers: string[];
  explanation: string;
  score: number;
}

export interface AfternoonSubQuestion {
  sub_index: number;
  title: string;
  type: 'fill' | 'choice' | 'essay' | string;
  question: string;
  blanks: CaseBlank[];
  explanation: string;
}

export interface AfternoonCase {
  id: string;
  year: string;
  paper_number: number;
  category: string;
  title: string;
  background: string;
  topology_text: string;
  questions: AfternoonSubQuestion[];
  total_score: number;
}

export interface BlankScoreDetail {
  blank_key: string;
  blank_index: number;
  user_answer: string;
  standard_ans: string[];
  is_correct: boolean;
  score: number;
  max_score: number;
  explanation: string;
}

export interface CaseSubmitResp {
  case_id: string;
  total_score: number;
  earned_score: number;
  pass_rate: number;
  blank_details: BlankScoreDetail[];
  overall_analysis: string;
}

export interface CaseCheckSubQResp {
  case_id: string;
  sub_index: number;
  earned_score: number;
  total_score: number;
  blank_details: BlankScoreDetail[];
}

export interface LabCheckpoint {
  id: string;
  title: string;
  command_hint: string;
  target_key: string;
}

export interface LabScenario {
  id: string;
  title: string;
  category: string;
  difficulty: number;
  exam_points: string;
  description: string;
  topology_text: string;
  device_name: string;
  checkpoints: LabCheckpoint[];
  reference_solution: string[];
  exam_analysis: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  description: string;
  key_formula: string;
  content: string;
  related_domain: string;
  related_lab_id?: string;
  variant_type?: string;
}

export interface EnglishTerm {
  term?: string;
  word?: string;
  abbr?: string;
  chinese?: string;
  meaning?: string;
  category?: string;
  example?: string;
  note?: string;
}

export interface SubnetCalcResult {
  ip: string;
  prefix: number;
  mask: string;
  block_size: number;
  network_address: string;
  broadcast_address: string;
  first_usable_host: string;
  last_usable_host: string;
  total_hosts: number;
  usable_hosts: number;
  step_by_step_tips: string[];
}

export interface BitWeightItem {
  bit_value: number;
  is_set: boolean;
}

export interface NumberBaseResult {
  decimal: number;
  binary: string;
  hex: string;
  explanation: string;
  breakdown_8421: BitWeightItem[];
}

export interface LeaderboardUser {
  rank: number;
  user_id: number;
  username: string;
  total_answered: number;
  correct_count: number;
  accuracy: number;
  best_exam_score: number;
  streak_days: number;
  power_score: number;
  is_current_user: boolean;
}

export interface LeaderboardResp {
  total_users: number;
  my_rank: number;
  rankings: LeaderboardUser[];
}

export interface UserMemory {
  id: number;
  category: string;
  domain: string;
  summary: string;
  source_ref?: string;
  weight?: number;
  updated_at?: string;
}

export interface AISettingsResp {
  base_url: string;
  model: string;
  provider: string;
  has_key: boolean;
  masked_key: string;
}
