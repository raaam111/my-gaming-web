const TicTacToe = {
    board: [],
    currentPlayer: 'X',
    gameActive: false,
    container: null,

    init: function (container) {
        this.container = container;
        this.resetGame();
        this.render();
    },

    resetGame: function () {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.render();
    },

    handleCellClick: function (index) {
        if (this.board[index] === '' && this.gameActive) {
            this.board[index] = this.currentPlayer;
            this.checkResult();
            if (this.gameActive) {
                this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            }
            this.render();
        }
    },

    checkResult: function () {
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        let roundWon = false;
        for (let i = 0; i < winConditions.length; i++) {
            const [a, b, c] = winConditions[i];
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                roundWon = true;
                break;
            }
        }

        if (roundWon) {
            this.gameActive = false;
            // status update handled in render
            setTimeout(() => alert(`Player ${this.currentPlayer} Wins!`), 100);
            return;
        }

        if (!this.board.includes('')) {
            this.gameActive = false;
            setTimeout(() => alert("Draw!"), 100);
        }
    },

    render: function () {
        let html = `
            <div class="game-status">Player ${this.currentPlayer}'s Turn</div>
            <div class="ttt-board">
        `;

        this.board.forEach((cell, index) => {
            const cellClass = cell ? (cell === 'X' ? 't-cell x' : 't-cell o') : 't-cell';
            html += `<div class="${cellClass}" onclick="TicTacToe.handleCellClick(${index})">${cell}</div>`;
        });

        html += `
            </div>
            <div class="game-controls">
                <button class="cta-btn primary-btn" onclick="TicTacToe.resetGame()">Restart Game</button>
            </div>
        `;

        this.container.innerHTML = html;
    }
};
