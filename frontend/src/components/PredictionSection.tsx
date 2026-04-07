import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { formatCurrency, cn } from "../lib/utils";
import { MoveUpRight, Download, BrainCircuit, ShieldCheck, TrendingUp, TrendingDown } from "lucide-react";

interface PredictionSectionProps {
  ticker: string;
  predictions: number[];
  dates: string[];
  rmse: number;
  mae: number;
  confidence: number;
  currentPrice: number;
  onExport: () => void;
  isLoading: boolean;
}

export function PredictionSection({
  ticker,
  predictions,
  dates,
  rmse,
  mae,
  confidence,
  currentPrice,
  onExport,
  isLoading,
}: PredictionSectionProps) {
  if (isLoading) {
    return (
      <div className="w-full h-[450px] bg-secondary/20 rounded-xl animate-pulse flex flex-col items-center justify-center p-6 space-y-4">
        <BrainCircuit className="h-12 w-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium text-lg animate-pulse tracking-tight">AI is training on historical patterns...</p>
      </div>
    );
  }

  // Combine dates and prices into objects for Recharts
  const data = dates.map((date, index) => ({
    date,
    predicted: predictions[index],
  }));

  const lastPrediction = predictions[predictions.length - 1];
  const isGain = lastPrediction >= currentPrice;

  return (
    <div className="w-full space-y-6 pt-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-card border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-2 text-primary font-bold mb-1">
            <BrainCircuit className="h-4 w-4" />
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">LSTM AI Prediction</span>
          </div>
          <p className="text-2xl font-bold text-foreground">
            {formatCurrency(lastPrediction)}
          </p>
          <div className={cn(
             "text-sm font-medium flex items-center gap-1",
             isGain ? "text-green-500" : "text-red-500"
           )}>
             {isGain ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
             {isGain ? "Gain" : "Loss"} Expected: {formatCurrency(Math.abs(lastPrediction - currentPrice))}
           </div>
        </article>

        <article className="bg-card border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-2 text-primary font-bold mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Model Confidence</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{confidence}%</p>
          <div className="w-full bg-secondary h-1.5 rounded-full mt-2 overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-1000" 
              style={{ width: `${confidence}%` }}
            />
          </div>
        </article>

        <article className="bg-card border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-2 text-primary font-bold mb-1">
            <MoveUpRight className="h-4 w-4" />
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Accuracy (RMSE)</span>
          </div>
          <p className="text-2xl font-bold text-foreground">±{rmse}</p>
          <p className="text-xs text-muted-foreground mt-1">Mean Absolute Error: {mae}</p>
        </article>
      </div>

      <div className="bg-card border-border rounded-xl p-6 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Future Price Forecast (7 Days)</h3>
            <p className="text-xs text-muted-foreground">Neural sequence extrapolation based on recent volatility</p>
          </div>
          <button 
            onClick={onExport}
            className="flex items-center gap-2 bg-secondary hover:bg-muted text-foreground px-4 py-2 rounded-lg text-sm font-bold transition-all hover:scale-105"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                domain={["auto", "auto"]} 
                orientation="right"
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => formatCurrency(val)}
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-background border-border rounded-lg shadow-lg p-3">
                        <p className="text-xs font-bold text-muted-foreground mb-1">Forecasted for {payload[0].payload.date}</p>
                        <p className="text-lg font-bold text-primary">{formatCurrency(payload[0].value as number)}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--primary))", r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
                animationDuration={2000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
