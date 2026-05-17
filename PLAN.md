# Streak 프로토타입 계획

## 확정 조건 요약

- **AI**: Google Gemini API (gemini-2.0-flash)
- **현재 개발 모드**: Gemini API 키 발급 전까지 `USE_MOCK_AI=true`로 Mock AI 응답 사용
- **인증**: Supabase Auth + Google OAuth Provider
- **DB**: Supabase PostgreSQL
- **과목**: 수능 preset 제공 + 사용자 직접 입력 병행
- **교재**: 텍스트 입력 + PDF 업로드 둘 다 지원
- **이번 프로토타입 범위**: 기능 ① 수준 평가 + ② 학습 계획 생성 (③④⑤ 다음 이터레이션)

---

## 전체 페이지 흐름

```mermaid
flowchart LR
    landing["/\nLanding"] -->|"미로그인"| login["/login\nGoogle 로그인"]
    landing -->|"로그인됨"| assessment["/assessment\n학습 수준 평가"]
    login -->|"OAuth 성공"| assessment
    assessment --> setup["/setup\n과목·교재 설정"]
    setup --> plan["/plan\n학습 계획 뷰"]
    plan --> assessment
```

**라우트 보호**: `middleware.ts`에서 Supabase 세션 확인 → 미인증 사용자는 `/login`으로 리다이렉트

---

## 디렉토리 구조

```
siteproject/
├── middleware.ts                 ← Supabase 세션 확인, 라우트 보호
├── app/
│   ├── page.tsx                  ← Landing
│   ├── login/page.tsx            ← Google 로그인 버튼
│   ├── auth/callback/route.ts    ← Supabase OAuth 콜백 처리
│   ├── assessment/page.tsx       ← 수준 평가 (질문 → 답변 → 결과)
│   ├── setup/page.tsx            ← 과목·교재 설정
│   ├── plan/page.tsx             ← 학습 계획 캘린더
│   └── api/
│       ├── assess/questions/route.ts   ← Gemini: 질문 생성
│       ├── assess/evaluate/route.ts    ← Gemini: 수준 판정
│       ├── plan/generate/route.ts      ← Gemini: 학습 계획 생성
│       └── upload/pdf/route.ts         ← PDF 텍스트 추출
├── components/
│   ├── assessment/
│   │   ├── SubjectSelector.tsx   ← 수능 preset + 직접입력
│   │   ├── QuestionCard.tsx      ← AI 질문 표시/답변
│   │   └── LevelResult.tsx       ← 평가 결과 시각화
│   ├── plan/
│   │   ├── WeeklyCalendar.tsx    ← 주간 계획 캘린더
│   │   └── DayDetailPanel.tsx    ← 일별 상세
│   └── setup/
│       ├── TextbookInput.tsx     ← 교재명 텍스트 입력
│       └── PdfUploader.tsx       ← PDF 드래그앤드롭 업로드
├── lib/
│   ├── gemini.ts                 ← Gemini SDK 클라이언트
│   ├── supabase/
│   │   ├── client.ts             ← 브라우저용 Supabase 클라이언트
│   │   └── server.ts             ← 서버 컴포넌트/라우트용 클라이언트
│   └── constants.ts              ← 수능 과목 목록 등
└── .env.local                    ← GEMINI_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY
```

---

## 데이터 모델 (Supabase PostgreSQL)

Supabase 대시보드 SQL Editor에서 아래 테이블을 생성한다. Row Level Security(RLS)는 `auth.uid() = user_id` 조건으로 설정.

```sql
-- 과목 테이블
create table subjects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  name        text not null,
  textbook_title text,
  pdf_text    text,
  exam_date   date,
  created_at  timestamptz default now()
);

-- 수준 평가 결과 테이블
create table assessment_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  subject_id  uuid references subjects not null,
  level       text check (level in ('beginner','intermediate','advanced')),
  score       int,
  summary     text,
  created_at  timestamptz default now()
);

-- 학습 계획 테이블
create table study_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users not null,
  weeks       jsonb not null,   -- WeekPlan[] JSON
  created_at  timestamptz default now()
);
```

---

## API 라우트 설계

- `POST /api/assess/questions`
  - Body: `{ subjectName: string, level?: string }`
  - 역할: Gemini에게 해당 과목 수준 파악용 객관식/주관식 혼합 8문제 생성 요청
  - 반환: `{ questions: Question[] }`

