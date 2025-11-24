import { useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import './Results.css';

function Results() {
    const { gameCode } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const rankings = location.state?.rankings || [];
    const playerName = location.state?.playerName;

    useEffect(() => {
        // Confetti effect on mount
        const duration = 3000;
        const end = Date.now() + duration;

        const frame = () => {
            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };

        frame();
    }, []);

    const getMedalEmoji = (position) => {
        switch (position) {
            case 0: return '🥇';
            case 1: return '🥈';
            case 2: return '🥉';
            default: return '🏅';
        }
    };

    const getPodiumHeight = (position) => {
        switch (position) {
            case 0: return '200px';
            case 1: return '150px';
            case 2: return '120px';
            default: return '100px';
        }
    };

    return (
        <div className="results-page">
            <div className="results-container">
                <div className="results-header fade-in">
                    <h1>🎉 ¡Juego Terminado!</h1>
                    <p className="game-code-label">Código de juego: {gameCode}</p>
                </div>

                {/* Podium for Top 3 */}
                {rankings.length >= 3 && (
                    <div className="podium-section fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="podium">
                            {/* Second Place */}
                            <div className="podium-place second" style={{ animationDelay: '0.3s' }}>
                                <div className="podium-player">
                                    <div className="medal">🥈</div>
                                    <div className="player-info">
                                        <div className="player-name">{rankings[1].name}</div>
                                        <div className="player-score">{rankings[1].score} pts</div>
                                        <div className="player-stats">
                                            {rankings[1].correctAnswers}/{rankings[1].totalAnswers} correctas
                                        </div>
                                    </div>
                                </div>
                                <div className="podium-block second-block" style={{ height: getPodiumHeight(1) }}>
                                    <span className="podium-number">2</span>
                                </div>
                            </div>

                            {/* First Place */}
                            <div className="podium-place first" style={{ animationDelay: '0.2s' }}>
                                <div className="podium-player">
                                    <div className="medal winner">🥇</div>
                                    <div className="player-info">
                                        <div className="player-name">{rankings[0].name}</div>
                                        <div className="player-score">{rankings[0].score} pts</div>
                                        <div className="player-stats">
                                            {rankings[0].correctAnswers}/{rankings[0].totalAnswers} correctas
                                        </div>
                                    </div>
                                </div>
                                <div className="podium-block first-block" style={{ height: getPodiumHeight(0) }}>
                                    <span className="podium-number">1</span>
                                </div>
                            </div>

                            {/* Third Place */}
                            <div className="podium-place third" style={{ animationDelay: '0.4s' }}>
                                <div className="podium-player">
                                    <div className="medal">🥉</div>
                                    <div className="player-info">
                                        <div className="player-name">{rankings[2].name}</div>
                                        <div className="player-score">{rankings[2].score} pts</div>
                                        <div className="player-stats">
                                            {rankings[2].correctAnswers}/{rankings[2].totalAnswers} correctas
                                        </div>
                                    </div>
                                </div>
                                <div className="podium-block third-block" style={{ height: getPodiumHeight(2) }}>
                                    <span className="podium-number">3</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Full Rankings */}
                <div className="rankings-section card fade-in" style={{ animationDelay: '0.5s' }}>
                    <h2>📊 Clasificación Final</h2>
                    <div className="rankings-list">
                        {rankings.map((player, index) => {
                            const isCurrentPlayer = player.name === playerName;
                            return (
                                <div
                                    key={index}
                                    className={`ranking-item ${isCurrentPlayer ? 'current-player' : ''} slide-in`}
                                    style={{ animationDelay: `${0.6 + index * 0.05}s` }}
                                >
                                    <div className="rank-badge">
                                        <span className="medal-emoji">{getMedalEmoji(index)}</span>
                                        <span className="rank-number">#{index + 1}</span>
                                    </div>
                                    <div className="player-details">
                                        <div className="player-name">
                                            {player.name}
                                            {isCurrentPlayer && <span className="you-badge">Tú</span>}
                                        </div>
                                        <div className="player-stats-inline">
                                            {player.correctAnswers}/{player.totalAnswers} correctas
                                        </div>
                                    </div>
                                    <div className="player-final-score">
                                        {player.score}
                                        <span className="pts-label">pts</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Actions */}
                <div className="results-actions fade-in" style={{ animationDelay: '0.7s' }}>
                    <button
                        className="btn btn-primary btn-lg"
                        onClick={() => navigate('/')}
                    >
                        🏠 Volver al Inicio
                    </button>
                    <button
                        className="btn btn-secondary btn-lg"
                        onClick={() => navigate('/play')}
                    >
                        🎮 Jugar de Nuevo
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Results;
