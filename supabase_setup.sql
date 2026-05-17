-- =====================================================
-- Streak Supabase DB 설정 SQL
-- Supabase 대시보드 > SQL Editor 에 붙여넣고 실행
-- =====================================================

-- 1. 과목 테이블
create table if not exists subjects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  name        text not null,
  textbook_title text,
  pdf_text    text,
  exam_date   date,
  created_at  timestamptz default now()
);

-- 2. 수준 평가 결과 테이블
create table if not exists assessment_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  subject_id  uuid references subjects(id),
  level       text check (level in ('beginner','intermediate','advanced')),
  score       int,
  summary     text,
  created_at  timestamptz default now()
);

-- 3. 학습 계획 테이블
create table if not exists study_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  weeks       jsonb not null,
  created_at  timestamptz default now()
);

-- =====================================================
-- RLS (Row Level Security) 설정
-- =====================================================

alter table subjects enable row level security;
alter table assessment_results enable row level security;
alter table study_plans enable row level security;

-- 재실행 가능하도록 기존 정책 제거
drop policy if exists "사용자는 자신의 과목만 조회" on subjects;
drop policy if exists "사용자는 자신의 과목만 삽입" on subjects;
drop policy if exists "사용자는 자신의 과목만 수정" on subjects;
drop policy if exists "사용자는 자신의 과목만 삭제" on subjects;
drop policy if exists "사용자는 자신의 평가만 조회" on assessment_results;
drop policy if exists "사용자는 자신의 평가만 삽입" on assessment_results;
drop policy if exists "사용자는 자신의 계획만 조회" on study_plans;
drop policy if exists "사용자는 자신의 계획만 삽입" on study_plans;
drop policy if exists "사용자는 자신의 계획만 수정" on study_plans;

-- subjects 정책
create policy "사용자는 자신의 과목만 조회" on subjects
  for select using (auth.uid() = user_id);

create policy "사용자는 자신의 과목만 삽입" on subjects
  for insert with check (auth.uid() = user_id);

create policy "사용자는 자신의 과목만 수정" on subjects
  for update using (auth.uid() = user_id);

create policy "사용자는 자신의 과목만 삭제" on subjects
  for delete using (auth.uid() = user_id);

-- assessment_results 정책
create policy "사용자는 자신의 평가만 조회" on assessment_results
  for select using (auth.uid() = user_id);

create policy "사용자는 자신의 평가만 삽입" on assessment_results
  for insert with check (auth.uid() = user_id);

-- study_plans 정책
create policy "사용자는 자신의 계획만 조회" on study_plans
  for select using (auth.uid() = user_id);

create policy "사용자는 자신의 계획만 삽입" on study_plans
  for insert with check (auth.uid() = user_id);

create policy "사용자는 자신의 계획만 수정" on study_plans
  for update using (auth.uid() = user_id);

-- =====================================================
-- v2 추가 테이블
-- =====================================================

-- 4. 사용자 프로필 테이블
create table if not exists user_profiles (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid references auth.users not null unique,
  user_type            text check (user_type in ('middle_school','high_school','university','hobby')) default 'high_school',
  study_mode           text check (study_mode in ('daily','exam')) default 'daily',
  show_review_on_start boolean default false,
  onboarding_done      boolean default false,
  daily_goal_minutes   int default 60,
  created_at           timestamptz default now(),
  updated_at           timestamptz default now()
);

-- 5. 공부 세션 테이블
create table if not exists study_sessions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references auth.users not null,
  subject_id       uuid references subjects(id),
  started_at       timestamptz not null,
  ended_at         timestamptz,
  duration_seconds int,
  date             date not null default current_date,
  created_at       timestamptz default now()
);

-- 6. 일일 퀘스트 테이블
create table if not exists daily_quests (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users not null,
  date              date not null default current_date,
  target_minutes    int default 60,
  completed_minutes int default 0,
  quest_done        boolean default false,
  created_at        timestamptz default now(),
  unique(user_id, date)
);

-- RLS 활성화
alter table user_profiles enable row level security;
alter table study_sessions enable row level security;
alter table daily_quests   enable row level security;