- `POST /api/assess/evaluate`
  - Body: `{ subjectName: string, qa: { question: string, answer: string }[] }`
  - 역할: 답변 전체를 Gemini에게 전달해 수준(beginner/intermediate/advanced) + 점수 + 요약 반환
  - 반환: `{ level, score, summary }`

- `POST /api/plan/generate`
  - Body: `{ subjects: Subject[], assessmentResults: Record<string, AssessmentResult> }`
  - 역할: 수준, 교재 내용, 시험일 바탕으로 전체 학습 계획(주/일 단위) 생성
  - 반환: `{ weeks: WeekPlan[] }`

- `POST /api/upload/pdf`
  - Body: `FormData (file)`
  - 역할: PDF를 `pdf-parse` 라이브러리로 텍스트 추출
  - 반환: `{ text: string, pages: number }`

---

## 핵심 구현 포인트

**Supabase Auth** (`lib/supabase/`):
- `@supabase/ssr` 패키지로 서버/클라이언트 분리 생성
- `middleware.ts`에서 모든 요청 세션 갱신, `/assessment`, `/setup`, `/plan`은 미인증 시 `/login`으로 리다이렉트
- `app/auth/callback/route.ts`에서 Google OAuth 코드를 세션으로 교환

**Gemini 연동** (`lib/gemini.ts`):
- `@google/generative-ai` 패키지 사용
- 모든 프롬프트는 한국어로 작성, JSON 응답 강제(`responseMimeType: "application/json"`)

**PDF 처리**:
- 클라이언트 업로드 → `/api/upload/pdf` → `pdf-parse` 로 텍스트 추출
- 추출 텍스트를 Supabase `subjects.pdf_text` 컬럼에 저장
- PDF가 클 경우 첫 5000자만 Gemini에 전달 (토큰 절약)

**수능 Preset 과목** (`lib/constants.ts`):
- 국어, 수학, 영어, 한국사, 사회탐구(세계지리 등 9개), 과학탐구(물리학 등 8개), 직업탐구, 제2외국어

**UI 방향**:
- 10-20대 타겟 → 다크 계열 + 포인트 컬러(보라/파랑), 깔끔한 카드 레이아웃
- 모바일 우선 반응형

---

## 패키지 목록

```
next, react, tailwindcss, shadcn/ui
@supabase/supabase-js    ← Supabase 클라이언트
@supabase/ssr            ← Next.js 서버/클라이언트 세션 관리
@google/generative-ai    ← Gemini SDK
pdf-parse                ← PDF 텍스트 추출
react-hook-form          ← 폼 상태 관리
zod                      ← 스키마 검증
date-fns                 ← 날짜 계산 (계획 생성)
```

**.env.local 필요 변수**:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
USE_MOCK_AI=true
```

`USE_MOCK_AI=true`이면 Gemini API 키가 없어도 질문 생성, 수준 평가, 학습 계획 생성이 샘플 데이터로 동작한다. 나중에 Gemini API 키를 연결할 때는 `GEMINI_API_KEY`에 실제 키를 넣고 `USE_MOCK_AI=false`로 변경한다.

---

## 개발 순서 (체크리스트)

- [x] 1. Next.js 프로젝트 초기화 + Shadcn + Tailwind 설정
- [ ] 2. Supabase 프로젝트 생성 → Google OAuth 설정 → DB 테이블 생성 ← **직접 설정 필요**
- [x] 3. `lib/supabase/`, `lib/gemini.ts`, `lib/constants.ts` 작성 + `middleware.ts`
- [x] 4. `/login` 페이지 + `app/auth/callback/route.ts` (Google 로그인 플로우)
- [x] 5. Landing 페이지 (세션 상태에 따라 버튼 분기)
- [x] 6. API 라우트 4개 구현
- [x] 7. Assessment 플로우 (SubjectSelector → QuestionCard → LevelResult)
- [x] 8. Setup 페이지 (TextbookInput + PdfUploader)
- [x] 9. Plan 페이지 (WeeklyCalendar + DayDetailPanel)
- [x] 10. 빌드 성공 확인 (next build ✓)

---

## 이후 이터레이션 (프로토타입 제외)

- [ ] ③ 일별 학습 내용 AI 요약 정리
- [ ] ④ 완료율 기반 주간 계획 자동 수정 + 성취도 배지
- [ ] ⑤ 이전 노트 기반 복습문제 생성
