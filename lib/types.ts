export type QuestionType = 'mcq_single' | 'mcq_multiple' | 'true_false' | 'fill_blank' | 'short_answer';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'mixed';

export type FocusArea = 'conceptual' | 'practical' | 'mixed';

export interface QuizQuestion {
  id: number;
  type: QuestionType;
  question: string;
  options?: string[];
  correct_answer: string | string[];
  explanation: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface Quiz {
  id?: string;
  quiz_title: string;
  questions: QuizQuestion[];
  created_at?: string;
  topic?: string;
}

export interface QuizSettings {
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  difficulty: DifficultyLevel;
  focusArea: FocusArea;
  additionalInstructions?: string;
}

export interface UserAnswer {
  questionId: number;
  answer: string | string[];
}

export interface QuizAttempt {
  id?: string;
  quiz_id?: string;
  quiz_title: string;
  topic: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  skipped_answers: number;
  answers: UserAnswer[];
  completed_at: string;
  time_taken?: number;
}

export interface QuizGenerationRequest {
  mode: 'quick' | 'advanced';
  topic: string;
  content?: string;
  settings: QuizSettings;
}

export interface PerformanceStats {
  byDifficulty: {
    beginner: { correct: number; total: number };
    intermediate: { correct: number; total: number };
    advanced: { correct: number; total: number };
  };
  byType: {
    [key in QuestionType]?: { correct: number; total: number };
  };
}
