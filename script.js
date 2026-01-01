const app = {
    currentUser: null,
    currentGameType: null, // 'tictactoe' | 'ludo'

    init: function () {
        this.checkAuth();
        this.setupEventListeners();
    },

    checkAuth: function () {
        const user = localStorage.getItem('playzmine_user');
        if (user) {
            this.currentUser = JSON.parse(user);
            this.showDashboard();
        } else {
            this.showAuth();
        }
    },

    setupEventListeners: function () {
        // Tab Switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

                e.target.classList.add('active');
                const formId = `${e.target.dataset.tab}-form`;
                document.getElementById(formId).classList.add('active');
            });
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            Auth.logout();
            this.currentUser = null;
            this.showAuth();
        });
    },

    showAuth: function () {
        this.switchView('auth-view');
    },

    showDashboard: function () {
        document.getElementById('display-username').textContent = this.currentUser.username;
        document.getElementById('hero-username').textContent = this.currentUser.username;
        this.switchView('dashboard-view');
    },

    loadGame: function (gameName) {
        this.switchView('game-view');
        const stage = document.getElementById('game-stage');
        const title = document.getElementById('current-game-title');

        // Clean up previous game
        stage.innerHTML = '';

        switch (gameName) {
            case 'tictactoe':
                title.textContent = "Tic Tac Toe";
                TicTacToe.init(stage);
                break;
            case 'ludo':
                title.textContent = "Ludo (Beta)";
                Ludo.init(stage);
                break;
            case 'snake':
                title.textContent = "Snake Hunt";
                SnakeGame.init(stage);
                break;
        }
    },

    switchView: function (viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
        document.getElementById(viewId).classList.remove('hidden');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
    // Initialize Auth listeners
    Auth.init();
});
