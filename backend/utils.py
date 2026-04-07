import yfinance as yf
import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime, timedelta

def fetch_stock_data(ticker: str, period="1y", interval="1d"):
    """Fetch historical stock data using yfinance."""
    stock = yf.Ticker(ticker)
    df = stock.history(period=period, interval=interval)
    if df.empty:
        raise ValueError(f"No data found for ticker: {ticker}")
    return df

def get_live_price(ticker: str):
    """Fetch real-time stock price and metadata."""
    stock = yf.Ticker(ticker)
    info = stock.info
    # Use fast_info if available or the latest data point
    current_price = info.get("regularMarketPrice") or info.get("currentPrice")
    if current_price is None:
        # Fallback to last data point
        df = stock.history(period="1d")
        if not df.empty:
            current_price = df["Close"].iloc[-1]
    
    return {
        "ticker": ticker,
        "current_price": current_price,
        "previous_close": info.get("previousClose"),
        "percent_change": info.get("regularMarketChangePercent") or 0,
        "volume": info.get("regularMarketVolume") or info.get("volume"),
        "name": info.get("longName") or ticker
    }

def prepare_data(df: pd.DataFrame, window_size=60):
    """Normalize data and create sequences for LSTM."""
    data = df["Close"].values.reshape(-1, 1)
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled_data = scaler.fit_transform(data)
    
    X, y = [], []
    for i in range(window_size, len(scaled_data)):
        X.append(scaled_data[i-window_size:i, 0])
        y.append(scaled_data[i, 0])
    
    return np.array(X), np.array(y), scaler, scaled_data

def get_forecast_dates(start_date, days=7):
    """Generate future dates for prediction."""
    return [(start_date + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(1, days + 1)]
