export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface LessonProgress {
  watched_sec: number;
  completed: boolean;
  quiz_score: number | null;
}

export interface Lesson {
  id: string;
  chapter_id: string;
  order: number;
  title: string;
  status: "planned" | "draft" | "scheduled" | "published";
  publish_at: string | null;
  video_url: string | null;
  duration_sec: number;
  captions_url: string | null;
  notes_url: string | null;
  is_free_preview: boolean;
  curriculum_year: number;
  quiz: QuizQuestion[];
  progress: LessonProgress | null;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  phase: number;
  lessons: Lesson[];
}

export interface CourseResponse {
  course: {
    id: string;
    title: string;
    curriculum_year: number;
    price_bdt: number;
  } | null;
  chapters: Chapter[];
}

export interface DoubtItem {
  id: number;
  user_id: number;
  lesson_id: string;
  text: string;
  image_url: string | null;
  answer: string | null;
  status: "open" | "answered";
  created_at: string;
}
