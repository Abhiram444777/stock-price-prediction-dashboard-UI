import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { StockChart } from "./components/StockChart";
import { PredictionSection } from "./components/PredictionSection";
import { stockApi } from "./lib/api";
import type { StockInfo, PredictionResponse, HistoryPoint } from "./lib/api";
import { cn } from "./lib/utils";
import { TrendingUp, TrendingDown, Volume2, Landmark, Clock, ArrowLeftRight, Heart, BellOff, Loader2, Database } from "lucide-react";
import { formatCurrency, formatPercent } from "./lib/utils";
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getRecentSearches,
  addRecentSearch,
  savePrediction,
} from "./lib/firestore";

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem("theme");
      return saved ? saved === "dark" : true;
    } catch { return true; }
  });

  const [ticker, setTicker] = useState("AAPL");
  const [stockInfo, setStockInfo] = useState<StockInfo | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [period, setPeriod] = useState("1y");
  const [isLoading, setIsLoading] = useState(true);
  const [isPredicting, setIsPredicting] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(["AAPL", "TSLA", "MSFT"]);
  const [watchlist, setWatchlist] = useState<string[]>(["AAPL", "RELIANCE.NS"]);
  const [watchlistData, setWatchlistData] = useState<Record<string, { current: number; change: number }>>({});
  const [error, setError] = useState<string | null>(null);
  const [firebaseStatus, setFirebaseStatus] = useState<"syncing" | "synced" | "error" | "idle">("idle");

  // ─── Load watchlist & recent searches from Firestore on mount ───
  useEffect(() => {
    const loadFromFirestore = async () => {
      try {
        setFirebaseStatus("syncing");
        const [fbWatchlist, fbRecent] = await Promise.all([
          getWatchlist(),
          getRecentSearches(),
        ]);
        if (fbWatchlist.length > 0) setWatchlist(fbWatchlist);
        if (fbRecent.length > 0) setRecentSearches(fbRecent);
        setFirebaseStatus("synced");
      } catch (err) {
        console.warn("Firebase load failed, using defaults:", err);
        setFirebaseStatus("error");
      }
    };
    loadFromFirestore();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // ─── Fetch stock data ───
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [infoRes, historyRes] = await Promise.all([
          stockApi.getStock(ticker),
          stockApi.getHistory(ticker, period),
        ]);
        setStockInfo(infoRes.data);
        setHistory(historyRes.data);
        
        // Save recent search to Firestore
        setRecentSearches(prev => {
          const next = [ticker, ...prev.filter(t => t !== ticker)].slice(0, 5);
          return next;
        });
        addRecentSearch(ticker).catch(console.warn);
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to fetch stock data. Check the ticker symbol.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [ticker, period]);

  // ─── Fetch prediction & save to Firestore ───
  useEffect(() => {
    const fetchPrediction = async () => {
      setIsPredicting(true);
      try {
        const res = await stockApi.predictStock(ticker);
        setPrediction(res.data);

        // Save prediction to Firestore
        savePrediction({
          ticker,
          currentPrice: res.data.current_price,
          predictedPrices: res.data.predicted_prices,
          dates: res.data.dates,
          rmse: res.data.rmse,
          mae: res.data.mae,
          confidence: res.data.confidence,
        }).catch(console.warn);
      } catch (err) {
        console.error("Prediction failed:", err);
      } finally {
        setIsPredicting(false);
      }
    };

    fetchPrediction();
  }, [ticker]);

  // ─── Fetch watchlist prices ───
  useEffect(() => {
    const fetchWatchlistData = async () => {
      const data: Record<string, { current: number; change: number }> = {};
      await Promise.all(watchlist.map(async (t) => {
        try {
          const res = await stockApi.getStock(t);
          data[t] = { current: res.data.current_price, change: res.data.percent_change };
        } catch (e) {}
      }));
      setWatchlistData(data);
    };

    fetchWatchlistData();
    const interval = setInterval(fetchWatchlistData, 30000);
    return () => clearInterval(interval);
  }, [watchlist]);

  // ─── Watchlist toggle with Firestore sync ───
  const toggleWatchlist = async (t: string) => {
    const isAdding = !watchlist.includes(t);
    setWatchlist(prev => isAdding ? [...prev, t] : prev.filter(x => x !== t));
    try {
      if (isAdding) {
        await addToWatchlist(t);
      } else {
        await removeFromWatchlist(t);
      }
    } catch (err) {
      console.warn("Firestore watchlist sync failed:", err);
    }
  };

  const handleExport = () => stockApi.exportPredictions(ticker);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Navbar 
        onSearch={setTicker} 
        isDarkMode={isDarkMode} 
        toggleDarkMode={() => setIsDarkMode(!isDarkMode)} 
      />
      
      <Sidebar 
        watchlist={watchlist} 
        recentSearches={recentSearches} 
        onSelect={setTicker} 
        onRemoveFromWatchlist={toggleWatchlist} 
        watchlistData={watchlistData} 
      />

      <main className="lg:pl-64 pt-6 transition-all">
        <div className="container px-4 max-w-6xl space-y-8 animate-fade-in">
          {/* Firebase sync indicator */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Database className="h-3 w-3" />
            <span>
              {firebaseStatus === "syncing" && "Syncing with Firebase..."}
              {firebaseStatus === "synced" && "✓ Connected to Firebase"}
              {firebaseStatus === "error" && "⚠ Firebase offline – using local data"}
              {firebaseStatus === "idle" && ""}
            </span>
          </div>

          {error ? (
             <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl flex items-center gap-3">
               <BellOff className="h-5 w-5" />
               <p className="font-bold">{error}</p>
             </div>
          ) : stockInfo ? (
            <>
              <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-extrabold tracking-tight">{stockInfo.name}</h1>
                    <span className="bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">{stockInfo.ticker}</span>
                    <button 
                      onClick={() => toggleWatchlist(ticker)}
                      className={cn(
                        "p-2 rounded-full transition-colors",
                        watchlist.includes(ticker) ? "text-yellow-500 fill-yellow-500 bg-yellow-500/10" : "text-muted-foreground hover:bg-secondary"
                      )}
                    >
                      <Heart className="h-5 w-5" />
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                    <Landmark className="h-4 w-4" /> Market Data Provided by Yahoo Finance
                  </p>
                </div>

                <div className="flex flex-col md:items-end group cursor-default">
                  <div className="text-4xl font-black tracking-tighter flex items-end gap-2 group-hover:scale-110 transition-transform origin-right">
                    {formatCurrency(stockInfo.current_price)}
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 font-bold text-sm",
                    stockInfo.percent_change >= 0 ? "text-green-500" : "text-red-500"
                  )}>
                    {stockInfo.percent_change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {formatPercent(stockInfo.percent_change)} Today
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard icon={<Clock className="h-4 w-4" />} label="Market Cap" value="2.85T" />
                <MetricCard icon={<Volume2 className="h-4 w-4" />} label="Volume" value={stockInfo.volume.toLocaleString()} />
                <MetricCard icon={<ArrowLeftRight className="h-4 w-4" />} label="Prev Close" value={formatCurrency(stockInfo.previous_close)} />
                <MetricCard icon={<TrendingUp className="h-4 w-4" />} label="P/E Ratio" value="28.4" />
              </div>

              <section>
                <StockChart 
                  data={history} 
                  ticker={stockInfo.ticker} 
                  period={period} 
                  onPeriodChange={setPeriod} 
                  isLoading={isLoading} 
                />
              </section>

              <section>
                <PredictionSection 
                  ticker={ticker}
                  predictions={prediction?.predicted_prices || []}
                  dates={prediction?.dates || []}
                  rmse={prediction?.rmse || 0}
                  mae={prediction?.mae || 0}
                  confidence={prediction?.confidence || 0}
                  currentPrice={stockInfo.current_price}
                  onExport={handleExport}
                  isLoading={isPredicting}
                />
              </section>
            </>
          ) : (
            <div className="h-[400px] flex items-center justify-center flex-col gap-4">
               <Loader2 className="h-10 w-10 text-primary animate-spin" />
               <p className="text-muted-foreground font-medium animate-pulse">Initializing dashboard...</p>
            </div>
          )}
        </div>
        <footer className="container px-4 py-8 mt-12 border-t text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} AI Stock Predictor. Powered by LSTM Neural Networks & yfinance API. Data synced with Firebase.
        </footer>
      </main>
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <article className="bg-card border border-border rounded-xl p-4 shadow-sm hover:ring-2 hover:ring-primary/20 transition-all group overflow-hidden relative">
      <div className="absolute -right-2 -bottom-2 text-primary opacity-5 transform group-hover:scale-150 transition-transform">
        {icon}
      </div>
      <div className="flex items-center gap-2 text-muted-foreground font-bold text-[10px] uppercase tracking-wider mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <p className="text-xl font-extrabold tracking-tight text-foreground uppercase">{value}</p>
    </article>
  );
}
