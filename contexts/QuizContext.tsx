'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Quiz, UserAnswer, QuizAttempt } from '@/lib/types';

interface QuizContextType {
  currentQuiz: Quiz | null;
  setCurrentQuiz: (quiz: Quiz | null) => void;
  userAnswers: UserAnswer[];
  setUserAnswers: (answers: UserAnswer[]) => void;
  addAnswer: (answer: UserAnswer) => void;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: (index: number) => void;
  quizAttempt: QuizAttempt | null;
  setQuizAttempt: (attempt: QuizAttempt | null) => void;
  resetQuiz: () => void;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAttempt, setQuizAttempt] = useState<QuizAttempt | null>(null);

  const addAnswer = (answer: UserAnswer) => {
    setUserAnswers(prev => {
      const existing = prev.findIndex(a => a.questionId === answer.questionId);
      if (existing >= 0) {
        const newAnswers = [...prev];
        newAnswers[existing] = answer;
        return newAnswers;
      }
      return [...prev, answer];
    });
  };

  const resetQuiz = () => {
    setCurrentQuiz(null);
    setUserAnswers([]);
    setCurrentQuestionIndex(0);
    setQuizAttempt(null);
  };

  return (
    <QuizContext.Provider
      value={{
        currentQuiz,
        setCurrentQuiz,
        userAnswers,
        setUserAnswers,
        addAnswer,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        quizAttempt,
        setQuizAttempt,
        resetQuiz,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (context === undefined) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
