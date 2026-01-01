const SnakeGame = {
    canvas: null,
    ctx: null,
    gameLoop: null,
    gridSize: 20,
    tileCount: 20,
    score: 0,

    snake: [],
    food: { x: 15, y: 15 },
    velocity: { x: 0, y: 0 },

    init: function (container) {
        container.innerHTML = `
            <div class="snake-score-board">Score: <span id="snake-score">0</span></div>
            <canvas id="snake-canvas" width="400" height="400"></canvas>
            <div class="game-controls">
                <p>Use Arrow Keys to Move</p>
                <button class="cta-btn primary-btn" onclick="SnakeGame.startGame()">Start / Restart</button>
            </div>
        `;

        this.canvas = document.getElementById('snake-canvas');
        this.ctx = this.canvas.getContext('2d');

        document.addEventListener('keydown', this.handleInput.bind(this));

        // Initial Draw
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    },

    startGame: function () {
        this.snake = [{ x: 10, y: 10 }];
        this.velocity = { x: 1, y: 0 }; // Moving right by default
        this.score = 0;
        this.food = this.spawnFood();

        if (this.gameLoop) clearInterval(this.gameLoop);
        this.gameLoop = setInterval(this.update.bind(this), 1000 / 10); // 10 FPS
    },

    spawnFood: function () {
        return {
            x: Math.floor(Math.random() * this.tileCount),
            y: Math.floor(Math.random() * this.tileCount)
        };
    },

    handleInput: function (e) {
        switch (e.key) {
            case 'ArrowUp':
                if (this.velocity.y !== 1) this.velocity = { x: 0, y: -1 };
                break;
            case 'ArrowDown':
                if (this.velocity.y !== -1) this.velocity = { x: 0, y: 1 };
                break;
            case 'ArrowLeft':
                if (this.velocity.x !== 1) this.velocity = { x: -1, y: 0 };
                break;
            case 'ArrowRight':
                if (this.velocity.x !== -1) this.velocity = { x: 1, y: 0 };
                break;
        }
    },

    update: function () {
        // Move Snake
        const head = {
            x: this.snake[0].x + this.velocity.x,
            y: this.snake[0].y + this.velocity.y
        };

        // Wall Collision
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }

        // Self Collision
        for (let i = 0; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                this.gameOver();
                return;
            }
        }

        this.snake.unshift(head);

        // Check Food
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score++;
            document.getElementById('snake-score').textContent = this.score;
            this.food = this.spawnFood();
            // Don't pop tail, so it grows
        } else {
            this.snake.pop();
        }

        this.draw();
    },

    draw: function () {
        // Clear
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Snake
        this.ctx.fillStyle = '#00f3ff'; // Primary Neon
        this.snake.forEach((part, index) => {
            // Head is slightly different color
            this.ctx.fillStyle = index === 0 ? '#ffffff' : '#00f3ff';
            this.ctx.fillRect(part.x * this.gridSize, part.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
        });

        // Draw Food
        this.ctx.fillStyle = '#ff003c'; // Accent Neon
        this.ctx.fillRect(this.food.x * this.gridSize, this.food.y * this.gridSize, this.gridSize - 2, this.gridSize - 2);
    },

    gameOver: function () {
        clearInterval(this.gameLoop);
        alert(`Game Over! Score: ${this.score}`);
    }
};
