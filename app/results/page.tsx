'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { useQuiz } from '@/contexts/QuizContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, Home, CheckCircle, XCircle, MinusCircle, Trophy } from 'lucide-react';
import { QuizAttempt, PerformanceStats, QuizQuestion } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function ResultsPage() {
  const router = useRouter();
  const { currentQuiz, userAnswers, setQuizAttempt, resetQuiz, setUserAnswers, setCurrentQuestionIndex } = useQuiz();
  const [stats, setStats] = useState<PerformanceStats | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentQuiz || userAnswers.length === 0) {
      router.push('/');
      return;
    }

    calculateResults();
  }, [currentQuiz, userAnswers]);

  const calculateResults = () => {
    if (!currentQuiz) return;

    let correct = 0;
    let incorrect = 0;
    let skipped = currentQuiz.questions.length - userAnswers.length;

    const performanceStats: PerformanceStats = {
      byDifficulty: {
        beginner: { correct: 0, total: 0 },
        intermediate: { correct: 0, total: 0 },
        advanced: { correct: 0, total: 0 },
      },
      byType: {},
    };

    currentQuiz.questions.forEach((question) => {
      const userAnswer = userAnswers.find(a => a.questionId === question.id);

      performanceStats.byDifficulty[question.difficulty].total++;

      if (!performanceStats.byType[question.type]) {
        performanceStats.byType[question.type] = { correct: 0, total: 0 };
      }
      performanceStats.byType[question.type]!.total++;

      if (userAnswer) {
        const isCorrect = checkAnswer(question, userAnswer.answer);
        if (isCorrect) {
          correct++;
          performanceStats.byDifficulty[question.difficulty].correct++;
          performanceStats.byType[question.type]!.correct++;
        } else {
          incorrect++;
        }
      }
    });

    const attempt: QuizAttempt = {
      quiz_title: currentQuiz.quiz_title,
      topic: currentQuiz.topic || 'General',
      score: Math.round((correct / currentQuiz.questions.length) * 100),
      total_questions: currentQuiz.questions.length,
      correct_answers: correct,
      incorrect_answers: incorrect,
      skipped_answers: skipped,
      answers: userAnswers,
      completed_at: new Date().toISOString(),
    };

    setQuizAttempt(attempt);
    setStats(performanceStats);
    //saveToDatabase(attempt);
  };

  const saveToDatabase = async (attempt: QuizAttempt) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('quiz_attempts')
        .insert({
          quiz_title: attempt.quiz_title,
          topic: attempt.topic,
          score: attempt.score,
          total_questions: attempt.total_questions,
          correct_answers: attempt.correct_answers,
          incorrect_answers: attempt.incorrect_answers,
          skipped_answers: attempt.skipped_answers,
          answers: attempt.answers,
          completed_at: attempt.completed_at,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving quiz attempt:', error);
    } finally {
      setSaving(false);
    }
  };

  const checkAnswer = (question: QuizQuestion, userAnswer: string | string[]): boolean => {
    const correctAnswer = question.correct_answer;

    if (question.type === 'mcq_multiple') {
      if (!Array.isArray(userAnswer) || !Array.isArray(correctAnswer)) return false;
      return userAnswer.length === correctAnswer.length &&
             userAnswer.every(a => correctAnswer.includes(a));
    }

    if (question.type === 'fill_blank' || question.type === 'short_answer') {
      return typeof userAnswer === 'string' && typeof correctAnswer === 'string' &&
             userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();
    }

    return userAnswer === correctAnswer;
  };

  const handleRetry = () => {
    setUserAnswers([]);
    setCurrentQuestionIndex(0);
    router.push('/quiz');
  };

  const handleRetryIncorrect = () => {
    if (!currentQuiz) return;

    const incorrectQuestions = currentQuiz.questions.filter(q => {
      const userAnswer = userAnswers.find(a => a.questionId === q.id);
      return !userAnswer || !checkAnswer(q, userAnswer.answer);
    });

    const newQuiz = {
      ...currentQuiz,
      questions: incorrectQuestions,
      quiz_title: `${currentQuiz.quiz_title} (Retry Incorrect)`,
    };

    setUserAnswers([]);
    setCurrentQuestionIndex(0);
    router.push('/quiz');
  };

  const handleNewQuiz = () => {
    resetQuiz();
    router.push('/');
  };

  if (!currentQuiz || !stats) {
    return null;
  }

  const attempt = {
    score: Math.round((stats.byDifficulty.beginner.correct + stats.byDifficulty.intermediate.correct + stats.byDifficulty.advanced.correct) / currentQuiz.questions.length * 100),
    correct_answers: stats.byDifficulty.beginner.correct + stats.byDifficulty.intermediate.correct + stats.byDifficulty.advanced.correct,
    incorrect_answers: currentQuiz.questions.length - (stats.byDifficulty.beginner.correct + stats.byDifficulty.intermediate.correct + stats.byDifficulty.advanced.correct) - (currentQuiz.questions.length - userAnswers.length),
    skipped_answers: currentQuiz.questions.length - userAnswers.length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="border-2 border-primary/20">
            <CardHeader className="text-center">
              <Trophy className="h-16 w-16 mx-auto mb-4 text-primary" />
              <CardTitle className="text-3xl">Quiz Complete!</CardTitle>
              <p className="text-muted-foreground">{currentQuiz.quiz_title}</p>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-8">
                <div className="text-6xl font-bold text-primary mb-2">
                  {attempt.score}%
                </div>
                <p className="text-muted-foreground">
                  Your Score
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold text-green-500">{attempt.correct_answers}</div>
                  <div className="text-sm text-muted-foreground">Correct</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <XCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
                  <div className="text-2xl font-bold text-red-500">{attempt.incorrect_answers}</div>
                  <div className="text-sm text-muted-foreground">Incorrect</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <MinusCircle className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                  <div className="text-2xl font-bold text-yellow-500">{attempt.skipped_answers}</div>
                  <div className="text-sm text-muted-foreground">Skipped</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 justify-center">
                <Button onClick={handleRetry} variant="outline">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retry Quiz
                </Button>
                {attempt.incorrect_answers > 0 && (
                  <Button onClick={handleRetryIncorrect} variant="outline">
                    Retry Incorrect Only
                  </Button>
                )}
                <Button onClick={handleNewQuiz}>
                  <Home className="h-4 w-4 mr-2" />
                  New Quiz
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">By Difficulty</h3>
                <div className="space-y-2">
                  {Object.entries(stats.byDifficulty).map(([difficulty, data]) => (
                    <div key={difficulty} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <span className="capitalize">{difficulty}</span>
                      <span className="font-semibold">
                        {data.correct}/{data.total} ({Math.round((data.correct / data.total) * 100)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">By Question Type</h3>
                <div className="space-y-2">
                  {Object.entries(stats.byType).map(([type, data]) => (
                    <div key={type} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <span className="capitalize">{type.replace('_', ' ')}</span>
                      <span className="font-semibold">
                        {data!.correct}/{data!.total} ({Math.round((data!.correct / data!.total) * 100)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Question Review</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {currentQuiz.questions.map((question, index) => {
                const userAnswer = userAnswers.find(a => a.questionId === question.id);
                const isCorrect = userAnswer ? checkAnswer(question, userAnswer.answer) : false;
                const wasSkipped = !userAnswer;

                return (
                  <div key={question.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">Question {index + 1}</span>
                          <Badge variant={question.difficulty === 'beginner' ? 'secondary' : question.difficulty === 'intermediate' ? 'default' : 'destructive'}>
                            {question.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm mb-2">{question.question}</p>
                      </div>
                      {wasSkipped ? (
                        <MinusCircle className="h-6 w-6 text-yellow-500 flex-shrink-0" />
                      ) : isCorrect ? (
                        <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      {userAnswer && (
                        <div>
                          <span className="font-semibold">Your Answer: </span>
                          <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                            {Array.isArray(userAnswer.answer) ? userAnswer.answer.join(', ') : userAnswer.answer}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="font-semibold">Correct Answer: </span>
                        <span className="text-green-600">
                          {Array.isArray(question.correct_answer)
                            ? question.correct_answer.join(', ')
                            : question.correct_answer}
                        </span>
                      </div>
                      <div className="pt-2 border-t">
                        <span className="font-semibold">Explanation: </span>
                        <p className="text-muted-foreground mt-1">{question.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
