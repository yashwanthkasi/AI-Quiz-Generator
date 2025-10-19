'use client';

import Link from 'next/link';
import { Brain, History, Home } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-primary" />
          <span className="font-bold text-xl">AI Quiz Generator</span>
        </Link>

        <div className="flex items-center space-x-2">
          <Button
            variant={pathname === '/' ? 'default' : 'ghost'}
            size="sm"
            asChild
          >
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              Home
            </Link>
          </Button>
          <Button
            variant={pathname === '/history' ? 'default' : 'ghost'}
            size="sm"
            asChild
          >
            {/* <Link href="/history">
              <History className="h-4 w-4 mr-2" />
              History
            </Link> */}
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
