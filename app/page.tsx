'use client';

import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { QuickMode } from '@/components/QuickMode';
import { AdvancedMode } from '@/components/AdvancedMode';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, BookOpen, Trophy, Zap } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('quick');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Navigation />

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
              AI Quiz Generator
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Create intelligent quizzes instantly with AI. Simply enter a topic or upload your study materials.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <Zap className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Lightning Fast</CardTitle>
                <CardDescription>
                  Generate quizzes in seconds with advanced AI
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <BookOpen className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Smart Learning</CardTitle>
                <CardDescription>
                  Adaptive questions based on your content
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Trophy className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Track Progress</CardTitle>
                <CardDescription>
                  Monitor your learning journey over time
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Create Your Quiz
              </CardTitle>
              <CardDescription>
                Choose between quick topic-based generation or advanced customization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="quick">Quick Mode</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced Mode</TabsTrigger>
                </TabsList>
                <TabsContent value="quick" className="mt-6">
                  <QuickMode />
                </TabsContent>
                <TabsContent value="advanced" className="mt-6">
                  <AdvancedMode />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Choose Your Topic</h3>
                  <p className="text-sm text-muted-foreground">
                    Enter a topic or paste your study materials
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Customize Settings</h3>
                  <p className="text-sm text-muted-foreground">
                    Select question types, difficulty, and number of questions
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Take the Quiz</h3>
                  <p className="text-sm text-muted-foreground">
                    Answer questions and get instant feedback with detailed explanations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
