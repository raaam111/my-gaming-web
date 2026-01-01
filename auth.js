const Auth = {
    init: function () {
        document.getElementById('login-form').addEventListener('submit', this.handleLogin.bind(this));
        document.getElementById('signup-form').addEventListener('submit', this.handleSignup.bind(this));
    },

    handleSignup: function (e) {
        e.preventDefault();
        const username = document.getElementById('signup-username').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        if (username && email && password) {
            const user = { username, email, password }; // In real app, hash password!
            // Start simple: just one user in local storage for demo, or a list? 
            // For this task, simple replace is enough to show functionality.
            localStorage.setItem('playzmine_user', JSON.stringify(user));

            // Auto login
            app.currentUser = user;
            app.showDashboard();
            alert('Welcome to PlayzMine! Account created.');
        }
    },

    handleLogin: function (e) {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        // Mock login - accepts any name if it matches the stored one, or just lets them in for demo if empty?
        // Let's stick to the stored one.

        const storedUser = localStorage.getItem('playzmine_user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            if (user.username === username) {
                app.currentUser = user;
                app.showDashboard();
            } else {
                alert('Invalid Credentials (Hint: it uses local storage, did you sign up?)');
            }
        } else {
            alert('No user found. Please sign up first.');
        }
    },

    logout: function () {
        localStorage.removeItem('playzmine_user');
    }
};
