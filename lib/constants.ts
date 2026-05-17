export type UserType = "middle_school" | "high_school" | "university" | "hobby";

export const USER_TYPE_LABELS: Record<UserType, string> = {
  middle_school: "중학생",
  high_school: "고등학생",
  university: "대학생/취준",
  hobby: "취미/자기계발",
};

export const USER_TYPE_DESCRIPTIONS: Record<UserType, string> = {
  middle_school: "중학교 1~3학년 교육과정",
  high_school: "2022 개정 고등학교 교육과정",
  university: "대학 전공, 공무원, 자격증",
  hobby: "어학, 코딩, 운동 등 취미",
};

export const USER_TYPE_ICONS: Record<UserType, string> = {
  middle_school: "📚",
  high_school: "🎓",
  university: "🏛️",
  hobby: "✨",
};

export interface SubjectPreset {
  id: string;
  name: string;
  category: string;
}

// ── 중학교 과목 ──────────────────────────────────────
export const MIDDLE_SCHOOL_SUBJECTS: SubjectPreset[] = [
  { id: "ms_korean", name: "국어", category: "공통" },
  { id: "ms_math", name: "수학", category: "공통" },
  { id: "ms_english", name: "영어", category: "공통" },
  { id: "ms_science", name: "과학", category: "공통" },
  { id: "ms_social", name: "사회", category: "공통" },
  { id: "ms_history", name: "역사", category: "공통" },
  { id: "ms_moral", name: "도덕", category: "공통" },
  { id: "ms_tech", name: "기술·가정", category: "선택" },
  { id: "ms_music", name: "음악", category: "선택" },
  { id: "ms_art", name: "미술", category: "선택" },
  { id: "ms_pe", name: "체육", category: "선택" },
  { id: "ms_info", name: "정보", category: "선택" },
];

