import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket, connectSocket } from '../utils/socket';
import './PlayerRegistration.css';

function PlayerRegistration() {
    const navigate = useNavigate();
    const [playerName, setPlayerName] = useState('');
    const [gameCode, setGameCode] = useState('');
    const [error, setError] = useState('');
    const [isJoining, setIsJoining] = useState(false);

    const handleJoin = (e) => {
        e.preventDefault();

        if (!playerName.trim() || !gameCode.trim()) {
            setError('Por favor completa todos los campos');
            return;
        }

        setIsJoining(true);
        setError('');

        connectSocket();

        socket.emit('join-game', {
            gameCode: gameCode.toUpperCase(),
            playerName: playerName.trim()
        });

        socket.once('joined-game', (data) => {
            navigate(`/lobby/${data.gameCode}`, {
                state: { playerName: playerName.trim() }
            });
        });

        socket.once('error', (data) => {
            setError(data.message);
            setIsJoining(false);
        });
    };

    return (
        <div className="player-registration">
            <div className="registration-container">
                <div className="registration-card card fade-in">
                    <div className="card-header">
                        <h1>🎮 Unirse a Partida</h1>
                        <p className="text-secondary">Ingresa tus datos para comenzar</p>
                    </div>

                    <form onSubmit={handleJoin} className="registration-form">
                        <div className="form-group">
                            <label htmlFor="playerName">Tu Nombre</label>
                            <input
                                id="playerName"
                                type="text"
                                className="input"
                                placeholder="Ej: Juan Pérez"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                maxLength={20}
                                autoFocus
                                disabled={isJoining}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="gameCode">Código de Juego</label>
                            <input
                                id="gameCode"
                                type="text"
                                className="input game-code-input"
                                placeholder="Ej: ABC123"
                                value={gameCode}
                                onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                                maxLength={6}
                                disabled={isJoining}
                            />
                            <p className="input-hint">Solicita el código al organizador del juego</p>
                        </div>

                        {error && (
                            <div className="error-message fade-in">
                                ⚠️ {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            disabled={isJoining}
                        >
                            {isJoining ? (
                                <>
                                    <div className="spinner"></div>
                                    Uniéndose...
                                </>
                            ) : (
                                'Unirse al Juego'
                            )}
                        </button>
                    </form>

                    <button
                        className="btn btn-outline mt-md"
                        onClick={() => navigate('/')}
                        disabled={isJoining}
                    >
                        ← Volver
                    </button>
                </div>

                <div className="info-cards">
                    <div className="info-card glass fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="info-icon">📝</div>
                        <h3>Paso 1</h3>
                        <p>Ingresa tu nombre</p>
                    </div>
                    <div className="info-card glass fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="info-icon">🔑</div>
                        <h3>Paso 2</h3>
                        <p>Introduce el código</p>
                    </div>
                    <div className="info-card glass fade-in" style={{ animationDelay: '0.3s' }}>
                        <div className="info-icon">🎯</div>
                        <h3>Paso 3</h3>
                        <p>¡A jugar!</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PlayerRegistration;
