(() => {
    const loginForm = document.getElementById('loginForm');
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const loginBtn = document.getElementById('loginBtn');
    const loginError = document.getElementById('loginError');
    const loginScreen = document.getElementById('loginScreen');
    const adminPanel = document.getElementById('adminPanel');
    const adminUser = document.getElementById('adminUser');
    const logoutBtn = document.getElementById('logoutBtn');

    async function verificarSesion() {
        const { data: { session } } = await supabaseClient.auth.getSession();

        if (session) {
            mostrarAdmin(session.user);
        } else {
            mostrarLogin();
        }
    }

    let adminInicializado = false;

    function mostrarAdmin(user) {
        loginScreen.style.display = 'none';
        adminPanel.style.display = 'block';
        adminUser.textContent = user.email;

        if (!adminInicializado && typeof window.onAdminReady === 'function') {
            adminInicializado = true;
            window.onAdminReady(user);
        }
    }

    function mostrarLogin() {
        loginScreen.style.display = 'flex';
        adminPanel.style.display = 'none';
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.textContent = '';
        loginBtn.disabled = true;
        loginBtn.textContent = 'Ingresando...';

        const email = loginEmail.value.trim();
        const password = loginPassword.value;

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            loginError.textContent = error.message === 'Invalid login credentials'
                ? 'Correo o contraseña incorrectos.'
                : error.message;
            loginBtn.disabled = false;
            loginBtn.textContent = 'Iniciar Sesión';
            return;
        }

        mostrarAdmin(data.user);
        loginBtn.disabled = false;
        loginBtn.textContent = 'Iniciar Sesión';
    });

    logoutBtn.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        mostrarLogin();
        loginEmail.value = '';
        loginPassword.value = '';
        loginError.textContent = '';
    });

    supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' && session) {
            mostrarAdmin(session.user);
        } else if (event === 'SIGNED_OUT') {
            mostrarLogin();
        }
    });

    verificarSesion();
})();
