import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/HomePage';
import AdminPanel from './components/AdminPanel';
import PlayerRegistration from './components/PlayerRegistration';
import GameLobby from './components/GameLobby';
import QuizGame from './components/QuizGame';
import Results from './components/Results';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/play" element={<PlayerRegistration />} />
        <Route path="/lobby/:gameCode" element={<GameLobby />} />
        <Route path="/game/:gameCode" element={<QuizGame />} />
        <Route path="/results/:gameCode" element={<Results />} />
      </Routes>
    </Router>
  );
}

export default App;
