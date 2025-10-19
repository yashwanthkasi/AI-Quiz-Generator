'use client';

import { QuizQuestion } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { CheckCircle, Circle } from 'lucide-react';

interface QuestionPaletteProps {
  questions: QuizQuestion[];
  currentIndex: number;
  answeredQuestions: number[];
  onQuestionClick: (index: number) => void;
}

export function QuestionPalette({
  questions,
  currentIndex,
  answeredQuestions,
  onQuestionClick,
}: QuestionPaletteProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Question Palette</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((question, index) => {
            const isAnswered = answeredQuestions.includes(question.id);
            const isCurrent = index === currentIndex;

            return (
              <Button
                key={question.id}
                variant={isCurrent ? 'default' : 'outline'}
                size="sm"
                className="relative"
                onClick={() => onQuestionClick(index)}
              >
                {index + 1}
                {isAnswered && (
                  <CheckCircle className="h-3 w-3 absolute -top-1 -right-1 text-green-500" />
                )}
              </Button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border bg-primary text-primary-foreground flex items-center justify-center">
              1
            </div>
            <span>Current</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border flex items-center justify-center relative">
              1
              <CheckCircle className="h-3 w-3 absolute -top-1 -right-1 text-green-500" />
            </div>
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded border flex items-center justify-center">
              1
            </div>
            <span>Not Answered</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
