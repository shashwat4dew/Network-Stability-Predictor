import sqlite3
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'collected_data.db')

def get_connection():
    """Get database connection"""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def create_table():
    """Create the data table with the required schema"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS network_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            location_id TEXT NOT NULL,
            latitude REAL,
            longitude REAL,
            latency REAL,
            jitter REAL,
            packet_loss REAL,
            download REAL,
            upload REAL,
            hops INTEGER,
            temp REAL,
            humidity REAL,
            wind REAL,
            rain REAL,
            pressure REAL,
            clouds INTEGER,
            weather_alert INTEGER,
            stability_label INTEGER
        )
    ''')
    
    conn.commit()
    conn.close()

def insert_sample(data_dict: Dict):
    """Insert a sample data record"""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Calculate stability_label based on rules
    stability_label = 0  # stable by default
    if (data_dict.get('latency', 0) > 150 or 
        data_dict.get('packet_loss', 0) > 2 or 
        data_dict.get('download', 0) < 5):
        stability_label = 1  # unstable
    
    cursor.execute('''
        INSERT INTO network_data (
            timestamp, location_id, latitude, longitude,
            latency, jitter, packet_loss, download, upload, hops,
            temp, humidity, wind, rain, pressure, clouds, weather_alert, stability_label
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        data_dict.get('timestamp'),
        data_dict.get('location_id'),
        data_dict.get('latitude'),
        data_dict.get('longitude'),
        data_dict.get('latency'),
        data_dict.get('jitter'),
        data_dict.get('packet_loss'),
        data_dict.get('download'),
        data_dict.get('upload'),
        data_dict.get('hops'),
        data_dict.get('temp'),
        data_dict.get('humidity'),
        data_dict.get('wind'),
        data_dict.get('rain'),
        data_dict.get('pressure'),
        data_dict.get('clouds'),
        data_dict.get('weather_alert', 0),
        stability_label
    ))
    
    conn.commit()
    conn.close()

def get_latest_by_location(location_id: str) -> Optional[Dict]:
    """Get the latest record for a specific location"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT * FROM network_data
        WHERE location_id = ?
        ORDER BY timestamp DESC
        LIMIT 1
    ''', (location_id,))
    
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return dict(row)
    return None

def get_all_locations() -> List[Dict]:
    """Get all unique locations with their latest data"""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Get unique locations with their latest record
    cursor.execute('''
        SELECT n1.* FROM network_data n1
        INNER JOIN (
            SELECT location_id, MAX(timestamp) as max_timestamp
            FROM network_data
            GROUP BY location_id
        ) n2 ON n1.location_id = n2.location_id AND n1.timestamp = n2.max_timestamp
        ORDER BY n1.location_id
    ''')
    
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

def get_history(location_id: str, last_hours: int = 24) -> List[Dict]:
    """Get historical data for a location within the last N hours"""
    conn = get_connection()
    cursor = conn.cursor()
    
    cutoff_time = (datetime.now() - timedelta(hours=last_hours)).isoformat()
    
    cursor.execute('''
        SELECT * FROM network_data
        WHERE location_id = ? AND timestamp >= ?
        ORDER BY timestamp ASC
    ''', (location_id, cutoff_time))
    
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

# Initialize database on import
create_table()

