import { Link } from 'react-router-dom';
import './HomePage.css';

function HomePage() {
    return (
        <div className="home-page">
            <div className="home-container">
                <div className="hero-section fade-in">
                    <div className="logo-container">
                        <div className="logo-icon">🎯</div>
                        <h1 className="app-title">QuizMaster</h1>
                    </div>
                    <p className="tagline">
                        Sistema interactivo de quizzes para Historia
                    </p>
                    <p className="description">
                        Crea y juega quizzes educativos en tiempo real con tus compañeros
                    </p>
                </div>

                <div className="action-cards">
                    <Link to="/play" className="action-card card fade-in" style={{ animationDelay: '0.1s' }}>
                        <div className="card-icon">🎮</div>
                        <h2>Unirse a Partida</h2>
                        <p>Ingresa un código de juego y compite con otros jugadores</p>
                        <div className="btn btn-primary btn-lg">
                            Jugar Ahora
                        </div>
                    </Link>

                    <Link to="/admin" className="action-card card fade-in" style={{ animationDelay: '0.2s' }}>
                        <div className="card-icon">⚙️</div>
                        <h2>Panel de Administración</h2>
                        <p>Crea temas, agrega preguntas y gestiona tus quizzes</p>
                        <div className="btn btn-secondary btn-lg">
                            Administrar
                        </div>
                    </Link>
                </div>

                <div className="features fade-in" style={{ animationDelay: '0.3s' }}>
                    <div className="feature">
                        <span className="feature-icon">⚡</span>
                        <span>Tiempo Real</span>
                    </div>
                    <div className="feature">
                        <span className="feature-icon">🏆</span>
                        <span>Rankings</span>
                    </div>
                    <div className="feature">
                        <span className="feature-icon">📚</span>
                        <span>Temas Personalizados</span>
                    </div>
                    <div className="feature">
                        <span className="feature-icon">🎨</span>
                        <span>Interfaz Moderna</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HomePage;
