import React from 'react';
import { Star, History, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { cn, formatPercent } from '../lib/utils';

interface SidebarProps {
  watchlist: string[];
  recentSearches: string[];
  onSelect: (ticker: string) => void;
  onRemoveFromWatchlist: (ticker: string) => void;
  watchlistData: Record<string, { current: number; change: number }>;
}

export function Sidebar({
  watchlist,
  recentSearches,
  onSelect,
  onRemoveFromWatchlist,
  watchlistData,
}: SidebarProps) {
  return (
    <aside className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r bg-background flex flex-col transition-transform lg:translate-x-0 -translate-x-full">
      <div className="p-4 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
        <section>
          <div className="flex items-center gap-2 text-foreground font-semibold mb-4 px-2">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span>Watchlist</span>
          </div>
          <div className="space-y-1">
            {watchlist.length === 0 ? (
              <p className="px-2 text-xs text-muted-foreground animate-fade-in">No stocks in watchlist</p>
            ) : (
              watchlist.map((ticker) => {
                const data = watchlistData[ticker];
                return (
                  <div
                    key={ticker}
                    className="group flex items-center justify-between p-2 rounded-lg hover:bg-secondary cursor-pointer transition-all animate-slide-up"
                    onClick={() => onSelect(ticker)}
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-sm tracking-tight">{ticker}</span>
                      {data && (
                        <div className="flex items-center gap-1">
                           <span className={cn(
                             "text-[10px] flex items-center font-medium",
                             data.change >= 0 ? "text-green-500" : "text-red-500"
                           )}>
                             {data.change >= 0 ? <TrendingUp className="h-2 w-2 mr-0.5" /> : <TrendingDown className="h-2 w-2 mr-0.5" />}
                             {formatPercent(data.change)}
                           </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFromWatchlist(ticker);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 text-foreground font-semibold mb-4 px-2">
            <History className="h-4 w-4 text-primary" />
            <span>Recent Searches</span>
          </div>
          <div className="space-y-1">
            {recentSearches.length === 0 ? (
              <p className="px-2 text-xs text-muted-foreground animate-fade-in">No recent searches</p>
            ) : (
              recentSearches.map((ticker) => (
                <button
                  key={ticker}
                  onClick={() => onSelect(ticker)}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-secondary text-sm text-muted-foreground hover:text-foreground transition-all animate-slide-up capitalize"
                >
                  {ticker}
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </aside>
  );
}
