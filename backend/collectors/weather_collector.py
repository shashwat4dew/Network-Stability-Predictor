import requests
import os
from typing import Dict, Optional

# OpenWeatherMap API key - should be set as environment variable
API_KEY = os.getenv("OPENWEATHER_API_KEY", "")
API_BASE = "https://api.openweathermap.org/data/2.5/weather"

def collect_weather(latitude: float, longitude: float) -> Dict:
    """Collect weather data from OpenWeatherMap API"""
    if not API_KEY:
        print("Warning: OPENWEATHER_API_KEY not set, using mock data")
        return get_mock_weather()
    
    try:
        params = {
            "lat": latitude,
            "lon": longitude,
            "appid": API_KEY,
            "units": "metric"
        }
        
        response = requests.get(API_BASE, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        # Extract weather data
        temp = data.get("main", {}).get("temp", 0)
        humidity = data.get("main", {}).get("humidity", 0)
        pressure = data.get("main", {}).get("pressure", 0)
        wind = data.get("wind", {}).get("speed", 0)
        clouds = data.get("clouds", {}).get("all", 0)
        
        # Rain data (may not always be present)
        rain = 0
        if "rain" in data:
            rain = data["rain"].get("1h", 0) or data["rain"].get("3h", 0) or 0
        
        # Weather alert flag (1 if severe weather conditions)
        weather_alert = 0
        weather_main = data.get("weather", [{}])[0].get("main", "").lower()
        if weather_main in ["thunderstorm", "extreme"]:
            weather_alert = 1
        elif wind > 20 or rain > 10:  # High wind or heavy rain
            weather_alert = 1
        
        return {
            "temp": round(temp, 2),
            "humidity": round(humidity, 2),
            "wind": round(wind, 2),
            "rain": round(rain, 2),
            "pressure": round(pressure, 2),
            "clouds": int(clouds),
            "weather_alert": weather_alert
        }
    except Exception as e:
        print(f"Weather API error: {e}, using mock data")
        return get_mock_weather()

def get_mock_weather() -> Dict:
    """Return mock weather data for testing"""
    import random
    return {
        "temp": round(random.uniform(15, 30), 2),
        "humidity": round(random.uniform(40, 80), 2),
        "wind": round(random.uniform(0, 15), 2),
        "rain": round(random.uniform(0, 5), 2),
        "pressure": round(random.uniform(980, 1020), 2),
        "clouds": random.randint(0, 100),
        "weather_alert": 0
    }

if __name__ == "__main__":
    # Test with a sample location (San Francisco)
    weather = collect_weather(37.7749, -122.4194)
    print(weather)

