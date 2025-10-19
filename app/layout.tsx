import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { QuizProvider } from '@/contexts/QuizContext';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Quiz Generator - Create Smart Quizzes Instantly',
  description: 'Generate custom quizzes with AI. Upload your study materials or choose a topic and get intelligent quizzes instantly.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <QuizProvider>
            {children}
            <Toaster />
          </QuizProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
