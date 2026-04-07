import os
from tensorflow.keras.models import Sequential, load_model, save_model
from tensorflow.keras.layers import LSTM, Dense, Dropout
import numpy as np

# Folder for saving models
MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODEL_DIR, exist_ok=True)

def build_lstm_model(input_shape):
    """Build a standard LSTM model for time series forecasting."""
    model = Sequential([
        LSTM(units=50, return_sequences=True, input_shape=input_shape),
        Dropout(0.2),
        LSTM(units=50, return_sequences=False),
        Dropout(0.2),
        Dense(units=25),
        Dense(units=1)
    ])
    model.compile(optimizer="adam", loss="mean_squared_error")
    return model

def get_model_path(ticker):
    """Return the absolute path to a ticker's saved model."""
    return os.path.join(MODEL_DIR, f"{ticker.upper()}.keras")

def train_and_save_model(ticker, X_train, y_train):
    """Train the LSTM model on provided data and save to disk."""
    X_train = np.reshape(X_train, (X_train.shape[0], X_train.shape[1], 1))
    model = build_lstm_model((X_train.shape[1], 1))
    model.fit(X_train, y_train, batch_size=32, epochs=5, verbose=0)
    
    path = get_model_path(ticker)
    model.save(path)
    return model

def load_or_train_model(ticker, X_train, y_train):
    """Load an existing model or train a new one if not found."""
    path = get_model_path(ticker)
    if os.path.exists(path):
        try:
            return load_model(path)
        except Exception as e:
            print(f"Error loading model: {e}")
            return train_and_save_model(ticker, X_train, y_train)
    else:
        return train_and_save_model(ticker, X_train, y_train)

def predict_future(model, last_sequence, scaler, days=7):
    """Predict future prices based on the last known sequence."""
    predictions = []
    current_batch = last_sequence.reshape(1, last_sequence.shape[0], 1)
    
    for _ in range(days):
        next_pred = model.predict(current_batch, verbose=0)[0]
        predictions.append(next_pred[0])
        
        # Update current batch: remove first element and append prediction
        # new_point: [[ [pred] ]] shape (1, 1, 1)
        new_point = next_pred.reshape(1, 1, 1)
        current_batch = np.append(current_batch[:, 1:, :], new_point, axis=1)
    
    return scaler.inverse_transform(np.array(predictions).reshape(-1, 1)).flatten().tolist()
