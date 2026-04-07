import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  Dot,
} from "recharts";
import { formatCurrency, cn } from "../lib/utils";
import type { HistoryPoint } from "../lib/api";

interface StockChartProps {
  data: HistoryPoint[];
  ticker: string;
  period: string;
  onPeriodChange: (period: string) => void;
  isLoading: boolean;
}

const periods = ["1D", "1W", "1M", "1Y", "5Y"];

export function StockChart({
  data,
  ticker,
  period,
  onPeriodChange,
  isLoading,
}: StockChartProps) {
  const latestPrice = data.length > 0 ? data[data.length - 1].Close : 0;
  const firstPrice = data.length > 0 ? data[0].Close : 0;
  const isPositive = latestPrice >= firstPrice;

  if (isLoading) {
    return (
      <div className="w-full h-[400px] bg-secondary/20 rounded-xl animate-pulse flex items-center justify-center">
        <div className="text-muted-foreground animate-bounce font-medium">Crunching market data...</div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 p-6 bg-card rounded-xl border-border shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{ticker}</h2>
          <div className={cn(
             "text-sm font-medium",
             isPositive ? "text-green-500" : "text-red-500"
           )}>
             {isPositive ? "+" : ""}{((latestPrice - firstPrice) / firstPrice * 100).toFixed(2)}% ({period})
           </div>
        </div>
        <div className="flex bg-secondary p-1 rounded-lg">
          {periods.map((p) => (
            <button
              key={p}
              onClick={() => onPeriodChange(p)}
              className={cn(
                "px-3 py-1 rounded-md text-xs font-semibold transition-all",
                period === p
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[350px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={isPositive ? "rgb(34 197 94)" : "rgb(239 68 68)"}
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor={isPositive ? "rgb(34 197 94)" : "rgb(239 68 68)"}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
            <XAxis
              dataKey="Date"
              hide={true}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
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
                    <div className="bg-background border-border rounded-lg shadow-lg p-2 filter blur-0">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                        {payload[0].payload.Date}
                      </p>
                      <p className="text-sm font-bold text-foreground">
                        {formatCurrency(payload[0].value as number)}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="Close"
              stroke={isPositive ? "#22c55e" : "#ef4444"}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorPrice)"
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
