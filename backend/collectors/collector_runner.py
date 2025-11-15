import sys
import os
import time
from datetime import datetime

# Add backend directory to path for imports
backend_dir = os.path.join(os.path.dirname(__file__), '..')
sys.path.insert(0, backend_dir)

from collectors.network_collector import collect_network_metrics
from collectors.weather_collector import collect_weather
from utils.db import insert_sample

def run_collector(location_id: str, latitude: float, longitude: float, interval: int = 60):
    """Run the collector continuously, collecting data every interval seconds"""
    print(f"Starting collector for location {location_id} at ({latitude}, {longitude})")
    print(f"Collection interval: {interval} seconds")
    
    while True:
        try:
            print(f"\n[{datetime.now().isoformat()}] Collecting data...")
            
            # Collect network metrics
            network_data = collect_network_metrics()
            print(f"Network metrics: {network_data}")
            
            # Collect weather data
            weather_data = collect_weather(latitude, longitude)
            print(f"Weather data: {weather_data}")
            
            # Merge data
            merged_data = {
                "timestamp": datetime.now().isoformat(),
                "location_id": location_id,
                "latitude": latitude,
                "longitude": longitude,
                **network_data,
                **weather_data
            }
            
            # Save to database
            insert_sample(merged_data)
            print("Data saved to database")
            
            # Wait for next interval
            time.sleep(interval)
            
        except KeyboardInterrupt:
            print("\nCollector stopped by user")
            break
        except Exception as e:
            print(f"Error during collection: {e}")
            time.sleep(interval)

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python collector_runner.py <location_id> <latitude> <longitude> [interval]")
        sys.exit(1)
    
    location_id = sys.argv[1]
    latitude = float(sys.argv[2])
    longitude = float(sys.argv[3])
    interval = int(sys.argv[4]) if len(sys.argv) > 4 else 60
    
    run_collector(location_id, latitude, longitude, interval)

