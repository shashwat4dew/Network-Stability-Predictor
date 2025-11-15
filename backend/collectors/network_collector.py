import subprocess
import statistics
import re
import json
import time
from typing import Dict, List

def ping_host(host: str = "8.8.8.8", count: int = 10) -> List[float]:
    """Ping a host and return list of response times in ms"""
    try:
        # Windows ping format: "Reply from 8.8.8.8: bytes=32 time=15ms TTL=118"
        result = subprocess.run(
            ["ping", "-n", str(count), host],
            capture_output=True,
            text=True,
            timeout=30
        )
        
        times = []
        for line in result.stdout.split('\n'):
            # Match time=XXms or time<1ms
            match = re.search(r'time[<=](\d+)ms', line, re.IGNORECASE)
            if match:
                times.append(float(match.group(1)))
        
        return times if times else [0.0] * count
    except Exception as e:
        print(f"Ping error: {e}")
        return [0.0] * count

def calculate_jitter(ping_times: List[float]) -> float:
    """Calculate jitter as standard deviation of ping times"""
    if len(ping_times) < 2:
        return 0.0
    try:
        return statistics.stdev(ping_times)
    except:
        return 0.0

def calculate_packet_loss(ping_times: List[float], expected: int = 10) -> float:
    """Calculate packet loss percentage"""
    if expected == 0:
        return 0.0
    received = len([t for t in ping_times if t > 0])
    return ((expected - received) / expected) * 100

def count_hops(host: str = "8.8.8.8") -> int:
    """Count hops using traceroute (tracert on Windows)"""
    try:
        result = subprocess.run(
            ["tracert", "-h", "30", host],
            capture_output=True,
            text=True,
            timeout=60
        )
        
        # Count lines with hop numbers
        hops = 0
        for line in result.stdout.split('\n'):
            # Match lines like "  1    <1 ms    <1 ms    <1 ms  192.168.1.1"
            if re.match(r'\s*\d+\s+', line):
                hops += 1
        
        return hops
    except Exception as e:
        print(f"Traceroute error: {e}")
        return 0

def measure_bandwidth() -> Dict[str, float]:
    """Measure download and upload speeds using speedtest-cli"""
    download = 0.0
    upload = 0.0
    
    try:
        # Try using speedtest-cli if available
        result = subprocess.run(
            ["speedtest-cli", "--simple", "--json"],
            capture_output=True,
            text=True,
            timeout=120
        )
        
        if result.returncode == 0:
            data = json.loads(result.stdout)
            download = data.get('download', 0) / 1_000_000  # Convert to Mbps
            upload = data.get('upload', 0) / 1_000_000
    except FileNotFoundError:
        # Fallback: use a simple test or return defaults
        print("speedtest-cli not found, using default values")
    except Exception as e:
        print(f"Speedtest error: {e}")
    
    return {"download": download, "upload": upload}

def collect_network_metrics(host: str = "8.8.8.8") -> Dict:
    """Collect all network metrics"""
    print("Collecting network metrics...")
    
    # Ping for latency and packet loss
    ping_times = ping_host(host, count=10)
    latency = statistics.mean(ping_times) if ping_times else 0.0
    jitter = calculate_jitter(ping_times)
    packet_loss = calculate_packet_loss(ping_times, expected=10)
    
    # Traceroute for hops
    hops = count_hops(host)
    
    # Bandwidth test
    bandwidth = measure_bandwidth()
    
    return {
        "latency": round(latency, 2),
        "jitter": round(jitter, 2),
        "packet_loss": round(packet_loss, 2),
        "download": round(bandwidth["download"], 2),
        "upload": round(bandwidth["upload"], 2),
        "hops": hops
    }

if __name__ == "__main__":
    # Test the collector
    metrics = collect_network_metrics()
    print(json.dumps(metrics, indent=2))

