import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket, connectSocket } from '../utils/socket';
import './AdminPanel.css';

function AdminPanel() {
    const navigate = useNavigate();
    const [topics, setTopics] = useState([]);
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [showNewTopicForm, setShowNewTopicForm] = useState(false);
    const [showNewQuestionForm, setShowNewQuestionForm] = useState(false);
    const [newTopicTitle, setNewTopicTitle] = useState('');
    const [newQuestion, setNewQuestion] = useState({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A'
    });

    useEffect(() => {
        loadTopics();
        connectSocket();

        socket.on('game-created', (data) => {
            navigate(`/lobby/${data.gameCode}`);
        });

        return () => {
            socket.off('game-created');
        };
    }, [navigate]);

    const loadTopics = async () => {
        try {
            const response = await fetch('/api/topics');
            const data = await response.json();
            setTopics(data);
        } catch (error) {
            console.error('Error loading topics:', error);
        }
    };

    const loadQuestions = async (topicId) => {
        try {
            const response = await fetch(`/api/topics/${topicId}/questions`);
            const data = await response.json();
            setQuestions(data);
        } catch (error) {
            console.error('Error loading questions:', error);
        }
    };

    const createTopic = async (e) => {
        e.preventDefault();
        if (!newTopicTitle.trim()) return;

        try {
            const response = await fetch('/api/topics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newTopicTitle })
            });

            if (response.ok) {
                setNewTopicTitle('');
                setShowNewTopicForm(false);
                loadTopics();
            }
        } catch (error) {
            console.error('Error creating topic:', error);
        }
    };

    const deleteTopic = async (topicId) => {
        if (!confirm('¿Estás seguro de eliminar este tema?')) return;

        try {
            await fetch(`/api/topics/${topicId}`, { method: 'DELETE' });
            loadTopics();
            if (selectedTopic?.id === topicId) {
                setSelectedTopic(null);
                setQuestions([]);
            }
        } catch (error) {
            console.error('Error deleting topic:', error);
        }
    };

    const createQuestion = async (e) => {
        e.preventDefault();
        if (!selectedTopic) return;

        try {
            const response = await fetch(`/api/topics/${selectedTopic.id}/questions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newQuestion)
            });

            if (response.ok) {
                setNewQuestion({
                    question_text: '',
                    option_a: '',
                    option_b: '',
                    option_c: '',
                    option_d: '',
                    correct_answer: 'A'
                });
                setShowNewQuestionForm(false);
                loadQuestions(selectedTopic.id);
            }
        } catch (error) {
            console.error('Error creating question:', error);
        }
    };

    const deleteQuestion = async (questionId) => {
        if (!confirm('¿Estás seguro de eliminar esta pregunta?')) return;

        try {
            await fetch(`/api/questions/${questionId}`, { method: 'DELETE' });
            loadQuestions(selectedTopic.id);
        } catch (error) {
            console.error('Error deleting question:', error);
        }
    };

    const startGame = () => {
        if (!selectedTopic || questions.length === 0) {
            alert('Selecciona un tema con preguntas para iniciar un juego');
            return;
        }

        socket.emit('create-game', { topicId: selectedTopic.id });
    };

    const selectTopic = (topic) => {
        setSelectedTopic(topic);
        loadQuestions(topic.id);
        setShowNewQuestionForm(false);
    };

    return (
        <div className="admin-panel">
            <div className="admin-header">
                <h1>⚙️ Panel de Administración</h1>
                <button className="btn btn-outline" onClick={() => navigate('/')}>
                    ← Volver al Inicio
                </button>
            </div>

            <div className="admin-content">
                {/* Topics Section */}
                <div className="topics-section card">
                    <div className="section-header">
                        <h2>📚 Temas</h2>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setShowNewTopicForm(!showNewTopicForm)}
                        >
                            + Nuevo Tema
                        </button>
                    </div>

                    {showNewTopicForm && (
                        <form onSubmit={createTopic} className="new-topic-form fade-in">
                            <input
                                type="text"
                                className="input"
                                placeholder="Título del tema (ej: La Revolución Francesa)"
                                value={newTopicTitle}
                                onChange={(e) => setNewTopicTitle(e.target.value)}
                                autoFocus
                            />
                            <div className="form-actions">
                                <button type="submit" className="btn btn-success btn-sm">
                                    Crear
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setShowNewTopicForm(false)}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="topics-list">
                        {topics.length === 0 ? (
                            <p className="text-muted text-center">No hay temas creados aún</p>
                        ) : (
                            topics.map(topic => (
                                <div
                                    key={topic.id}
                                    className={`topic-item ${selectedTopic?.id === topic.id ? 'active' : ''}`}
                                    onClick={() => selectTopic(topic)}
                                >
                                    <div className="topic-info">
                                        <h3>{topic.title}</h3>
                                        <span className="topic-date">
                                            {new Date(topic.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteTopic(topic.id);
                                        }}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Questions Section */}
                <div className="questions-section card">
                    {selectedTopic ? (
                        <>
                            <div className="section-header">
                                <h2>❓ Preguntas - {selectedTopic.title}</h2>
                                <div className="header-actions">
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => setShowNewQuestionForm(!showNewQuestionForm)}
                                    >
                                        + Nueva Pregunta
                                    </button>
                                    <button
                                        className="btn btn-success"
                                        onClick={startGame}
                                        disabled={questions.length === 0}
                                    >
                                        🎮 Iniciar Juego
                                    </button>
                                </div>
                            </div>

                            {showNewQuestionForm && (
                                <form onSubmit={createQuestion} className="new-question-form fade-in">
                                    <div className="form-group">
                                        <label>Pregunta</label>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="Escribe la pregunta aquí"
                                            value={newQuestion.question_text}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, question_text: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="options-grid">
                                        <div className="form-group">
                                            <label>Opción A</label>
                                            <input
                                                type="text"
                                                className="input"
                                                value={newQuestion.option_a}
                                                onChange={(e) => setNewQuestion({ ...newQuestion, option_a: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Opción B</label>
                                            <input
                                                type="text"
                                                className="input"
                                                value={newQuestion.option_b}
                                                onChange={(e) => setNewQuestion({ ...newQuestion, option_b: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Opción C</label>
                                            <input
                                                type="text"
                                                className="input"
                                                value={newQuestion.option_c}
                                                onChange={(e) => setNewQuestion({ ...newQuestion, option_c: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Opción D</label>
                                            <input
                                                type="text"
                                                className="input"
                                                value={newQuestion.option_d}
                                                onChange={(e) => setNewQuestion({ ...newQuestion, option_d: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Respuesta Correcta</label>
                                        <select
                                            className="input"
                                            value={newQuestion.correct_answer}
                                            onChange={(e) => setNewQuestion({ ...newQuestion, correct_answer: e.target.value })}
                                        >
                                            <option value="A">A</option>
                                            <option value="B">B</option>
                                            <option value="C">C</option>
                                            <option value="D">D</option>
                                        </select>
                                    </div>

                                    <div className="form-actions">
                                        <button type="submit" className="btn btn-success">
                                            Guardar Pregunta
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline"
                                            onClick={() => setShowNewQuestionForm(false)}
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div className="questions-list">
                                {questions.length === 0 ? (
                                    <p className="text-muted text-center">No hay preguntas para este tema</p>
                                ) : (
                                    questions.map((q, index) => (
                                        <div key={q.id} className="question-item">
                                            <div className="question-header">
                                                <span className="question-number">#{index + 1}</span>
                                                <h3>{q.question_text}</h3>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => deleteQuestion(q.id)}
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                            <div className="question-options">
                                                <div className={`option ${q.correct_answer === 'A' ? 'correct' : ''}`}>
                                                    A: {q.option_a}
                                                </div>
                                                <div className={`option ${q.correct_answer === 'B' ? 'correct' : ''}`}>
                                                    B: {q.option_b}
                                                </div>
                                                <div className={`option ${q.correct_answer === 'C' ? 'correct' : ''}`}>
                                                    C: {q.option_c}
                                                </div>
                                                <div className={`option ${q.correct_answer === 'D' ? 'correct' : ''}`}>
                                                    D: {q.option_d}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">📝</div>
                            <h3>Selecciona un tema</h3>
                            <p className="text-muted">Elige un tema de la lista para ver y gestionar sus preguntas</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdminPanel;