// ── 고등학교 과목 (고2 이하: 2022 개정 교육과정) ─────
export const SUNEUNG_SUBJECTS: SubjectPreset[] = [
  // 공통 과목
  { id: "common_korean1", name: "공통국어1", category: "공통" },
  { id: "common_korean2", name: "공통국어2", category: "공통" },
  { id: "common_math1", name: "공통수학1", category: "공통" },
  { id: "common_math2", name: "공통수학2", category: "공통" },
  { id: "basic_math1", name: "기본수학1", category: "공통" },
  { id: "basic_math2", name: "기본수학2", category: "공통" },
  { id: "common_english1", name: "공통영어1", category: "공통" },
  { id: "common_english2", name: "공통영어2", category: "공통" },
  { id: "basic_english1", name: "기본영어1", category: "공통" },
  { id: "basic_english2", name: "기본영어2", category: "공통" },
  { id: "korean_history1", name: "한국사1", category: "공통" },
  { id: "korean_history2", name: "한국사2", category: "공통" },
  { id: "integrated_social1", name: "통합사회1", category: "공통" },
  { id: "integrated_social2", name: "통합사회2", category: "공통" },
  { id: "integrated_science1", name: "통합과학1", category: "공통" },
  { id: "integrated_science2", name: "통합과학2", category: "공통" },
  { id: "science_lab", name: "과학탐구실험", category: "공통" },

  // 국어 선택
  { id: "speech_language", name: "화법과 언어", category: "국어 일반" },
  { id: "reading_writing", name: "독서와 작문", category: "국어 일반" },
  { id: "literature", name: "문학", category: "국어 일반" },
  { id: "reading_inquiry", name: "주제 탐구 독서", category: "국어 진로" },
  { id: "literature_media", name: "문학과 영상", category: "국어 진로" },
  { id: "job_communication", name: "직무 의사소통", category: "국어 진로" },
  { id: "reading_discussion_writing", name: "독서 토론과 글쓰기", category: "국어 융합" },
  { id: "media_communication", name: "매체 의사소통", category: "국어 융합" },
  { id: "language_life_inquiry", name: "언어생활 탐구", category: "국어 융합" },

  // 수학 선택
  { id: "algebra", name: "대수", category: "수학 일반" },
  { id: "calculus1", name: "미적분Ⅰ", category: "수학 일반" },
  { id: "probability_statistics", name: "확률과 통계", category: "수학 일반" },
  { id: "geometry", name: "기하", category: "수학 진로" },
  { id: "calculus2", name: "미적분Ⅱ", category: "수학 진로" },
  { id: "economic_math", name: "경제 수학", category: "수학 진로" },
  { id: "ai_math", name: "인공지능 수학", category: "수학 진로" },
  { id: "job_math", name: "직무 수학", category: "수학 진로" },
  { id: "math_culture", name: "수학과 문화", category: "수학 융합" },
  { id: "practical_statistics", name: "실용 통계", category: "수학 융합" },
  { id: "math_project", name: "수학과제 탐구", category: "수학 융합" },

  // 영어 선택
  { id: "english1", name: "영어Ⅰ", category: "영어 일반" },
  { id: "english2", name: "영어Ⅱ", category: "영어 일반" },
  { id: "english_reading_writing", name: "영어 독해와 작문", category: "영어 일반" },
  { id: "english_literature", name: "영미 문학 읽기", category: "영어 진로" },
  { id: "english_presentation", name: "영어 발표와 토론", category: "영어 진로" },
  { id: "advanced_english", name: "심화 영어", category: "영어 진로" },
  { id: "advanced_english_reading", name: "심화 영어 독해와 작문", category: "영어 진로" },
  { id: "job_english", name: "직무 영어", category: "영어 진로" },
  { id: "practical_english_conversation", name: "실생활 영어 회화", category: "영어 융합" },
  { id: "media_english", name: "미디어 영어", category: "영어 융합" },
  { id: "world_culture_english", name: "세계 문화와 영어", category: "영어 융합" },

  // 사회 선택
  { id: "world_citizen_geo", name: "세계시민과 지리", category: "사회 선택" },
  { id: "world_history", name: "세계사", category: "사회 선택" },
  { id: "social_culture", name: "사회와 문화", category: "사회 선택" },
  { id: "modern_society_ethics", name: "현대사회와 윤리", category: "사회 선택" },
  { id: "politics_law", name: "정치와 법", category: "사회 선택" },
  { id: "economics", name: "경제", category: "사회 선택" },
  { id: "korean_geo_inquiry", name: "한국지리 탐구", category: "사회 선택" },
  { id: "city_future_inquiry", name: "도시의 미래 탐구", category: "사회 선택" },
  { id: "travel_geo", name: "여행지리", category: "사회 선택" },

  // 과학 선택
  { id: "physics", name: "물리학", category: "과학 선택" },
  { id: "chemistry", name: "화학", category: "과학 선택" },
  { id: "life_science", name: "생명과학", category: "과학 선택" },
  { id: "earth_science", name: "지구과학", category: "과학 선택" },
  { id: "mechanics_energy", name: "역학과 에너지", category: "과학 선택" },
  { id: "electromagnetism_quantum", name: "전자기와 양자", category: "과학 선택" },
  { id: "matter_energy", name: "물질과 에너지", category: "과학 선택" },
  { id: "chemical_reaction_world", name: "화학 반응의 세계", category: "과학 선택" },
  { id: "cell_metabolism", name: "세포와 물질대사", category: "과학 선택" },
  { id: "organism_environment", name: "생물의 유전", category: "과학 선택" },
  { id: "earth_system", name: "지구시스템과학", category: "과학 선택" },
  { id: "planet_space", name: "행성우주과학", category: "과학 선택" },

  // 생활·교양
  { id: "information", name: "정보", category: "생활·교양" },
  { id: "tech_home", name: "기술·가정", category: "생활·교양" },
  { id: "health", name: "보건", category: "생활·교양" },
  { id: "environment", name: "환경", category: "생활·교양" },
  { id: "career", name: "진로와 직업", category: "생활·교양" },
  { id: "music", name: "음악", category: "예술·체육" },
  { id: "art", name: "미술", category: "예술·체육" },
  { id: "pe", name: "체육", category: "예술·체육" },

  // 제2외국어·한문
  { id: "japanese", name: "일본어", category: "제2외국어·한문" },
  { id: "chinese", name: "중국어", category: "제2외국어·한문" },
  { id: "french", name: "프랑스어", category: "제2외국어·한문" },
  { id: "german", name: "독일어", category: "제2외국어·한문" },
  { id: "spanish", name: "스페인어", category: "제2외국어·한문" },
  { id: "chinese_classics", name: "한문", category: "제2외국어·한문" },
];

export const PRE_2022_SUNEUNG_SUBJECTS: SubjectPreset[] = [
  { id: "pre_korean", name: "국어", category: "공통" },
  { id: "pre_math", name: "수학", category: "공통" },
  { id: "pre_english", name: "영어", category: "공통" },
  { id: "pre_korean_history", name: "한국사", category: "공통" },
  { id: "pre_life_ethics", name: "생활과 윤리", category: "사회탐구" },
  { id: "pre_ethics", name: "윤리와 사상", category: "사회탐구" },
  { id: "pre_korean_geo", name: "한국지리", category: "사회탐구" },
  { id: "pre_world_geo", name: "세계지리", category: "사회탐구" },
  { id: "pre_east_asia", name: "동아시아사", category: "사회탐구" },
  { id: "pre_world_history", name: "세계사", category: "사회탐구" },
  { id: "pre_economics", name: "경제", category: "사회탐구" },
  { id: "pre_politics_law", name: "정치와 법", category: "사회탐구" },
  { id: "pre_social_culture", name: "사회·문화", category: "사회탐구" },
  { id: "pre_physics1", name: "물리학Ⅰ", category: "과학탐구" },
  { id: "pre_chemistry1", name: "화학Ⅰ", category: "과학탐구" },
  { id: "pre_life_science1", name: "생명과학Ⅰ", category: "과학탐구" },
  { id: "pre_earth_science1", name: "지구과학Ⅰ", category: "과학탐구" },
  { id: "pre_physics2", name: "물리학Ⅱ", category: "과학탐구" },
  { id: "pre_chemistry2", name: "화학Ⅱ", category: "과학탐구" },
  { id: "pre_life_science2", name: "생명과학Ⅱ", category: "과학탐구" },
  { id: "pre_earth_science2", name: "지구과학Ⅱ", category: "과학탐구" },
  { id: "pre_second_language", name: "제2외국어/한문", category: "제2외국어·한문" },
];

