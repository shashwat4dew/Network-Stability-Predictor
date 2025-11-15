const API_BASE = 'http://localhost:8000';

export const fetchLocations = async () => {
  try {
    const response = await fetch(`${API_BASE}/locations`);
    if (!response.ok) throw new Error('Failed to fetch locations');
    return await response.json();
  } catch (error) {
    console.error('Error fetching locations:', error);
    return [];
  }
};

export const fetchPrediction = async (locationId) => {
  try {
    const response = await fetch(`${API_BASE}/predict?location_id=${locationId}`);
    if (!response.ok) throw new Error('Failed to fetch prediction');
    return await response.json();
  } catch (error) {
    console.error('Error fetching prediction:', error);
    return null;
  }
};

export const fetchHistory = async (locationId, lastHours = 24) => {
  try {
    const response = await fetch(`${API_BASE}/history?location_id=${locationId}&last_hours=${lastHours}`);
    if (!response.ok) throw new Error('Failed to fetch history');
    return await response.json();
  } catch (error) {
    console.error('Error fetching history:', error);
    return { location_id: locationId, data: [] };
  }
};