-- 정책 초기화 (재실행 가능)
drop policy if exists "사용자는 자신의 프로필만 조회" on user_profiles;
drop policy if exists "사용자는 자신의 프로필만 삽입" on user_profiles;
drop policy if exists "사용자는 자신의 프로필만 수정" on user_profiles;
drop policy if exists "사용자는 자신의 세션만 조회"   on study_sessions;
drop policy if exists "사용자는 자신의 세션만 삽입"   on study_sessions;
drop policy if exists "사용자는 자신의 세션만 수정"   on study_sessions;
drop policy if exists "사용자는 자신의 퀘스트만 조회" on daily_quests;
drop policy if exists "사용자는 자신의 퀘스트만 삽입" on daily_quests;
drop policy if exists "사용자는 자신의 퀘스트만 수정" on daily_quests;

-- user_profiles 정책
create policy "사용자는 자신의 프로필만 조회" on user_profiles
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 프로필만 삽입" on user_profiles
  for insert with check (auth.uid() = user_id);
create policy "사용자는 자신의 프로필만 수정" on user_profiles
  for update using (auth.uid() = user_id);

-- study_sessions 정책
create policy "사용자는 자신의 세션만 조회" on study_sessions
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 세션만 삽입" on study_sessions
  for insert with check (auth.uid() = user_id);
create policy "사용자는 자신의 세션만 수정" on study_sessions
  for update using (auth.uid() = user_id);

-- daily_quests 정책
create policy "사용자는 자신의 퀘스트만 조회" on daily_quests
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 퀘스트만 삽입" on daily_quests
  for insert with check (auth.uid() = user_id);
create policy "사용자는 자신의 퀘스트만 수정" on daily_quests
  for update using (auth.uid() = user_id);

-- =====================================================
-- v3 PDF 학습량 자동 기록
-- =====================================================

-- study_sessions에 자동 기록 메타데이터 추가
alter table study_sessions
  add column if not exists source text default 'timer',
  add column if not exists notes text,
  add column if not exists metadata jsonb;

-- 7. PDF 버전 테이블
create table if not exists pdf_versions (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users not null,
  subject_id        uuid references subjects(id) not null,
  file_name         text not null,
  version_label     text default 'uploaded',
  page_count        int default 0,
  text_content      text,
  text_hash         text,
  changed_pages     jsonb default '[]'::jsonb,
  added_text_length int default 0,
  created_at        timestamptz default now()
);

alter table pdf_versions enable row level security;

drop policy if exists "사용자는 자신의 PDF 버전만 조회" on pdf_versions;
drop policy if exists "사용자는 자신의 PDF 버전만 삽입" on pdf_versions;

create policy "사용자는 자신의 PDF 버전만 조회" on pdf_versions
  for select using (auth.uid() = user_id);

create policy "사용자는 자신의 PDF 버전만 삽입" on pdf_versions
  for insert with check (auth.uid() = user_id);

-- =====================================================
-- v2.1.0 학교·수능 연동
-- =====================================================

alter table user_profiles
  add column if not exists birth_date date,
  add column if not exists school_name text,
  add column if not exists school_code text,
  add column if not exists education_office_code text,
  add column if not exists grade_level int,
  add column if not exists curriculum_version text check (curriculum_version in ('2022','pre_2022')),
  add column if not exists study_goal text check (study_goal in ('daily','exam','csat')) default 'daily',
  drop constraint if exists user_profiles_study_mode_check;

alter table user_profiles
  add constraint user_profiles_study_mode_check
  check (study_mode in ('daily','exam','csat'));

create table if not exists school_events (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references auth.users not null,
  school_code           text not null,
  education_office_code text not null,
  event_date            date not null,
  event_name            text not null,
  event_type            text default 'school',
  raw                   jsonb,
  created_at            timestamptz default now(),
  unique(user_id, school_code, event_date, event_name)
);

create table if not exists school_meals (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references auth.users not null,
  school_code           text not null,
  education_office_code text not null,
  meal_date             date not null,
  meal_name             text,
  dishes                text,
  calories              text,
  nutrients             text,
  raw                   jsonb,
  created_at            timestamptz default now(),
  unique(user_id, school_code, meal_date, meal_name)
);

create table if not exists mock_exam_events (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users not null,
  exam_name  text not null,
  exam_date  date not null,
  exam_type  text check (exam_type in ('school_mock','kice_mock','csat')) default 'school_mock',
  grade      int,
  created_at timestamptz default now(),
  unique(user_id, exam_name, exam_date)
);

create table if not exists mock_exam_grade_cuts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  exam_id     uuid references mock_exam_events(id),
  subject     text not null,
  grade       int not null,
  cut_score   int,
  score_type  text default 'standard',
  source      text,
  created_at  timestamptz default now()
);

