# Network Stability Predictor

A full-stack, multi-location AI-powered network stability prediction system that collects network and weather data from multiple locations, trains a general ML model, and provides real-time predictions with live alerts in a modern dashboard.

## 🎯 Features

- **Multi-Location Support**: Monitor network stability across multiple geographic locations
- **Real-Time Data Collection**: Automated collection of network metrics and weather data every 60 seconds
- **AI-Powered Predictions**: RandomForest ML model trained on historical data
- **Live Dashboard**: React-based dashboard with real-time updates and alerts
- **Weather Integration**: OpenWeatherMap API integration for weather-aware predictions
- **Historical Analysis**: View trends and patterns with interactive charts
- **Smart Alerts**: Automatic alerts for network instability conditions

## 📁 Project Structure

```
network-stability/
├── backend/
│   ├── collectors/
│   │   ├── network_collector.py      # Network metrics collection
│   │   ├── weather_collector.py      # Weather data collection
│   │   └── collector_runner.py       # Orchestrates data collection
│   ├── model/
│   │   ├── train_model.py            # ML model training
│   │   └── model.pkl                 # Trained model (generated)
│   ├── api/
│   │   └── server.py                 # FastAPI REST server
│   ├── utils/
│   │   └── db.py                     # Database operations
│   ├── data/
│   │   └── collected_data.db         # SQLite database (generated)
│   ├── requirements.txt
│   └── README.md
└── frontend/
    ├── src/
    │   ├── api.js                    # API client
    │   ├── App.jsx                   # Main app component
    │   ├── main.jsx                  # Entry point
    │   ├── index.css                 # Tailwind styles
    │   ├── components/
    │   │   ├── LocationCard.jsx      # Location card component
    │   │   ├── StatusCard.jsx        # Status indicator
    │   │   ├── MetricCard.jsx        # Metric display
    │   │   └── WeatherCard.jsx       # Weather display
    │   └── pages/
    │       ├── Dashboard.jsx          # Main dashboard
    │       └── LocationDetails.jsx    # Location detail view
    ├── package.json
    └── vite.config.js
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+**
- **Node.js 16+** and npm
- **OpenWeatherMap API Key** (optional, get free key at https://openweathermap.org/api)
- **speedtest-cli** (optional, for bandwidth testing)

### Backend Setup

1. **Install Python dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Set environment variable (optional):**
```bash
# Windows PowerShell
$env:OPENWEATHER_API_KEY="your_api_key_here"

# Linux/Mac
export OPENWEATHER_API_KEY="your_api_key_here"
```

3. **Start data collection for a location:**
```bash
python collectors/collector_runner.py "NYC-01" 40.7128 -74.0060 60
```

This starts collecting data for New York City every 60 seconds. Run multiple collectors in separate terminals for different locations.

4. **Train the ML model** (after collecting some data):
```bash
python model/train_model.py
```

5. **Start the API server:**
```bash
python api/server.py
```

Or using uvicorn:
```bash
uvicorn api.server:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup

1. **Install dependencies:**
```bash
cd frontend
npm install
```

2. **Start development server:**
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 📊 Data Schema

The system collects and stores the following data:

| Field | Type | Description |
|-------|------|-------------|
| `timestamp` | TEXT | ISO format timestamp |
| `location_id` | TEXT | Unique location identifier |
| `latitude`, `longitude` | REAL | GPS coordinates |
| `latency` | REAL | Network latency (ms) |
| `jitter` | REAL | Jitter (std dev of latency) |
| `packet_loss` | REAL | Packet loss percentage |
| `download`, `upload` | REAL | Bandwidth (Mbps) |
| `hops` | INTEGER | Number of network hops |
| `temp`, `humidity` | REAL | Temperature (°C), Humidity (%) |
| `wind`, `rain` | REAL | Wind speed (m/s), Rain (mm) |
| `pressure` | REAL | Atmospheric pressure (hPa) |
| `clouds` | INTEGER | Cloud coverage (%) |
| `weather_alert` | INTEGER | Severe weather flag (0/1) |
| `stability_label` | INTEGER | Calculated label (0=stable, 1=unstable) |

