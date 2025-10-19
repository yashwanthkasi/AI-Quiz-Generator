'use client';

import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Trophy, BookOpen, TrendingUp, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { QuizAttempt } from '@/lib/types';

export default function HistoryPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    totalQuestions: 0,
  });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .select('*')
        .order('completed_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setAttempts(data || []);
      calculateStats(data || []);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: QuizAttempt[]) => {
    if (data.length === 0) {
      setStats({ totalAttempts: 0, averageScore: 0, totalQuestions: 0 });
      return;
    }

    const totalScore = data.reduce((sum, attempt) => sum + attempt.score, 0);
    const totalQuestions = data.reduce((sum, attempt) => sum + attempt.total_questions, 0);

    setStats({
      totalAttempts: data.length,
      averageScore: Math.round(totalScore / data.length),
      totalQuestions,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Quiz History</h1>
            <p className="text-muted-foreground">
              Track your learning progress and review past attempts
            </p>
          </div>

          {attempts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Total Attempts</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-primary" />
                    {stats.totalAttempts}
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Average Score</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2">
                    <TrendingUp className="h-6 w-6 text-primary" />
                    {stats.averageScore}%
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Total Questions</CardDescription>
                  <CardTitle className="text-3xl flex items-center gap-2">
                    <BookOpen className="h-6 w-6 text-primary" />
                    {stats.totalQuestions}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>
          )}

          {attempts.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Trophy className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No Quiz History Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Complete your first quiz to see your history here
                </p>
                <Button asChild>
                  <a href="/">Create a Quiz</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {attempts.map((attempt) => (
                <Card key={attempt.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{attempt.quiz_title}</h3>
                          <Badge variant="secondary">{attempt.topic}</Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {formatDate(attempt.completed_at)}
                          </div>
                          <div>
                            {attempt.total_questions} questions
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <div className={`text-3xl font-bold ${getScoreColor(attempt.score)}`}>
                            {attempt.score}%
                          </div>
                          <div className="text-xs text-muted-foreground">Score</div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <div className="text-xl font-semibold text-green-600">
                              {attempt.correct_answers}
                            </div>
                            <div className="text-xs text-muted-foreground">Correct</div>
                          </div>
                          <div>
                            <div className="text-xl font-semibold text-red-600">
                              {attempt.incorrect_answers}
                            </div>
                            <div className="text-xs text-muted-foreground">Wrong</div>
                          </div>
                          <div>
                            <div className="text-xl font-semibold text-yellow-600">
                              {attempt.skipped_answers}
                            </div>
                            <div className="text-xs text-muted-foreground">Skipped</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
