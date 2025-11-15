# Network Stability Predictor - Backend

A multi-location AI-powered network stability prediction system that collects network and weather data, trains ML models, and provides predictions via REST API.

## Architecture

```
┌─────────────────┐
│   Collectors    │
│  (Network +     │
│   Weather)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   SQLite DB     │
│  (Time-series   │
│   data)         │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────┐
│  ML    │ │  FastAPI │
│ Model  │ │   API    │
└────────┘ └──────────┘
```

## Prerequisites

- Python 3.8+
- pip
- OpenWeatherMap API key (optional, will use mock data if not provided)
- speedtest-cli (optional, for bandwidth testing)

## Installation

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Set up environment variable (optional):
```bash
# Windows PowerShell
$env:OPENWEATHER_API_KEY="your_api_key_here"

# Linux/Mac
export OPENWEATHER_API_KEY="your_api_key_here"
```

Get your free API key from: https://openweathermap.org/api

## Usage

### 1. Run Data Collectors

Start collecting data for a location:

```bash
python collectors/collector_runner.py <location_id> <latitude> <longitude> [interval]

# Example:
python collectors/collector_runner.py "NYC-01" 40.7128 -74.0060 60
```

This will:
- Collect network metrics (latency, jitter, packet loss, bandwidth, hops) every 60 seconds
- Collect weather data from OpenWeatherMap API
- Store all data in SQLite database

**Run multiple collectors** for different locations in separate terminals.

### 2. Train the ML Model

After collecting some data (recommended: at least 50-100 samples), train the model:

```bash
python model/train_model.py
```

This will:
- Load all data from the database
- Train a RandomForestClassifier
- Save the model as `model/model.pkl`

### 3. Start the API Server

```bash
python api/server.py
```

Or using uvicorn directly:
```bash
uvicorn api.server:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at `http://localhost:8000`

### 4. API Endpoints

#### GET `/locations`
Returns all locations with their latest metrics and predictions.

**Response:**
```json
[
  {
    "location_id": "NYC-01",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timestamp": "2024-01-01T12:00:00",
    "status": "stable",
    "alert": false,
    "metrics": {
      "latency": 45.2,
      "jitter": 3.1,
      "packet_loss": 0.5,
      "download": 85.3,
      "upload": 42.1,
      "hops": 12
    },
    "weather": {
      "temp": 22.5,
      "humidity": 65.0,
      "wind": 8.2,
      "rain": 0.0,
      "pressure": 1013.2,
      "clouds": 30,
      "weather_alert": 0
    }
  }
]
```

#### GET `/predict?location_id=<id>`
Get prediction for a specific location.

**Response:**
```json
{
  "location_id": "NYC-01",
  "status": "stable",
  "alert": false,
  "metrics": {...},
  "weather": {...},
  "timestamp": "2024-01-01T12:00:00"
}
```

#### GET `/history?location_id=<id>&last_hours=24`
Get historical data for a location (default: last 24 hours).

**Response:**
```json
{
  "location_id": "NYC-01",
  "data": [
    {
      "timestamp": "...",
      "latency": 45.2,
      ...
    }
  ]
}
```

## Database Schema

The SQLite database (`data/collected_data.db`) contains a table `network_data` with:

- `timestamp` - ISO format timestamp
- `location_id` - Unique location identifier
- `latitude`, `longitude` - GPS coordinates
- `latency`, `jitter`, `packet_loss` - Network metrics
- `download`, `upload` - Bandwidth (Mbps)
- `hops` - Number of network hops
- `temp`, `humidity`, `wind`, `rain`, `pressure`, `clouds` - Weather data
- `weather_alert` - Flag for severe weather (0/1)
- `stability_label` - Calculated label (0=stable, 1=unstable)

**Stability Label Rules:**
- `stability_label = 1` (unstable) if:
  - `latency > 150ms` OR
  - `packet_loss > 2%` OR
  - `download < 5 Mbps`
- Otherwise `stability_label = 0` (stable)

## Alert Conditions

Alerts are triggered if:
- ML model predicts unstable
- `packet_loss > 5%`
- `latency > 200ms`
- `weather_alert = 1`

## Notes

- The collectors run continuously until stopped (Ctrl+C)
- Network collection may take 30-120 seconds per cycle (due to speedtest)
- Weather API has rate limits (free tier: 60 calls/minute)
- Model training requires at least some data in the database
- If speedtest-cli is not installed, bandwidth will default to 0

## Troubleshooting

**Collector errors:**
- Check internet connection
- Verify OpenWeatherMap API key is set (or it will use mock data)
- Ensure speedtest-cli is installed for accurate bandwidth tests

**Model training errors:**
- Ensure you have collected data first
- Check that database file exists and has data

**API errors:**
- Ensure model.pkl exists (train model first)
- Check database connection
- Verify CORS settings if frontend can't connect

