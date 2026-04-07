import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

export interface StockInfo {
  ticker: string;
  current_price: number;
  previous_close: number;
  percent_change: number;
  volume: number;
  name: string;
}

export interface PredictionResponse {
  ticker: string;
  current_price: number;
  predicted_prices: number[];
  dates: string[];
  rmse: number;
  mae: number;
  confidence: number;
}

export interface HistoryPoint {
  Date: string;
  Open: number;
  High: number;
  Low: number;
  Close: number;
  Volume: number;
}

export const stockApi = {
  getStock: (ticker: string) => api.get<StockInfo>(`/stock/${ticker}`),
  getHistory: (ticker: string, period = '1y') => api.get<HistoryPoint[]>(`/history/${ticker}?period=${period}`),
  predictStock: (ticker: string) => api.get<PredictionResponse>(`/predict/${ticker}`),
  exportPredictions: (ticker: string) => {
    window.open(`http://localhost:8000/export/${ticker}`, '_blank');
  },
};
