import { v4 as uuidv4 } from 'uuid';

class GameManager {
    constructor() {
        this.games = new Map(); // gameCode -> game data
    }

    createGame(topicId, topicTitle, questions) {
        const gameCode = this.generateGameCode();
        const game = {
            code: gameCode,
            topicId,
            topicTitle,
            questions: questions.map(q => ({
                id: q.id,
                question_text: q.question_text,
                options: {
                    A: q.option_a,
                    B: q.option_b,
                    C: q.option_c,
                    D: q.option_d
                },
                correct_answer: q.correct_answer
            })),
            players: new Map(), // socketId -> player data
            currentQuestionIndex: -1,
            questionStartTime: null,
            status: 'waiting', // waiting, playing, finished
            answers: new Map() // questionIndex -> Map(playerId -> answer data)
        };

        this.games.set(gameCode, game);
        return game;
    }

    generateGameCode() {
        // Generate a 6-character alphanumeric code
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code;
        do {
            code = '';
            for (let i = 0; i < 6; i++) {
                code += chars.charAt(Math.floor(Math.random() * chars.length));
            }
        } while (this.games.has(code));
        return code;
    }

    getGame(gameCode) {
        return this.games.get(gameCode);
    }

    addPlayer(gameCode, socketId, playerName) {
        const game = this.games.get(gameCode);
        if (!game) return null;

        const player = {
            id: socketId,
            name: playerName,
            score: 0,
            answers: []
        };

        game.players.set(socketId, player);
        return player;
    }

    removePlayer(gameCode, socketId) {
        const game = this.games.get(gameCode);
        if (game) {
            game.players.delete(socketId);
            if (game.players.size === 0 && game.status === 'waiting') {
                this.games.delete(gameCode);
            }
        }
    }

    startGame(gameCode) {
        const game = this.games.get(gameCode);
        if (!game) return false;

        game.status = 'playing';
        game.currentQuestionIndex = 0;
        game.questionStartTime = Date.now();
        return true;
    }

    submitAnswer(gameCode, socketId, answer, timestamp) {
        const game = this.games.get(gameCode);
        if (!game || game.status !== 'playing') return null;

        const currentQuestion = game.questions[game.currentQuestionIndex];
        const player = game.players.get(socketId);
        if (!player) return null;

        const isCorrect = answer === currentQuestion.correct_answer;
        const timeElapsed = (timestamp - game.questionStartTime) / 1000; // seconds
        const timeRemaining = Math.max(0, 30 - timeElapsed);

        let points = 0;
        if (isCorrect) {
            const basePoints = 1000;
            const timeBonus = Math.floor((timeRemaining / 30) * 500);
            points = basePoints + timeBonus;
        }

        player.score += points;
        player.answers.push({
            questionIndex: game.currentQuestionIndex,
            answer,
            isCorrect,
            points,
            timeElapsed
        });

        // Store answer for this question
        if (!game.answers.has(game.currentQuestionIndex)) {
            game.answers.set(game.currentQuestionIndex, new Map());
        }
        game.answers.get(game.currentQuestionIndex).set(socketId, {
            answer,
            isCorrect,
            points,
            timeElapsed
        });

        return { isCorrect, points, player };
    }

    nextQuestion(gameCode) {
        const game = this.games.get(gameCode);
        if (!game) return null;

        game.currentQuestionIndex++;
        if (game.currentQuestionIndex >= game.questions.length) {
            game.status = 'finished';
            return { finished: true };
        }

        game.questionStartTime = Date.now();
        return {
            finished: false,
            questionIndex: game.currentQuestionIndex,
            question: this.getQuestionForPlayers(game.questions[game.currentQuestionIndex])
        };
    }

    getQuestionForPlayers(question) {
        // Return question without correct answer
        return {
            id: question.id,
            question_text: question.question_text,
            options: question.options
        };
    }

    getRankings(gameCode) {
        const game = this.games.get(gameCode);
        if (!game) return [];

        const rankings = Array.from(game.players.values())
            .map(player => ({
                name: player.name,
                score: player.score,
                correctAnswers: player.answers.filter(a => a.isCorrect).length,
                totalAnswers: player.answers.length
            }))
            .sort((a, b) => b.score - a.score);

        return rankings;
    }

    getPlayers(gameCode) {
        const game = this.games.get(gameCode);
        if (!game) return [];

        return Array.from(game.players.values()).map(p => ({
            id: p.id,
            name: p.name,
            score: p.score
        }));
    }
}

export default new GameManager();