alter table school_events enable row level security;
alter table school_meals enable row level security;
alter table mock_exam_events enable row level security;
alter table mock_exam_grade_cuts enable row level security;

drop policy if exists "사용자는 자신의 학교 일정만 조회" on school_events;
drop policy if exists "사용자는 자신의 학교 일정만 삽입" on school_events;
drop policy if exists "사용자는 자신의 급식만 조회" on school_meals;
drop policy if exists "사용자는 자신의 급식만 삽입" on school_meals;
drop policy if exists "사용자는 자신의 모의고사만 조회" on mock_exam_events;
drop policy if exists "사용자는 자신의 모의고사만 삽입" on mock_exam_events;
drop policy if exists "사용자는 자신의 등급컷만 조회" on mock_exam_grade_cuts;
drop policy if exists "사용자는 자신의 등급컷만 삽입" on mock_exam_grade_cuts;

create policy "사용자는 자신의 학교 일정만 조회" on school_events
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 학교 일정만 삽입" on school_events
  for insert with check (auth.uid() = user_id);

create policy "사용자는 자신의 급식만 조회" on school_meals
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 급식만 삽입" on school_meals
  for insert with check (auth.uid() = user_id);

create policy "사용자는 자신의 모의고사만 조회" on mock_exam_events
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 모의고사만 삽입" on mock_exam_events
  for insert with check (auth.uid() = user_id);

create policy "사용자는 자신의 등급컷만 조회" on mock_exam_grade_cuts
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 등급컷만 삽입" on mock_exam_grade_cuts
  for insert with check (auth.uid() = user_id);

-- =====================================================
-- v2.2.0 진로·진학 추천
-- =====================================================

create table if not exists admission_profiles (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references auth.users not null unique,
  school_type        text check (school_type in ('general','autonomous_private','autonomous_public','science','science_focus')) default 'general',
  target_track       text check (target_track in ('humanities','natural','medical','engineering','arts','undecided')) default 'undecided',
  target_career      text,
  preferred_region   text,
  converted_grade    numeric(3,2),
  adjusted_grade     numeric(3,2),
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

create table if not exists grade_records (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid references auth.users not null,
  subject_name    text not null,
  semester        text default '전체',
  grade_system    text check (grade_system in ('five','nine')) default 'five',
  grade_value     numeric(3,1) not null,
  credit_units    numeric(3,1) default 1,
  created_at      timestamptz default now()
);

create table if not exists admission_recommendations (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references auth.users not null,
  input_summary      jsonb not null,
  results            jsonb not null,
  source_summary     jsonb default '[]'::jsonb,
  created_at         timestamptz default now()
);

alter table admission_profiles enable row level security;
alter table grade_records enable row level security;
alter table admission_recommendations enable row level security;

drop policy if exists "사용자는 자신의 진학 프로필만 조회" on admission_profiles;
drop policy if exists "사용자는 자신의 진학 프로필만 삽입" on admission_profiles;
drop policy if exists "사용자는 자신의 진학 프로필만 수정" on admission_profiles;
drop policy if exists "사용자는 자신의 내신만 조회" on grade_records;
drop policy if exists "사용자는 자신의 내신만 삽입" on grade_records;
drop policy if exists "사용자는 자신의 내신만 삭제" on grade_records;
drop policy if exists "사용자는 자신의 진학 추천만 조회" on admission_recommendations;
drop policy if exists "사용자는 자신의 진학 추천만 삽입" on admission_recommendations;

create policy "사용자는 자신의 진학 프로필만 조회" on admission_profiles
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 진학 프로필만 삽입" on admission_profiles
  for insert with check (auth.uid() = user_id);
create policy "사용자는 자신의 진학 프로필만 수정" on admission_profiles
  for update using (auth.uid() = user_id);

create policy "사용자는 자신의 내신만 조회" on grade_records
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 내신만 삽입" on grade_records
  for insert with check (auth.uid() = user_id);
create policy "사용자는 자신의 내신만 삭제" on grade_records
  for delete using (auth.uid() = user_id);

create policy "사용자는 자신의 진학 추천만 조회" on admission_recommendations
  for select using (auth.uid() = user_id);
create policy "사용자는 자신의 진학 추천만 삽입" on admission_recommendations
  for insert with check (auth.uid() = user_id);
