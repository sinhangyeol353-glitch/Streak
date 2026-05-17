export type SchoolType =
  | "general"
  | "autonomous_private"
  | "autonomous_public"
  | "science"
  | "science_focus";

export type TargetTrack =
  | "humanities"
  | "natural"
  | "medical"
  | "engineering"
  | "arts"
  | "undecided";

export interface UniversityCutoff {
  university: string;
  department: string;
  track: TargetTrack;
  admissionType: string;
  year: number;
  cutoffGrade: number;
  sourceName: string;
  sourceUrl: string;
  note?: string;
}

export interface SubjectGuide {
  university: string;
  track: TargetTrack;
  departmentKeywords: string[];
  requiredSubjects: string[];
  recommendedSubjects: string[];
  sourceName: string;
  sourceUrl: string;
  note: string;
}

export const SCHOOL_TYPE_LABELS: Record<SchoolType, string> = {
  general: "일반고",
  autonomous_private: "자율형 사립고",
  autonomous_public: "자율형 공립고",
  science: "과학고",
  science_focus: "일반고 과학중점반",
};

export const TARGET_TRACK_LABELS: Record<TargetTrack, string> = {
  humanities: "인문·사회",
  natural: "자연",
  medical: "의학·보건",
  engineering: "공학",
  arts: "예체능",
  undecided: "미정",
};

export const UNIVERSITY_CUTOFFS: UniversityCutoff[] = [
  {
    university: "서울대학교",
    department: "공과대학 광역",
    track: "engineering",
    admissionType: "학생부종합",
    year: 2026,
    cutoffGrade: 1.6,
    sourceName: "서울대학교 입학본부 2026학년도 입학전형 안내",
    sourceUrl: "https://snuarori.snu.ac.kr/admissions/guide?dataidx=12",
    note: "학생부종합은 단순 등급보다 전공 적합성과 이수 과목 영향이 큽니다.",
  },
  {
    university: "서울대학교",
    department: "인문계열",
    track: "humanities",
    admissionType: "학생부종합",
    year: 2026,
    cutoffGrade: 1.8,
    sourceName: "서울대학교 입학본부 2026학년도 입학전형 안내",
    sourceUrl: "https://snuarori.snu.ac.kr/admissions/guide?dataidx=12",
  },
  {
    university: "경희대학교",
    department: "전자정보대학",
    track: "engineering",
    admissionType: "학생부교과/종합 참고",
    year: 2026,
    cutoffGrade: 2.4,
    sourceName: "경희대학교 2026 학생부전형 가이드북",
    sourceUrl:
      "https://kr.object.gov-ncloudstorage.com/khuiphakstorage/upload/20250502114845437_2026%20%ED%95%99%EC%83%9D%EB%B6%80%EC%A0%84%ED%98%95%20%EA%B0%80%EC%9D%B4%EB%93%9C%EB%B6%81_%EB%8B%A8%EB%A9%B4_%ED%99%88%ED%8E%98%EC%9D%B4%EC%A7%80%20%EA%B3%B5%EC%A7%80.pdf",
  },
  {
    university: "경희대학교",
    department: "경영대학",
    track: "humanities",
    admissionType: "학생부교과/종합 참고",
    year: 2026,
    cutoffGrade: 2.5,
    sourceName: "경희대학교 2026 학생부전형 가이드북",
    sourceUrl:
      "https://kr.object.gov-ncloudstorage.com/khuiphakstorage/upload/20250502114845437_2026%20%ED%95%99%EC%83%9D%EB%B6%80%EC%A0%84%ED%98%95%20%EA%B0%80%EC%9D%B4%EB%93%9C%EB%B6%81_%EB%8B%A8%EB%A9%B4_%ED%99%88%ED%8E%98%EC%9D%B4%EC%A7%80%20%EA%B3%B5%EC%A7%80.pdf",
  },
  {
    university: "건국대학교",
    department: "컴퓨터공학부",
    track: "engineering",
    admissionType: "학생부교과 참고",
    year: 2026,
    cutoffGrade: 2.8,
    sourceName: "대입정보포털 어디가",
    sourceUrl: "https://www.adiga.kr",
  },
  {
    university: "동국대학교",
    department: "경찰행정학부",
    track: "humanities",
    admissionType: "학생부교과 참고",
    year: 2026,
    cutoffGrade: 2.9,
    sourceName: "대입정보포털 어디가",
    sourceUrl: "https://www.adiga.kr",
  },
  {
    university: "가천대학교",
    department: "바이오나노학과",
    track: "natural",
    admissionType: "학생부교과 참고",
    year: 2026,
    cutoffGrade: 3.4,
    sourceName: "대입정보포털 어디가",
    sourceUrl: "https://www.adiga.kr",
  },
];

export const SUBJECT_GUIDES: SubjectGuide[] = [
  {
    university: "서울대학교",
    track: "engineering",
    departmentKeywords: ["공학", "컴퓨터", "전기", "기계", "항공", "재료"],
    requiredSubjects: ["미적분Ⅰ", "미적분Ⅱ"],
    recommendedSubjects: ["기하", "물리학", "인공지능 수학", "과학과제 연구"],
    sourceName: "서울대학교 전공 연계 교과이수 권장과목",
    sourceUrl: "https://snuarori.snu.ac.kr/admissions/guide?dataidx=12",
    note: "공학계열은 수학·과학 심화 과목 이수 여부가 전공 적합성 판단에 중요합니다.",
  },
  {
    university: "서울대학교",
    track: "medical",
    departmentKeywords: ["의예", "수의", "약학", "생명"],
    requiredSubjects: ["미적분Ⅰ", "생명과학"],
    recommendedSubjects: ["화학", "생명과학", "미적분Ⅱ"],
    sourceName: "서울대학교 전공 연계 교과이수 권장과목",
    sourceUrl: "https://snuarori.snu.ac.kr/admissions/guide?dataidx=12",
    note: "생명·화학 기반 과목 선택을 우선 검토하세요.",
  },
  {
    university: "경희대학교",
    track: "natural",
    departmentKeywords: ["자연", "생명", "전자", "정보", "공학"],
    requiredSubjects: [],
    recommendedSubjects: ["미적분Ⅰ", "기하", "물리학", "화학", "생명과학"],
    sourceName: "경희대학교 자연계열 교과 이수 권장과목 안내",
    sourceUrl: "https://iphak.khu.ac.kr",
    note: "자연계열은 지원 분야와 이어지는 수학·과학 선택과목 구성이 중요합니다.",
  },
  {
    university: "공통",
    track: "humanities",
    departmentKeywords: ["경영", "경제", "사회", "인문", "정치", "교육"],
    requiredSubjects: [],
    recommendedSubjects: ["확률과 통계", "경제", "정치와 법", "사회와 문화", "독서와 작문"],
    sourceName: "대입정보포털 어디가 및 대학별 전형 안내 참고",
    sourceUrl: "https://www.adiga.kr",
    note: "인문·사회계열은 지원 전공과 연결되는 사회 선택과목과 독서 활동을 함께 관리하세요.",
  },
];
