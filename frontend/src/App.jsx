import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import LocationDetails from './pages/LocationDetails';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/location/:locationId" element={<LocationDetails />} />
      </Routes>
    </Router>
  );
}

export default App;

