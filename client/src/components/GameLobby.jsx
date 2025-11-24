import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { socket } from '../utils/socket';
import './GameLobby.css';

function GameLobby() {
    const { gameCode } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [players, setPlayers] = useState([]);
    const [topicTitle, setTopicTitle] = useState('');
    const [questionCount, setQuestionCount] = useState(0);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        // Check if this is the admin (coming from admin panel via game-created event)
        socket.on('game-created', (data) => {
            setIsAdmin(true);
            setTopicTitle(data.topicTitle);
            setQuestionCount(data.questionCount);
        });

        socket.on('player-joined', (data) => {
            setPlayers(data.players);
        });

        socket.on('game-started', (data) => {
            navigate(`/game/${gameCode}`, {
                state: {
                    playerName: location.state?.playerName,
                    isAdmin: isAdmin
                }
            });
        });

        socket.on('joined-game', (data) => {
            setTopicTitle(data.topicTitle);
            setQuestionCount(data.questionCount);
        });

        return () => {
            socket.off('game-created');
            socket.off('player-joined');
            socket.off('game-started');
            socket.off('joined-game');
        };
    }, [gameCode, navigate, location.state, isAdmin]);

    const startGame = () => {
        socket.emit('start-game', { gameCode });
    };

    return (
        <div className="game-lobby">
            <div className="lobby-container">
                <div className="lobby-header card fade-in">
                    <div className="game-code-display">
                        <span className="label">Código de Juego</span>
                        <h1 className="game-code">{gameCode}</h1>
                    </div>

                    <div className="join-instructions">
                        <p className="instruction-text">
                            📱 Para unirse, los participantes deben:
                        </p>
                        <ol className="instruction-list">
                            <li>Ir a: <strong className="url-display">localhost:5173</strong></li>
                            <li>Hacer clic en "Unirse a Partida"</li>
                            <li>Ingresar su nombre y el código: <strong>{gameCode}</strong></li>
                        </ol>
                    </div>

                    {topicTitle && (
                        <div className="topic-info">
                            <h2>📚 {topicTitle}</h2>
                            <p className="text-secondary">{questionCount} preguntas</p>
                        </div>
                    )}
                </div>

                <div className="players-section card fade-in" style={{ animationDelay: '0.1s' }}>
                    <div className="section-header">
                        <h2>👥 Jugadores ({players.length})</h2>
                        {isAdmin && players.length > 0 && (
                            <button
                                className="btn btn-success btn-lg"
                                onClick={startGame}
                            >
                                ▶️ Iniciar Juego
                            </button>
                        )}
                    </div>

                    {players.length === 0 ? (
                        <div className="waiting-state">
                            <div className="waiting-icon pulse">⏳</div>
                            <h3>Esperando jugadores...</h3>
                            <p className="text-muted">Comparte la URL y el código {gameCode} para que otros se unan</p>
                        </div>
                    ) : (
                        <div className="players-grid">
                            {players.map((player, index) => (
                                <div
                                    key={player.id}
                                    className="player-card slide-in"
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    <div className="player-avatar">
                                        {player.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="player-name">{player.name}</div>
                                    <div className="player-status">✓ Listo</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {!isAdmin && (
                    <div className="lobby-footer fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="info-box glass">
                            <p>⏰ Esperando a que el organizador inicie el juego...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default GameLobby;
