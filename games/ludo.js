const Ludo = {
    // Game Constants
    boardSize: 15,
    allColors: ['red', 'green', 'yellow', 'blue'],
    players: [], // Dynamic now
    isAI: {},
    pathMap: [],
    homePaths: {},
    safeCells: [0, 13, 26, 39, 8, 21, 34, 47],

    // Game State
    activePlayerIndex: 0,
    diceValue: 0,
    tokens: {},
    gameState: 'SETUP', // SETUP, WAITING_FOR_ROLL, WAITING_FOR_MOVE, ANIMATING, AI_THINKING
    consecutiveSixes: 0,

    init: function (container) {
        this.container = container;
        this.initPathMap();
        this.showSetup();
    },

    showSetup: function () {
        this.container.innerHTML = `
            <div class="ludo-setup-screen">
                <h2>Game Setup</h2>
                
                <div class="setup-group">
                    <label>Game Mode:</label>
                    <div class="option-buttons">
                        <button class="opt-btn active" onclick="Ludo.selectMode(this, 'computer')">Vs Computer</button>
                        <button class="opt-btn" onclick="Ludo.selectMode(this, 'friends')">With Friends</button>
                    </div>
                </div>

                <div class="setup-group">
                    <label>Players:</label>
                    <div class="option-buttons">
                        <button class="opt-btn active" onclick="Ludo.selectPlayers(this, 2)">2 Players</button>
                        <button class="opt-btn" onclick="Ludo.selectPlayers(this, 3)">3 Players</button>
                        <button class="opt-btn" onclick="Ludo.selectPlayers(this, 4)">4 Players</button>
                    </div>
                </div>

                <button class="cta-btn primary-btn start-game-btn" onclick="Ludo.finishSetup()">Start Game</button>
            </div>
        `;
        // Defaults
        this.selectedMode = 'computer';
        this.selectedCount = 2;
    },

    selectMode: function (btn, mode) {
        this.selectedMode = mode;
        btn.parentNode.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    },

    selectPlayers: function (btn, count) {
        this.selectedCount = count;
        btn.parentNode.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    },

    finishSetup: function () {
        // effective players logic
        // 2 Players: Red vs Yellow (Standard opposite)
        // 3 Players: Red, Green, Yellow (Blue out)
        // 4 Players: All

        if (this.selectedCount === 2) {
            this.players = ['red', 'yellow'];
        } else if (this.selectedCount === 3) {
            this.players = ['red', 'green', 'yellow'];
        } else {
            this.players = ['red', 'green', 'yellow', 'blue'];
        }

        // Configure AI
        this.isAI = {};
        this.players.forEach(p => {
            if (this.selectedMode === 'friends') {
                this.isAI[p] = false;
            } else {
                // Vs Computer: Red is Human, others AI
                this.isAI[p] = (p !== 'red');
            }
        });

        this.resetGame();
    },

    resetGame: function () {
        this.activePlayerIndex = 0;
        this.diceValue = 0;
        this.gameState = 'WAITING_FOR_ROLL';
        this.consecutiveSixes = 0;

        // Initialize Tokens for ACTIVE players only
        this.tokens = {};
        this.players.forEach(p => {
            this.tokens[p] = this.createTokens(p);
        });

        this.setupBoardUI();
        this.renderState();

        // If Red is somehow not the first player (not possible with current logic, but good safety),
        // or if we ever make P1 AI.
        // For now, Player 1 (Red) is always Human in Vs Computer.
    },

    createTokens: function (color) {
        return [0, 1, 2, 3].map(i => ({
            id: `${color}-${i}`,
            color: color,
            pos: -1,
            state: 'HOME'
        }));
    },

    initPathMap: function () {
        // ... (Same Path Logic as before) ... 
        const p = [];
        // 0-4 (Red Top Leg)
        for (let c = 2; c <= 6; c++) p.push({ r: 7, c: c });
        // 5-10
        for (let r = 6; r >= 1; r--) p.push({ r: r, c: 7 });
        // 11
        p.push({ r: 1, c: 8 });
        // 12-17
        for (let r = 1; r <= 6; r++) p.push({ r: r, c: 9 });
        // 18-22
        for (let c = 10; c <= 14; c++) p.push({ r: 7, c: c });
        // 23-25
        p.push({ r: 7, c: 15 }); p.push({ r: 8, c: 15 }); p.push({ r: 9, c: 15 });
        // 26-30
        for (let c = 14; c >= 10; c--) p.push({ r: 9, c: c });
        // 31-36
        for (let r = 10; r <= 15; r++) p.push({ r: r, c: 9 });
        // 37
        p.push({ r: 15, c: 8 });
        // 38-43
        for (let r = 15; r >= 10; r--) p.push({ r: r, c: 7 });
        // 44-48
        for (let c = 6; c >= 2; c--) p.push({ r: 9, c: c });
        // 49-51
        p.push({ r: 9, c: 1 }); p.push({ r: 8, c: 1 }); p.push({ r: 7, c: 1 });

        this.pathMap = p;

        this.homePaths = {
            'red': [{ r: 8, c: 2 }, { r: 8, c: 3 }, { r: 8, c: 4 }, { r: 8, c: 5 }, { r: 8, c: 6 }, { r: 8, c: 7 }],
            'green': [{ r: 2, c: 8 }, { r: 3, c: 8 }, { r: 4, c: 8 }, { r: 5, c: 8 }, { r: 6, c: 8 }, { r: 7, c: 8 }],
            'yellow': [{ r: 8, c: 14 }, { r: 8, c: 13 }, { r: 8, c: 12 }, { r: 8, c: 11 }, { r: 8, c: 10 }, { r: 8, c: 9 }],
            'blue': [{ r: 14, c: 8 }, { r: 13, c: 8 }, { r: 12, c: 8 }, { r: 11, c: 8 }, { r: 10, c: 8 }, { r: 9, c: 8 }]
        };
    },

    // --- GAME ENGINE ---
    rollDice: function () {
        if (this.gameState !== 'WAITING_FOR_ROLL') return;

        let rolls = 0;
        const diceEl = document.getElementById('ludo-dice');
        const animate = setInterval(() => {
            diceEl.innerText = Math.floor(Math.random() * 6) + 1;
            rolls++;
            if (rolls > 8) {
                clearInterval(animate);
                this.finishRoll();
            }
        }, 50);
    },

    finishRoll: function () {
        this.diceValue = Math.floor(Math.random() * 6) + 1;
        document.getElementById('ludo-dice').innerText = this.diceValue;

        if (this.diceValue === 6) {
            this.consecutiveSixes++;
            if (this.consecutiveSixes === 3) {
                this.consecutiveSixes = 0;
                this.nextTurn();
                return;
            }
        } else {
            this.consecutiveSixes = 0;
        }

        const player = this.players[this.activePlayerIndex];
        const moves = this.getValidMoves(player, this.diceValue);

        if (moves.length === 0) {
            setTimeout(() => this.nextTurn(), 1000);
            return;
        }

        if (this.isAI[player]) {
            this.gameState = 'AI_THINKING';
            setTimeout(() => {
                const bestMoveId = this.getAIBestMove(this.diceValue, moves, player);
                this.moveToken(bestMoveId);
            }, 800);
        } else {
            this.gameState = 'WAITING_FOR_MOVE';
            this.highlightTokens(moves);
        }
    },

    getValidMoves: function (player, dice) {
        return this.tokens[player].filter(token => {
            if (token.state === 'FINISHED') return false;
            if (token.state === 'HOME') return dice === 6;

            if (token.state === 'BOARD') {
                const currentDist = this.getDistanceFromStart(player, token.pos);
                if (currentDist + dice > 56) return false;
                return true;
            }

            if (token.state === 'HOME_PATH') {
                if (token.pos + dice > 5) return false;
                return true;
            }
            return false;
        });
    },

    // AI Heuristics
    getAIBestMove: function (diceValue, validMoves, playerColor) {
        // Collect active opponent tokens
        const opponentTokens = [];
        this.players.forEach(p => {
            if (p !== playerColor) {
                this.tokens[p].forEach(t => opponentTokens.push(t));
            }
        });

        let bestTokenId = null;
        let highestScore = -1;

        validMoves.forEach((token) => {
            let score = 0;
            // Simplified Heuristics
            const isAtHome = token.state === 'HOME';

            let targetState = token.state;
            let targetPos = token.pos;
            let isSafe = false;

            if (isAtHome) {
                targetState = 'BOARD';
                targetPos = this.getStartIndex(playerColor);
                isSafe = true;
            } else if (token.state === 'BOARD') {
                const currentDist = this.getDistanceFromStart(playerColor, token.pos);
                const projectedDist = currentDist + diceValue;

                if (projectedDist > 50) {
                    targetState = 'HOME_PATH';
                    targetPos = projectedDist - 51;
                    isSafe = true;
                } else {
                    targetPos = (token.pos + diceValue) % 52;
                    isSafe = this.safeCells.includes(targetPos);
                }
            } else if (token.state === 'HOME_PATH') {
                targetPos = token.pos + diceValue;
                if (targetPos === 5) {
                    targetState = 'FINISHED';
                    isSafe = true;
                }
            }

            if (targetState === 'BOARD' && !isSafe) {
                const canKill = opponentTokens.some(opp => opp.state === 'BOARD' && opp.pos === targetPos && !this.safeCells.includes(targetPos));
                if (canKill) score += 100;
            }
            if (targetState === 'FINISHED') score += 90;
            if (targetState === 'HOME_PATH') score += 60;
            if (isAtHome && diceValue === 6) score += 80;
            if (isSafe) score += 40;

            let progress = 0;
            if (targetState === 'BOARD') progress = this.getDistanceFromStart(playerColor, targetPos);
            else if (targetState === 'HOME_PATH') progress = 51 + targetPos;
            else if (targetState === 'FINISHED') progress = 57;
            score += (progress / 57) * 10;

            score += Math.random() * 5;

            if (score > highestScore) {
                highestScore = score;
                bestTokenId = token.id;
            }
        });
        return bestTokenId || validMoves[0].id;
    },

    getDistanceFromStart: function (player, globalPos) {
        const startIdx = this.getStartIndex(player);
        if (globalPos >= startIdx) return globalPos - startIdx;
        return (52 - startIdx) + globalPos;
    },

    getStartIndex: function (player) {
        return ({ 'red': 0, 'green': 13, 'yellow': 26, 'blue': 39 })[player];
    },

    moveToken: function (tokenId) {
        if (this.gameState !== 'WAITING_FOR_MOVE' && this.gameState !== 'AI_THINKING') return;

        const [color, idx] = tokenId.split('-');
        if (!this.isAI[color] && this.gameState === 'WAITING_FOR_MOVE') {
            const token = this.tokens[color][idx];
            if (!this.getValidMoves(color, this.diceValue).includes(token)) return;
        }

        const token = this.tokens[color][idx];
        this.gameState = 'ANIMATING';
        this.removeHighlights();

        // Calculate path for animation
        const steps = []; // Array of state objects {state, pos}

        if (token.state === 'HOME') {
            // Spawn: Just one step to start
            steps.push({ state: 'BOARD', pos: this.getStartIndex(color) });
        } else {
            // Step-by-step calculation
            let currState = token.state;
            let currPos = token.pos;

            for (let i = 0; i < this.diceValue; i++) {
                if (currState === 'BOARD') {
                    const dist = this.getDistanceFromStart(color, currPos);
                    // Check if entering home path (Dist 50 -> 51st step is Home path 0)
                    if (dist === 50) {
                        currState = 'HOME_PATH';
                        currPos = 0;
                    } else {
                        currPos = (currPos + 1) % 52;
                    }
                } else if (currState === 'HOME_PATH') {
                    currPos++;
                }
                steps.push({ state: currState, pos: currPos });

                // Stop if finished (though validMove check prevents overshooting, logic safety)
                if (currState === 'HOME_PATH' && currPos === 5) {
                    // This is finish line, usually we stop here or mark finished
                    // Let's refine finish logic: 
                    // Actually, if pos is 5, it's the last cell. To be 'FINISHED', usually we need to land there.
                    // Let's check if this is the last step.
                }
            }
        }

        this.animateMovement(token, steps, color);
    },

    animateMovement: function (token, steps, color) {
        let i = 0;

        // Play sound effect (optional)
        // const moveSound = new Audio('move.mp3'); 

        const moveStep = () => {
            if (i >= steps.length) {
                this.finalizeMove(token, color);
                return;
            }

            const step = steps[i];
            token.state = step.state;
            token.pos = step.pos;
            this.renderState();

            // "Hop" effect via slight scale in CSS? 
            // We can add a class to the token currently moving
            const el = document.getElementById(token.id);
            if (el) {
                el.classList.add('hopping');
                setTimeout(() => el.classList.remove('hopping'), 150);
            }

            i++;
            setTimeout(moveStep, 250); // 250ms per step
        };

        moveStep();
    },

    finalizeMove: function (token, color) {
        // 2. Check Finish
        if (token.state === 'HOME_PATH' && token.pos === 5) {
            token.state = 'FINISHED';
            token.pos = -1;
            this.checkWinCondition(color);
        }

        // 3. Kill Logic
        let killHappened = false;
        if (token.state === 'BOARD') {
            const isSafe = this.safeCells.includes(token.pos);
            if (!isSafe) {
                this.players.forEach(opp => {
                    if (opp === color) return;
                    this.tokens[opp].forEach(oppToken => {
                        if (oppToken.state === 'BOARD' && oppToken.pos === token.pos) {
                            oppToken.state = 'HOME';
                            oppToken.pos = -1;
                            killHappened = true;
                            const log = document.createElement('div');
                            log.innerText = `${color.toUpperCase()} killed ${opp.toUpperCase()}`;
                            log.className = 'game-status';
                            document.querySelector('.ludo-controls').appendChild(log);
                            setTimeout(() => log.remove(), 2000);
                        }
                    });
                });
            }
        }

        this.renderState();

        const finished = token.state === 'FINISHED';
        if (this.diceValue === 6 || killHappened || finished) {
            this.consecutiveSixes = (this.diceValue === 6) ? this.consecutiveSixes : 0;
            this.gameState = 'WAITING_FOR_ROLL';
            if (this.isAI[color]) setTimeout(() => this.rollDice(), 1000);
        } else {
            this.nextTurn();
        }

        if (this.isOnline) this.sendState();
    },

    nextTurn: function () {
        // Find next player index
        this.activePlayerIndex = (this.activePlayerIndex + 1) % this.players.length;
        this.consecutiveSixes = 0;
        this.gameState = 'WAITING_FOR_ROLL';
        this.renderState();

        const nextPlayer = this.players[this.activePlayerIndex];
        if (this.isAI[nextPlayer]) {
            setTimeout(() => this.rollDice(), 1000);
        }
    },

    checkWinCondition: function (player) {
        const count = this.tokens[player].filter(t => t.state === 'FINISHED').length;
        if (count === 4) {
            alert(`GAME OVER! ${player.toUpperCase()} WINS!`);
            this.init(this.container); // Reset to setup
        }
    },

    // --- UI RENDERING ---
    setupBoardUI: function () {
        if (document.getElementById('ludo-generated')) document.getElementById('ludo-generated').remove(); // Re-render for different player counts if needed, or just clear board

        // Just clear Setup UI and put board
        this.container.innerHTML = `
            <div class="ludo-wrapper" id="ludo-generated">
                <div class="ludo-controls">
                    <button class="back-link" onclick="Ludo.init(Ludo.container)">⚙️ Setup</button>
                    <div class="turn-indicator" id="ludo-turn-text">Red's Turn</div>
                    <div class="dice-box" id="ludo-dice" onclick="Ludo.rollDice()">🎲</div>
                </div>
                <div class="ludo-board" id="ludo-board-grid">
                    <div class="l-base l-red-base"><div class="base-inner" id="base-red"></div></div>
                    <div class="l-base l-green-base"><div class="base-inner" id="base-green"></div></div>
                    <div class="l-base l-blue-base"><div class="base-inner" id="base-blue"></div></div>
                    <div class="l-base l-yellow-base"><div class="base-inner" id="base-yellow"></div></div>
                    <div class="l-center"></div>
                </div>
            </div>
        `;
        this.generateGridCells();

        // Hide unused bases
        this.allColors.forEach(c => {
            if (!this.players.includes(c)) {
                // Dim or hide base
                document.querySelector(`.l-${c}-base`).style.opacity = '0.3';
            }
        });
    },

    generateGridCells: function () {
        const board = document.getElementById('ludo-board-grid');
        const addCell = (r, c, type) => {
            const el = document.createElement('div');
            el.className = `l-cell ${type || ''}`;
            el.style.gridRow = r;
            el.style.gridColumn = c;
            if ((r === 7 && c === 2) || (r === 2 && c === 9) || (r === 9 && c === 14) || (r === 14 && c === 7) ||
                (r === 3 && c === 7) || (r === 7 && c === 13) || (r === 13 && c === 9) || (r === 9 && c === 3)) {
                el.classList.add('safe-star');
            }
            if (r === 7 && c === 2) el.classList.add('start-red');
            if (r === 2 && c === 9) el.classList.add('start-green');
            if (r === 9 && c === 14) el.classList.add('start-yellow');
            if (r === 14 && c === 7) el.classList.add('start-blue');
            board.appendChild(el);
        };
        for (let c = 1; c <= 6; c++) { addCell(7, c); addCell(8, c, c > 1 ? 'path-red' : ''); addCell(9, c); }
        for (let r = 1; r <= 6; r++) { addCell(r, 7); addCell(r, 8, r < 6 ? 'path-green' : ''); addCell(r, 9); }
        for (let c = 10; c <= 15; c++) { addCell(7, c); addCell(8, c, c < 15 ? 'path-yellow' : ''); addCell(9, c); }
        for (let r = 10; r <= 15; r++) { addCell(r, 7); addCell(r, 8, r > 10 ? 'path-blue' : ''); addCell(r, 9); }
    },

    renderState: function () {
        const turnText = document.getElementById('ludo-turn-text');
        if (turnText) {
            const player = this.players[this.activePlayerIndex];
            turnText.innerText = `${player.toUpperCase()}'s Turn ${this.isAI[player] ? '(AI)' : ''}`;
            turnText.style.color = this.getColorHex(player);
        }

        document.querySelectorAll('.token').forEach(t => t.remove());

        this.players.forEach(color => {
            this.tokens[color].forEach(token => {
                if (token.state === 'FINISHED') return;
                const el = document.createElement('div');
                el.className = `token token-${color}`;
                el.id = token.id;
                el.onclick = () => Ludo.moveToken(token.id);

                if (token.state === 'HOME') {
                    document.getElementById(`base-${color}`).appendChild(el);
                    el.classList.add('home-circle');
                } else if (token.state === 'BOARD') {
                    const coords = this.pathMap[token.pos];
                    el.style.gridRow = coords.r;
                    el.style.gridColumn = coords.c;
                    document.getElementById('ludo-board-grid').appendChild(el);
                } else if (token.state === 'HOME_PATH') {
                    const coords = this.homePaths[color][token.pos];
                    el.style.gridRow = coords.r;
                    el.style.gridColumn = coords.c;
                    document.getElementById('ludo-board-grid').appendChild(el);
                }
            });
        });
    },

    highlightTokens: function (validTokens) {
        validTokens.forEach(t => { const el = document.getElementById(t.id); if (el) el.classList.add('active-turn'); });
    },
    removeHighlights: function () {
        document.querySelectorAll('.active-turn').forEach(el => el.classList.remove('active-turn'));
    },
    getColorHex: function (color) {
        return ({ 'red': '#ff4757', 'green': '#2ed573', 'yellow': '#ffa502', 'blue': '#3742fa' })[color];
    }
};
