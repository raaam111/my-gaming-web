// Firebase Configuration (Replace with your own if you want to host it yourself)
// Using a demo project config or instructions for user to fill
// I will put placeholders that the user MUST replace.

const Multiplayer = {
    db: null,
    roomCode: null,
    playerRole: null, // 'host' or 'guest-1', 'guest-2' etc
    gameSubscription: null,

    // Config: Placeholder - User needs to fill this!
    firebaseConfig: {
        apiKey: "YOUR_API_KEY",
        authDomain: "playzmine-game.firebaseapp.com",
        databaseURL: "https://playzmine-game-default-rtdb.firebaseio.com",
        projectId: "playzmine-game",
        storageBucket: "playzmine-game.appspot.com",
        messagingSenderId: "1234567890",
        appId: "1:1234567890:web:abcdef123456"
    },

    init: function () {
        // Initialize Firebase
        if (typeof firebase === 'undefined') {
            console.error("Firebase SDK not loaded.");
            return;
        }
        if (!firebase.apps.length) {
            firebase.initializeApp(this.firebaseConfig);
        }
        this.db = firebase.database();
    },

    createRoom: function (gameType, callback) {
        if (!this.db) this.init();

        this.roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        this.playerRole = 'host';

        const roomData = {
            type: gameType,
            status: 'waiting',
            players: {
                host: { name: app.currentUser ? app.currentUser.username : 'Host', id: 'host' }
            },
            gameState: null // Initial state
        };

        this.db.ref('rooms/' + this.roomCode).set(roomData)
            .then(() => callback(this.roomCode))
            .catch(err => alert("Error creating room: " + err.message));

        this.subscribe(gameType);
    },

    joinRoom: function (code, callback) {
        if (!this.db) this.init();
        this.roomCode = code.toUpperCase();

        const roomRef = this.db.ref('rooms/' + this.roomCode);
        roomRef.once('value', snapshot => {
            const data = snapshot.val();
            if (!data) {
                alert("Room not found!");
                return;
            }

            // Determine Role
            const playerCount = Object.keys(data.players || {}).length;
            if (playerCount >= 4) { // Ludo max 4
                alert("Room is full!");
                return;
            }

            const playerId = `guest-${playerCount}`;
            this.playerRole = playerId;

            // Add Player
            roomRef.child('players/' + playerId).set({
                name: app.currentUser ? app.currentUser.username : 'Guest',
                id: playerId
            });

            callback(data.type);
            this.subscribe(data.type);
        });
    },

    subscribe: function (gameType) {
        const roomRef = this.db.ref('rooms/' + this.roomCode);

        roomRef.on('value', snapshot => {
            const data = snapshot.val();
            if (data && data.gameState) {
                // Relay update to the specific game controller
                if (gameType === 'tictactoe') TicTacToe.onRemoteUpdate(data.gameState);
                if (gameType === 'ludo') Ludo.onRemoteUpdate(data.gameState);
            }
        });
    },

    sendUpdate: function (gameState) {
        if (this.roomCode) {
            this.db.ref('rooms/' + this.roomCode).update({
                gameState: gameState
            });
        }
    }
};
