import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import {
    initializeDatabase,
    createTopic,
    getAllTopics,
    getTopic,
    deleteTopic,
    createQuestion,
    getQuestionsByTopic,
    updateQuestion,
    deleteQuestion
} from './database.js';
import gameManager from './gameManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.NODE_ENV === 'production'
            ? process.env.FRONTEND_URL || '*'
            : '*',
        methods: ['GET', 'POST']
    }
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
await initializeDatabase();

// REST API Routes

// Topics
app.get('/api/topics', async (req, res) => {
    try {
        const topics = await getAllTopics();
        res.json(topics);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/topics', async (req, res) => {
    try {
        const { title } = req.body;
        const id = await createTopic(title);
        res.json({ id, title });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/topics/:id', async (req, res) => {
    try {
        const topic = await getTopic(req.params.id);
        if (!topic) {
            return res.status(404).json({ error: 'Topic not found' });
        }
        res.json(topic);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/topics/:id', async (req, res) => {
    try {
        await deleteTopic(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Questions
app.get('/api/topics/:id/questions', async (req, res) => {
    try {
        const questions = await getQuestionsByTopic(req.params.id);
        res.json(questions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/topics/:id/questions', async (req, res) => {
    try {
        const questionId = await createQuestion(req.params.id, req.body);
        res.json({ id: questionId, ...req.body });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/questions/:id', async (req, res) => {
    try {
        await updateQuestion(req.params.id, req.body);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/questions/:id', async (req, res) => {
    try {
        await deleteQuestion(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'client/dist')));

    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api') && !req.path.startsWith('/socket.io')) {
            res.sendFile(path.join(__dirname, 'client/dist/index.html'));
        }
    });
}

// Socket.io real-time events
io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    // Create a new game
    socket.on('create-game', async (data) => {
        try {
            const { topicId } = data;
            const topic = await getTopic(topicId);
            const questions = await getQuestionsByTopic(topicId);

            if (!topic || questions.length === 0) {
                socket.emit('error', { message: 'Topic not found or has no questions' });
                return;
            }

            const game = gameManager.createGame(topicId, topic.title, questions);
            socket.join(game.code);
            socket.emit('game-created', {
                gameCode: game.code,
                topicTitle: game.topicTitle,
                questionCount: game.questions.length
            });

            console.log(`🎮 Game created: ${game.code}`);
        } catch (error) {
            socket.emit('error', { message: error.message });
        }
    });

    // Join a game
    socket.on('join-game', (data) => {
        const { gameCode, playerName } = data;
        const game = gameManager.getGame(gameCode);

        if (!game) {
            socket.emit('error', { message: 'Game not found' });
            return;
        }

        if (game.status !== 'waiting') {
            socket.emit('error', { message: 'Game already started' });
            return;
        }

        const player = gameManager.addPlayer(gameCode, socket.id, playerName);
        socket.join(gameCode);

        socket.emit('joined-game', {
            gameCode,
            topicTitle: game.topicTitle,
            questionCount: game.questions.length,
            player
        });

        // Notify all players in the game
        io.to(gameCode).emit('player-joined', {
            players: gameManager.getPlayers(gameCode)
        });

        console.log(`👤 ${playerName} joined game ${gameCode}`);
    });

    // Start the game
    socket.on('start-game', (data) => {
        const { gameCode } = data;
        const game = gameManager.getGame(gameCode);

        if (!game) {
            socket.emit('error', { message: 'Game not found' });
            return;
        }

        gameManager.startGame(gameCode);
        const firstQuestion = gameManager.getQuestionForPlayers(game.questions[0]);

        io.to(gameCode).emit('game-started', {
            questionIndex: 0,
            totalQuestions: game.questions.length,
            question: firstQuestion
        });

        console.log(`▶️  Game ${gameCode} started`);
    });

    // Submit answer
    socket.on('submit-answer', (data) => {
        const { gameCode, answer } = data;
        const timestamp = Date.now();

        const result = gameManager.submitAnswer(gameCode, socket.id, answer, timestamp);

        if (result) {
            socket.emit('answer-result', {
                isCorrect: result.isCorrect,
                points: result.points,
                totalScore: result.player.score
            });

            // Update all players with current scores
            io.to(gameCode).emit('scores-updated', {
                players: gameManager.getPlayers(gameCode)
            });
        }
    });

    // Next question
    socket.on('next-question', (data) => {
        const { gameCode } = data;
        const result = gameManager.nextQuestion(gameCode);

        if (!result) {
            socket.emit('error', { message: 'Game not found' });
            return;
        }

        if (result.finished) {
            const rankings = gameManager.getRankings(gameCode);
            io.to(gameCode).emit('game-finished', { rankings });
            console.log(`🏁 Game ${gameCode} finished`);
        } else {
            const game = gameManager.getGame(gameCode);
            io.to(gameCode).emit('next-question', {
                questionIndex: result.questionIndex,
                totalQuestions: game.questions.length,
                question: result.question
            });
        }
    });

    // Disconnect
    socket.on('disconnect', () => {
        console.log('🔌 Client disconnected:', socket.id);
        // Clean up player from any games they were in
        // (In a production app, you'd track which game the socket is in)
    });
});

// Start server
httpServer.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   🎯 Quiz App Server Running           ║
║   📡 Port: ${PORT}                        ║
║   🌐 http://localhost:${PORT}            ║
╚════════════════════════════════════════╝
  `);
});