### Stability Label Rules

The system automatically calculates `stability_label`:
- **Unstable (1)** if:
  - `latency > 150ms` OR
  - `packet_loss > 2%` OR
  - `download < 5 Mbps`
- **Stable (0)** otherwise

## 🤖 ML Model

The system uses a **RandomForestClassifier** trained on:
- **Features**: latency, jitter, packet_loss, download, upload, hops, temp, humidity, wind, rain, pressure, clouds
- **Target**: stability_label
- **Training**: General model for all locations (not location-specific)

The model learns patterns across all locations and can predict stability for any location based on current network and weather conditions.

## 🚨 Alert System

Alerts are triggered when:
- ML model predicts unstable network
- `packet_loss > 5%`
- `latency > 200ms`
- `weather_alert = 1` (severe weather conditions)

Alerts appear as:
- Red banners in the dashboard
- Blinking status indicators
- Warning badges on location cards

## 📡 API Endpoints

### `GET /locations`
Returns all locations with latest metrics and predictions.

### `GET /predict?location_id=<id>`
Get prediction for a specific location.

### `GET /history?location_id=<id>&last_hours=24`
Get historical data for a location (default: last 24 hours).

See `backend/README.md` for detailed API documentation.

## 🎨 Frontend Features

- **Dashboard**: Grid view of all locations with status indicators
- **Location Details**: Detailed view with:
  - Real-time metrics
  - Weather conditions
  - Historical charts (latency, jitter, packet loss, download speed)
  - Alert notifications
- **Auto-refresh**: Updates every 30 seconds
- **Responsive Design**: Works on desktop and mobile

## 🔧 Architecture

```
┌──────────────┐
│  Collectors  │──┐
│  (Multiple   │  │
│  Locations)  │  │
└──────────────┘  │
                  ▼
         ┌─────────────────┐
         │   SQLite DB     │
         │  (Time-series)  │
         └────────┬────────┘
                  │
         ┌────────┴────────┐
         │                 │
         ▼                 ▼
    ┌─────────┐      ┌──────────┐
    │   ML    │      │  FastAPI │
    │  Model  │      │   API    │
    └─────────┘      └────┬─────┘
                          │
                          ▼
                   ┌──────────────┐
                   │   React      │
                   │  Frontend    │
                   └──────────────┘
```

## 📝 Usage Examples

### Running Multiple Collectors

```bash
# Terminal 1 - New York
python collectors/collector_runner.py "NYC-01" 40.7128 -74.0060 60

# Terminal 2 - London
python collectors/collector_runner.py "LON-01" 51.5074 -0.1278 60

# Terminal 3 - Tokyo
python collectors/collector_runner.py "TOK-01" 35.6762 139.6503 60
```

### Training with More Data

Collect data for at least 50-100 samples per location before training for better accuracy. The model improves with more diverse data.

### Customizing Collection Interval

Change the last parameter (default 60 seconds):
```bash
python collectors/collector_runner.py "NYC-01" 40.7128 -74.0060 120  # Every 2 minutes
```

## 🐛 Troubleshooting

**Collector not working:**
- Check internet connection
- Verify OpenWeatherMap API key (or it uses mock data)
- Ensure speedtest-cli is installed for bandwidth tests

**Model training fails:**
- Ensure you have collected data first
- Check database file exists in `backend/data/`

**Frontend can't connect:**
- Verify backend API is running on port 8000
- Check CORS settings in `api/server.py`
- Check browser console for errors

**No data showing:**
- Ensure collectors are running
- Check database has data: `sqlite3 backend/data/collected_data.db "SELECT COUNT(*) FROM network_data;"`
- Verify model is trained: check `backend/model/model.pkl` exists

## 📄 License

This project is open source and available for educational and commercial use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on the repository.

---

**Built with:** Python, FastAPI, React, Tailwind CSS, Recharts, scikit-learn, SQLite

