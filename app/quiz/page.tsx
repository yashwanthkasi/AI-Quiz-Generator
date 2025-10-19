'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { useQuiz } from '@/contexts/QuizContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { QuestionRenderer } from '@/components/QuestionRenderer';
import { QuestionPalette } from '@/components/QuestionPalette';
import { toast } from 'sonner';

export default function QuizPage() {
  const router = useRouter();
  const { currentQuiz, currentQuestionIndex, setCurrentQuestionIndex, userAnswers, resetQuiz } = useQuiz();
  const [showPalette, setShowPalette] = useState(false);

  useEffect(() => {
    if (!currentQuiz) {
      router.push('/');
    }
  }, [currentQuiz, router]);

  if (!currentQuiz) {
    return null;
  }

  const currentQuestion = currentQuiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100;
  const answeredCount = userAnswers.length;

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmit = () => {
    if (userAnswers.length < currentQuiz.questions.length) {
      const unanswered = currentQuiz.questions.length - userAnswers.length;
      if (!confirm(`You have ${unanswered} unanswered question(s). Do you want to submit anyway?`)) {
        return;
      }
    }
    router.push('/results');
  };

  const isAnswered = (questionId: number) => {
    return userAnswers.some(a => a.questionId === questionId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{currentQuiz.quiz_title}</h1>
              <p className="text-muted-foreground">
                Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
              </p>
            </div>
            <Button variant="outline" onClick={() => setShowPalette(!showPalette)}>
              Question Palette
            </Button>
          </div>

          <div className="space-y-2">
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Progress: {Math.round(progress)}%</span>
              <span>Answered: {answeredCount}/{currentQuiz.questions.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">
                        Question {currentQuestionIndex + 1}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="px-2 py-1 rounded-md bg-primary/10 text-primary capitalize">
                          {currentQuestion.difficulty}
                        </span>
                        <span className="px-2 py-1 rounded-md bg-muted">
                          {currentQuestion.type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    {isAnswered(currentQuestion.id) && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <QuestionRenderer question={currentQuestion} />
                </CardContent>
              </Card>

              <div className="flex items-center justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                {currentQuestionIndex === currentQuiz.questions.length - 1 ? (
                  <Button onClick={handleSubmit} size="lg">
                    Submit Quiz
                  </Button>
                ) : (
                  <Button onClick={handleNext}>
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>

            {showPalette && (
              <div className="lg:col-span-1">
                <QuestionPalette
                  questions={currentQuiz.questions}
                  currentIndex={currentQuestionIndex}
                  answeredQuestions={userAnswers.map(a => a.questionId)}
                  onQuestionClick={(index) => {
                    setCurrentQuestionIndex(index);
                    setShowPalette(false);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