// ── 대학/취준 과목 ───────────────────────────────────
export const UNIVERSITY_SUBJECTS: SubjectPreset[] = [
  // 공무원
  { id: "gov_korean", name: "국어 (공무원)", category: "공무원" },
  { id: "gov_english", name: "영어 (공무원)", category: "공무원" },
  { id: "gov_korean_history", name: "한국사 (공무원)", category: "공무원" },
  { id: "gov_law", name: "행정법", category: "공무원" },
  { id: "gov_admin", name: "행정학", category: "공무원" },
  { id: "gov_econ", name: "경제학", category: "공무원" },
  // 자격증
  { id: "cert_it", name: "정보처리기사", category: "자격증" },
  { id: "cert_cpa", name: "공인회계사(CPA)", category: "자격증" },
  { id: "cert_law_exam", name: "변호사시험", category: "자격증" },
  { id: "cert_toeic", name: "TOEIC", category: "자격증" },
  { id: "cert_toefl", name: "TOEFL", category: "자격증" },
  { id: "cert_ielts", name: "IELTS", category: "자격증" },
  // 전공
  { id: "major_cs", name: "컴퓨터과학", category: "전공" },
  { id: "major_econ", name: "경제학", category: "전공" },
  { id: "major_business", name: "경영학", category: "전공" },
  { id: "major_law", name: "법학", category: "전공" },
  { id: "major_math", name: "수학", category: "전공" },
  { id: "major_physics", name: "물리학", category: "전공" },
  { id: "major_chemistry", name: "화학", category: "전공" },
  { id: "major_bio", name: "생물학", category: "전공" },
];

// ── 취미/자기계발 과목 ──────────────────────────────
export const HOBBY_SUBJECTS: SubjectPreset[] = [
  { id: "hobby_english", name: "영어 회화", category: "어학" },
  { id: "hobby_japanese", name: "일본어 회화", category: "어학" },
  { id: "hobby_chinese", name: "중국어 회화", category: "어학" },
  { id: "hobby_coding_basic", name: "코딩 입문", category: "IT·코딩" },
  { id: "hobby_python", name: "파이썬", category: "IT·코딩" },
  { id: "hobby_web", name: "웹 개발", category: "IT·코딩" },
  { id: "hobby_music_theory", name: "음악 이론", category: "예술" },
  { id: "hobby_drawing", name: "드로잉", category: "예술" },
  { id: "hobby_photo", name: "사진·영상", category: "예술" },
  { id: "hobby_exercise", name: "운동 과학", category: "건강" },
  { id: "hobby_nutrition", name: "영양학", category: "건강" },
  { id: "hobby_cook", name: "요리", category: "생활" },
  { id: "hobby_finance", name: "재테크·투자", category: "생활" },
];

// 유형별 과목 반환
export function getSubjectsByUserType(userType: UserType): SubjectPreset[] {
  switch (userType) {
    case "middle_school": return MIDDLE_SCHOOL_SUBJECTS;
    case "high_school":   return SUNEUNG_SUBJECTS;
    case "university":    return UNIVERSITY_SUBJECTS;
    case "hobby":         return HOBBY_SUBJECTS;
    default:              return SUNEUNG_SUBJECTS;
  }
}

export function getSubjectsByUserTypeAndCurriculum(
  userType: UserType,
  curriculumVersion?: "2022" | "pre_2022" | null
): SubjectPreset[] {
  if (userType === "high_school" && curriculumVersion === "pre_2022") {
    return PRE_2022_SUNEUNG_SUBJECTS;
  }
  return getSubjectsByUserType(userType);
}

// 유형별 카테고리 반환
export function getCategoriesByUserType(userType: UserType): string[] {
  const subjects = getSubjectsByUserType(userType);
  const cats = Array.from(new Set(subjects.map((s) => s.category)));
  return [...cats, "직접입력"];
}

export function getCategoriesByUserTypeAndCurriculum(
  userType: UserType,
  curriculumVersion?: "2022" | "pre_2022" | null
): string[] {
  const subjects = getSubjectsByUserTypeAndCurriculum(userType, curriculumVersion);
  const cats = Array.from(new Set(subjects.map((s) => s.category)));
  return [...cats, "직접입력"];
}

export const SUBJECT_CATEGORIES = [
  "공통",
  "국어 일반",
  "국어 진로",
  "국어 융합",
  "수학 일반",
  "수학 진로",
  "수학 융합",
  "영어 일반",
  "영어 진로",
  "영어 융합",
  "사회 선택",
  "과학 선택",
  "생활·교양",
  "예술·체육",
  "제2외국어·한문",
  "직접입력",
];

export const LEVEL_LABELS: Record<string, string> = {
  beginner: "초급",
  intermediate: "중급",
  advanced: "상급",
};

export const LEVEL_COLORS: Record<string, string> = {
  beginner: "text-blue-400",
  intermediate: "text-yellow-400",
  advanced: "text-green-400",
};
