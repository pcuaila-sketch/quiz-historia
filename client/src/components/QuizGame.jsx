import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { socket } from '../utils/socket';
import './QuizGame.css';

function QuizGame() {
    const { gameCode } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [question, setQuestion] = useState(null);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [totalQuestions, setTotalQuestions] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);
    const [answerResult, setAnswerResult] = useState(null);
    const [currentScore, setCurrentScore] = useState(0);
    const [players, setPlayers] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        setIsAdmin(location.state?.isAdmin || false);

        socket.on('game-started', (data) => {
            setQuestion(data.question);
            setQuestionIndex(data.questionIndex);
            setTotalQuestions(data.totalQuestions);
            setTimeLeft(30);
            setHasAnswered(false);
            setSelectedAnswer(null);
            setAnswerResult(null);
        });

        socket.on('next-question', (data) => {
            setQuestion(data.question);
            setQuestionIndex(data.questionIndex);
            setTotalQuestions(data.totalQuestions);
            setTimeLeft(30);
            setHasAnswered(false);
            setSelectedAnswer(null);
            setAnswerResult(null);
        });

        socket.on('answer-result', (data) => {
            setAnswerResult(data);
            setCurrentScore(data.totalScore);
        });

        socket.on('scores-updated', (data) => {
            setPlayers(data.players);
        });

        socket.on('game-finished', (data) => {
            navigate(`/results/${gameCode}`, {
                state: {
                    rankings: data.rankings,
                    playerName: location.state?.playerName
                }
            });
        });

        return () => {
            socket.off('game-started');
            socket.off('next-question');
            socket.off('answer-result');
            socket.off('scores-updated');
            socket.off('game-finished');
        };
    }, [gameCode, navigate, location.state]);

    useEffect(() => {
        if (timeLeft > 0 && !hasAnswered) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft, hasAnswered]);

    const handleAnswerSelect = (answer) => {
        if (hasAnswered) return;

        setSelectedAnswer(answer);
        setHasAnswered(true);

        socket.emit('submit-answer', {
            gameCode,
            answer
        });
    };

    const handleNextQuestion = () => {
        socket.emit('next-question', { gameCode });
    };

    if (!question) {
        return (
            <div className="quiz-game">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <h2>Cargando pregunta...</h2>
                </div>
            </div>
        );
    }

    const timePercentage = (timeLeft / 30) * 100;
    const options = ['A', 'B', 'C', 'D'];

    return (
        <div className="quiz-game">
            <div className="game-container">
                {/* Header */}
                <div className="game-header card">
                    <div className="progress-info">
                        <span className="question-counter">
                            Pregunta {questionIndex + 1} de {totalQuestions}
                        </span>
                        <span className="score-display">
                            Puntaje: <strong>{currentScore}</strong>
                        </span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                        ></div>
                    </div>
                </div>

                {/* Timer */}
                <div className="timer-section fade-in">
                    <div className="timer-circle" style={{
                        background: `conic-gradient(var(--primary) ${timePercentage * 3.6}deg, rgba(255,255,255,0.1) 0deg)`
                    }}>
                        <div className="timer-inner">
                            <span className="timer-value">{timeLeft}</span>
                            <span className="timer-label">seg</span>
                        </div>
                    </div>
                </div>

                {/* Question */}
                <div className="question-section card fade-in" style={{ animationDelay: '0.1s' }}>
                    <h2 className="question-text">{question.question_text}</h2>
                </div>

                {/* Answer Options */}
                <div className="options-grid">
                    {options.map((option, index) => {
                        const isSelected = selectedAnswer === option;
                        const isCorrect = answerResult && answerResult.isCorrect && isSelected;
                        const isWrong = answerResult && !answerResult.isCorrect && isSelected;

                        let className = 'option-button';
                        if (isCorrect) className += ' correct';
                        if (isWrong) className += ' wrong';
                        if (isSelected && !answerResult) className += ' selected';

                        return (
                            <button
                                key={option}
                                className={`${className} fade-in`}
                                style={{ animationDelay: `${0.2 + index * 0.05}s` }}
                                onClick={() => handleAnswerSelect(option)}
                                disabled={hasAnswered}
                            >
                                <span className="option-letter">{option}</span>
                                <span className="option-text">{question.options[option]}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Answer Feedback */}
                {answerResult && (
                    <div className={`answer-feedback card fade-in ${answerResult.isCorrect ? 'correct' : 'wrong'}`}>
                        <div className="feedback-icon">
                            {answerResult.isCorrect ? '✓' : '✗'}
                        </div>
                        <div className="feedback-content">
                            <h3>{answerResult.isCorrect ? '¡Correcto!' : 'Incorrecto'}</h3>
                            <p className="points-earned">
                                {answerResult.isCorrect
                                    ? `+${answerResult.points} puntos`
                                    : '0 puntos'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Admin Controls */}
                {isAdmin && hasAnswered && (
                    <div className="admin-controls fade-in">
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={handleNextQuestion}
                        >
                            Siguiente Pregunta →
                        </button>
                    </div>
                )}

                {/* Live Leaderboard */}
                {players.length > 0 && (
                    <div className="live-leaderboard card fade-in">
                        <h3>🏆 Clasificación en Vivo</h3>
                        <div className="leaderboard-list">
                            {players
                                .sort((a, b) => b.score - a.score)
                                .slice(0, 5)
                                .map((player, index) => (
                                    <div key={player.id} className="leaderboard-item">
                                        <span className="rank">#{index + 1}</span>
                                        <span className="player-name">{player.name}</span>
                                        <span className="player-score">{player.score}</span>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default QuizGame;
