import React, { useState } from 'react';
import { Search, Moon, Sun, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';

interface NavbarProps {
  onSearch: (ticker: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export function Navbar({ onSearch, isDarkMode, toggleDarkMode }: NavbarProps) {
  const [ticker, setTicker] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticker.trim()) {
      onSearch(ticker.toUpperCase());
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3 font-bold text-xl tracking-tight text-primary">
          <img src="/logo.png" alt="Logo" className="h-8 w-8 rounded-lg shadow-lg" />
          <span>AI Stock Predictor</span>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 max-w-lg">
          <form onSubmit={handleSubmit} className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search ticker (e.g. AAPL, TSLA, RELIANCE.NS)"
              className="w-full pl-10 pr-4 py-2 bg-secondary border-none rounded-full focus:ring-2 focus:ring-primary transition-all outline-none text-sm"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-secondary transition-colors"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </nav>
  );
}
