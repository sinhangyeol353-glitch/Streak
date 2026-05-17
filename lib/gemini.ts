import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export function getGeminiModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });
}

export type QuestionType = "multiple_choice" | "short_answer";

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AssessmentResult {
  level: "beginner" | "intermediate" | "advanced";
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
}

export interface StudyTask {
  topic: string;
  description: string;
  estimatedMinutes: number;
  resources?: string[];
}

export interface DayPlan {
  date: string;
  tasks: StudyTask[];
}

export interface WeekPlan {
  weekNumber: number;
  theme: string;
  days: DayPlan[];
}

export interface GeneratedStudyPlan {
  totalWeeks: number;
  weeks: WeekPlan[];
  overview: string;
}
