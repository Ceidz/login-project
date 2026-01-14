const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const tabGlider = document.getElementById('tabGlider');
const authForm = document.getElementById('authForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const btnText = document.querySelector('.btn-text');

const nameField = document.getElementById('nameField');
const confirmField = document.getElementById('confirmField');
const strengthContainer = document.getElementById('strengthContainer');
const passwordInput = document.getElementById('passwordInput');
const togglePassBtn = document.getElementById('togglePass');

let isLogin = true;

const checkAuthState = () => {
    const { auth, onAuthStateChanged } = window.firebaseAuth;
    onAuthStateChanged(auth, (user) => {
        if (user) {
            console.log("User is signed in:", user.email);
        } else {
            console.log("No user signed in.");
        }
    });
};

const initApp = () => {
    if (window.firebaseAuth) {
        checkAuthState();
    } else {
        setTimeout(initApp, 100);
    }
};
initApp();

function switchTab(clickedTab) {
    if ((clickedTab === 'login' && isLogin) || (clickedTab === 'signup' && !isLogin)) return;
    
    isLogin = !isLogin;
    
    requestAnimationFrame(() => {
        if (isLogin) {
            tabGlider.style.transform = 'translateX(0)';
            loginTab.classList.add('active');
            signupTab.classList.remove('active');
            formTitle.innerText = "Welcome Back";
            btnText.innerText = "Sign In";
            
            toggleField(nameField, false);
            toggleField(confirmField, false);
            strengthContainer.classList.remove('visible');
        } else {
            tabGlider.style.transform = 'translateX(100%)';
            signupTab.classList.add('active');
            loginTab.classList.remove('active');
            formTitle.innerText = "Create Account";
            btnText.innerText = "Sign Up";
            
            toggleField(nameField, true);
            toggleField(confirmField, true);
            strengthContainer.classList.add('visible');
        }
    });
}

function toggleField(element, show) {
    if (show) {
        element.style.display = 'block';
        element.classList.add('fade-in');
    } else {
        element.style.display = 'none';
        element.classList.remove('fade-in');
    }
}

loginTab.addEventListener('click', () => switchTab('login'));
signupTab.addEventListener('click', () => switchTab('signup'));

togglePassBtn.addEventListener('click', () => {
    const isPass = passwordInput.getAttribute('type') === 'password';
    passwordInput.setAttribute('type', isPass ? 'text' : 'password');
    
    togglePassBtn.querySelector('.eye-open').style.display = isPass ? 'none' : 'block';
    togglePassBtn.querySelector('.eye-closed').style.display = isPass ? 'block' : 'none';
});

passwordInput.addEventListener('input', (e) => {
    if (isLogin) return;
    
    const val = e.target.value;
    let strength = 0;
    if (val.length >= 8) strength++;
    if (/[A-Z]/.test(val)) strength++;
    if (/[0-9]/.test(val)) strength++;
    if (/[^A-Za-z0-9]/.test(val)) strength++;

    const bar = document.getElementById('strengthBar');
    const label = document.getElementById('strengthLabel');
    const colors = ['#ef4444', '#eab308', '#22c55e', '#22c55e'];
    const texts = ['Weak', 'Medium', 'Strong', 'Very Strong'];

    if (val.length > 0) {
        bar.style.width = (strength * 25 || 10) + '%';
        bar.style.backgroundColor = colors[strength - 1] || colors[0];
        label.innerText = texts[strength - 1] || 'Too Short';
        label.style.color = colors[strength - 1] || colors[0];
    } else {
        bar.style.width = '0';
        label.innerText = 'Password Strength';
        label.style.color = 'var(--text-muted)';
    }
});

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toastMessage');
    
    msgEl.innerText = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!window.firebaseAuth) {
        showToast("Firebase not initialized. Check your config.", "error");
        return;
    }

    const { auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = window.firebaseAuth;
    const email = document.getElementById('emailInput').value;
    const pass = passwordInput.value;

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
        if (isLogin) {
            await signInWithEmailAndPassword(auth, email, pass);
            showToast('Login Successful!', 'success');
        } else {
            const confirmPass = document.getElementById('confirmInput').value;
            if (pass !== confirmPass) throw new Error("Passwords do not match");
            
            await createUserWithEmailAndPassword(auth, email, pass);
            showToast('Account created! Switching to Login...', 'success');
            setTimeout(() => switchTab('login'), 2000);
        }
    } catch (error) {
        let friendlyMsg = error.message;
        
        if (error.code === 'auth/invalid-credential') friendlyMsg = "Invalid email or password.";
        if (error.code === 'auth/email-already-in-use') friendlyMsg = "This email is already registered.";
        if (error.code === 'auth/weak-password') friendlyMsg = "Password should be at least 6 characters.";
        
        showToast(friendlyMsg, 'error');
        document.getElementById('authCard').classList.add('shake');
        setTimeout(() => document.getElementById('authCard').classList.remove('shake'), 500);
    } finally {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
});