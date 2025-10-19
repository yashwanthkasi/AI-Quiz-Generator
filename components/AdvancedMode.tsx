'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Slider } from './ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Loader2, Sparkles, Upload, HelpCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useQuiz } from '@/contexts/QuizContext';
import { toast } from 'sonner';
import { QuestionType, DifficultyLevel, FocusArea } from '@/lib/types';

const questionTypeOptions = [
  { value: 'mcq_single' as QuestionType, label: 'Multiple Choice (Single Answer)' },
  { value: 'mcq_multiple' as QuestionType, label: 'Multiple Choice (Multiple Answers)' },
  { value: 'true_false' as QuestionType, label: 'True/False' },
  { value: 'fill_blank' as QuestionType, label: 'Fill in the Blanks' },
  { value: 'short_answer' as QuestionType, label: 'Short Answer' },
];

export function AdvancedMode() {
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(['mcq_single', 'true_false']);
  const [numberOfQuestions, setNumberOfQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('mixed');
  const [focusArea, setFocusArea] = useState<FocusArea>('mixed');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const { setCurrentQuiz } = useQuiz();
  const router = useRouter();

  const toggleQuestionType = (type: QuestionType) => {
    setQuestionTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    try {
      const text = await file.text();
      setContent(text);
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Failed to read file');
    }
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
          mode: 'advanced',
          topic: topic.trim(),
          content: content.trim() || undefined,
          settings: {
            questionTypes,
            numberOfQuestions,
            difficulty,
            focusArea,
            additionalInstructions: additionalInstructions.trim() || undefined,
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
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="topic">Topic / Title *</Label>
        <Input
          id="topic"
          placeholder="e.g., Introduction to Machine Learning"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Study Material (Optional)</Label>
        <Textarea
          id="content"
          placeholder="Paste your notes, textbook content, or any study material here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="resize-none"
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="h-4 w-4 mr-2" />
              Upload File (.txt, .md)
              <input
                id="file-upload"
                type="file"
                accept=".txt,.md"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </Button>
          <p className="text-xs text-muted-foreground">Max 5MB</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Label>Question Types *</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Select at least one question type</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="space-y-2">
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

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Number of Questions: {numberOfQuestions}</Label>
        </div>
        <Slider
          value={[numberOfQuestions]}
          onValueChange={(value) => setNumberOfQuestions(value[0])}
          min={5}
          max={50}
          step={5}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>5</span>
          <span>50</span>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Difficulty Level</Label>
        <RadioGroup value={difficulty} onValueChange={(value) => setDifficulty(value as DifficultyLevel)}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="beginner" id="beginner" />
            <label htmlFor="beginner" className="text-sm cursor-pointer">Beginner</label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="intermediate" id="intermediate" />
            <label htmlFor="intermediate" className="text-sm cursor-pointer">Intermediate</label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="advanced" id="advanced" />
            <label htmlFor="advanced" className="text-sm cursor-pointer">Advanced</label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="mixed" id="mixed" />
            <label htmlFor="mixed" className="text-sm cursor-pointer">Mixed</label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label htmlFor="focus">Focus Area</Label>
        <Select value={focusArea} onValueChange={(value) => setFocusArea(value as FocusArea)}>
          <SelectTrigger id="focus">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="conceptual">Conceptual Understanding</SelectItem>
            <SelectItem value="practical">Practical Application</SelectItem>
            <SelectItem value="mixed">Mixed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="instructions">Additional Instructions (Optional)</Label>
        <Textarea
          id="instructions"
          placeholder="Any specific requirements or focus areas for your quiz..."
          value={additionalInstructions}
          onChange={(e) => setAdditionalInstructions(e.target.value)}
          rows={3}
        />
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
    </div>
  );
}
