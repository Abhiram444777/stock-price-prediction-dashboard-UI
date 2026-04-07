# AI Stock Price Prediction Dashboard

A full-stack, production-ready fintech dashboard built with React, Tailwind CSS, and Flask. It uses an LSTM-based simulation for stock price forecasting and fetches real-time data from Yahoo Finance.

## Features
- **Real-time Data**: Live stock prices, volume, and percentage changes.
- **AI Predictions**: 7-day future price forecasting using LSTM logic.
- **Interactive Charts**: Historical data visualization and future forecast charts using Recharts.
- **Premium UI**: Modern dark mode design, smooth animations (Framer Motion), and responsive layout.
- **Watchlist**: Persistent watchlist and recent search history.
- **Export**: Download prediction data as CSV.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS v4, Lucide Icons, Recharts, Axios, Framer Motion.
- **Backend**: Python, Flask, Flask-CORS, Requests (direct Yahoo Finance API integration).

## Setup Instructions

### Backend
1. Navigate to the `backend` directory.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the Flask server:
   ```bash
   python main.py
   ```
   *The backend will run on `http://localhost:8000`.*

### Frontend
1. Navigate to the `frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:3000`.*

## Project Structure
- `backend/`: Flask API and stock data logic.
- `frontend/`: React application with components and styling.
- `frontend/src/components/`: Reusable UI components (Navbar, Sidebar, Charts, etc.).
- `frontend/src/lib/`: API services and utility functions.
