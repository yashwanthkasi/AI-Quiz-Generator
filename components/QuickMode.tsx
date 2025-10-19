'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2, Sparkles } from 'lucide-react';
import { useQuiz } from '@/contexts/QuizContext';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { QuestionType, DifficultyLevel } from '@/lib/types';

const questionTypeOptions = [
  { value: 'mcq_single' as QuestionType, label: 'Multiple Choice' },
  { value: 'true_false' as QuestionType, label: 'True/False' },
  { value: 'fill_blank' as QuestionType, label: 'Fill in the Blanks' },
];

export function QuickMode() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('mixed');
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(['mcq_single', 'true_false']);
  const { setCurrentQuiz } = useQuiz();
  const router = useRouter();

  const toggleQuestionType = (type: QuestionType) => {
    setQuestionTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    if (questionTypes.length === 0) {
      toast.error('Please select at least one question type');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'quick',
          topic: topic.trim(),
          settings: {
            questionTypes,
            numberOfQuestions: 10,
            difficulty,
            focusArea: 'mixed',
          },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate quiz');
      }

      const quiz = await response.json();
      setCurrentQuiz(quiz);
      toast.success('Quiz generated successfully!');
      router.push('/quiz');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Quiz me on...</label>
        <Input
          placeholder="e.g., World War II, Python Programming, Cell Biology"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          className="text-lg py-6"
        />
        <p className="text-xs text-muted-foreground">
          Enter any topic and we&apos;ll generate a 10-question quiz for you
        </p>
      </div>

      <div className="space-y-3">
        <Label>Question Types</Label>
        <div className="flex flex-wrap gap-3">
          {questionTypeOptions.map((option) => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={option.value}
                checked={questionTypes.includes(option.value)}
                onCheckedChange={() => toggleQuestionType(option.value)}
              />
              <label
                htmlFor={option.value}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {option.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="difficulty">Difficulty Level</Label>
        <Select value={difficulty} onValueChange={(value) => setDifficulty(value as DifficultyLevel)}>
          <SelectTrigger id="difficulty">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
            <SelectItem value="mixed">Mixed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        onClick={handleGenerate}
        disabled={loading || !topic.trim() || questionTypes.length === 0}
        size="lg"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Generating Quiz...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            Generate Quiz
          </>
        )}
      </Button>

      <div className="flex flex-wrap gap-2 pt-2">
        <p className="text-sm text-muted-foreground w-full">Try these topics:</p>
        {['JavaScript Basics', 'World History', 'Human Anatomy', 'Climate Change'].map((example) => (
          <Button
            key={example}
            variant="outline"
            size="sm"
            onClick={() => setTopic(example)}
            disabled={loading}
          >
            {example}
          </Button>
        ))}
      </div>
    </div>
  );
}
