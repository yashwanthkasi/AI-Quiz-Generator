'use client';

import { QuizQuestion } from '@/lib/types';
import { useQuiz } from '@/contexts/QuizContext';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Button } from './ui/button';

interface QuestionRendererProps {
  question: QuizQuestion;
}

export function QuestionRenderer({ question }: QuestionRendererProps) {
  const { userAnswers, addAnswer } = useQuiz();
  const currentAnswer = userAnswers.find(a => a.questionId === question.id);

  const handleSingleChoice = (value: string) => {
    addAnswer({ questionId: question.id, answer: value });
  };

  const handleMultipleChoice = (option: string, checked: boolean) => {
    const current = (currentAnswer?.answer as string[]) || [];
    const newAnswer = checked
      ? [...current, option]
      : current.filter(o => o !== option);
    addAnswer({ questionId: question.id, answer: newAnswer });
  };

  const handleTrueFalse = (value: string) => {
    addAnswer({ questionId: question.id, answer: value });
  };

  const handleTextAnswer = (value: string) => {
    addAnswer({ questionId: question.id, answer: value });
  };

  return (
    <div className="space-y-6">
      <div className="text-lg font-medium leading-relaxed">
        {question.question}
      </div>

      {question.type === 'mcq_single' && question.options && (
        <RadioGroup
          value={currentAnswer?.answer as string}
          onValueChange={handleSingleChoice}
        >
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors cursor-pointer"
              >
                <RadioGroupItem value={option.charAt(0)} id={`option-${index}`} />
                <Label
                  htmlFor={`option-${index}`}
                  className="flex-1 cursor-pointer"
                >
                  {option}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      )}

      {question.type === 'mcq_multiple' && question.options && (
        <div className="space-y-3">
          {question.options.map((option, index) => {
            const isChecked = (currentAnswer?.answer as string[] || []).includes(option.charAt(0));
            return (
              <div
                key={index}
                className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-accent transition-colors cursor-pointer"
              >
                <Checkbox
                  id={`option-${index}`}
                  checked={isChecked}
                  onCheckedChange={(checked) =>
                    handleMultipleChoice(option.charAt(0), checked as boolean)
                  }
                />
                <Label
                  htmlFor={`option-${index}`}
                  className="flex-1 cursor-pointer"
                >
                  {option}
                </Label>
              </div>
            );
          })}
          <p className="text-sm text-muted-foreground">
            Select all that apply
          </p>
        </div>
      )}

      {question.type === 'true_false' && (
        <div className="space-y-3">
          <Button
            variant={currentAnswer?.answer === 'true' ? 'default' : 'outline'}
            className="w-full justify-start text-left h-auto p-4"
            onClick={() => handleTrueFalse('true')}
          >
            True
          </Button>
          <Button
            variant={currentAnswer?.answer === 'false' ? 'default' : 'outline'}
            className="w-full justify-start text-left h-auto p-4"
            onClick={() => handleTrueFalse('false')}
          >
            False
          </Button>
        </div>
      )}

      {question.type === 'fill_blank' && (
        <div className="space-y-2">
          <Input
            placeholder="Enter your answer..."
            value={(currentAnswer?.answer as string) || ''}
            onChange={(e) => handleTextAnswer(e.target.value)}
            className="text-lg"
          />
        </div>
      )}

      {question.type === 'short_answer' && (
        <div className="space-y-2">
          <Textarea
            placeholder="Enter your answer..."
            value={(currentAnswer?.answer as string) || ''}
            onChange={(e) => handleTextAnswer(e.target.value)}
            rows={5}
            className="resize-none"
          />
          <p className="text-sm text-muted-foreground">
            Write a brief but complete answer
          </p>
        </div>
      )}
    </div>
  );
}
