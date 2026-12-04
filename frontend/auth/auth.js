// ===================================
// NEIGHBOURHOOD COMMUNITY AUTHENTICATION
// ===================================

// PASSWORD VISIBILITY
document.querySelectorAll(".toggle-password").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (!input) return;

        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        button.textContent = visible ? "Hide" : "Show";
    });
});


// DISPLAY FIELD ERROR
function showError(input, message) {
    const group = input.closest(".form-group");
    const error = group?.querySelector(".error");

    if (error) error.textContent = message;
}


// CLEAR FIELD ERROR
function clearError(input) {
    showError(input, "");
}


// DISPLAY FORM MESSAGE
function showMessage(form, message, type) {
    const messageBox = form.querySelector(".form-message");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = "form-message " + type;
}


// BACKEND API (see backend/README.md)
const NC_API = location.port === "3000" ? "/api" : "http://localhost:3000/api";

async function callApi(path, body) {
    let response;
    try {
        response = await fetch(NC_API + path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
    } catch {
        throw new Error("Cannot reach the server. Start the backend (npm start) and MySQL in XAMPP.");
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    return data;
}

// Save the logged-in user (read by every page) and go to the home page
function startSession(user) {
    localStorage.setItem("nc_current_user", JSON.stringify(user));
    window.location.href = "../index.html";
}


// BASIC EMAIL VALIDATION
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


// LOGIN FORM
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        let valid = true;

        const email = document.getElementById("email");
        const password = document.getElementById("password");

        [email, password].forEach(clearError);

        if (!validEmail(email.value.trim())) {
            showError(email, "Please enter a valid email address.");
            valid = false;
        }

        if (!password.value) {
            showError(password, "Password is required.");
            valid = false;
        }

        if (!valid) {
            showMessage(loginForm, "Please correct the errors above.", "failure");
            return;
        }

        try {
            showMessage(loginForm, "Logging in...", "success");
            const user = await callApi("/auth/login", {
                email: email.value.trim(),
                password: password.value
            });
            startSession(user);
        } catch (error) {
            showMessage(loginForm, error.message, "failure");
        }
    });
}


// REGISTRATION FORM
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        let valid = true;

        const fields = [
            "firstName",
            "lastName",
            "email",
            "phone",
            "address",
            "houseNumber",
            "neighbourhood",
            "password",
            "confirmPassword"
        ];

        fields.forEach(id => {
            const input = document.getElementById(id);
            clearError(input);

            if (!input.value.trim()) {
                showError(input, "This field is required.");
                valid = false;
            }
        });

        const email = document.getElementById("email");
        const phone = document.getElementById("phone");
        const password = document.getElementById("password");
        const confirmPassword = document.getElementById("confirmPassword");
        const terms = document.getElementById("terms");
        const termsError = document.getElementById("termsError");

        if (email.value.trim() && !validEmail(email.value.trim())) {
            showError(email, "Enter a valid email address.");
            valid = false;
        }

        if (phone.value.trim() &&
            !/^\+?[\d\s()-]{7,20}$/.test(phone.value.trim())) {
            showError(phone, "Enter a valid phone number.");
            valid = false;
        }

        if (password.value && password.value.length < 8) {
            showError(password, "Password must contain at least 8 characters.");
            valid = false;
        }

        if (confirmPassword.value &&
            password.value !== confirmPassword.value) {
            showError(confirmPassword, "Passwords do not match.");
            valid = false;
        }

        termsError.textContent = "";

        if (!terms.checked) {
            termsError.textContent = "You must accept the terms and conditions.";
            valid = false;
        }

        if (!valid) {
            showMessage(registerForm, "Please correct the errors above.", "failure");
            return;
        }

        try {
            showMessage(registerForm, "Creating your account...", "success");
            const value = id => document.getElementById(id).value.trim();
            const user = await callApi("/auth/register", {
                firstName: value("firstName"),
                lastName: value("lastName"),
                email: value("email"),
                phone: value("phone"),
                address: value("address"),
                houseNumber: value("houseNumber"),
                neighbourhood: value("neighbourhood"),
                password: password.value
            });
            startSession(user);
        } catch (error) {
            showMessage(registerForm, error.message, "failure");
        }
    });
}
// ===================================
// FORGOT PASSWORD
// ===================================

const forgotForm = document.getElementById("forgotForm");

if (forgotForm) {

    forgotForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = document.getElementById("email");

        clearError(email);

        if (!validEmail(email.value.trim())) {

            showError(email, "Please enter a valid email address.");

            showMessage(
                forgotForm,
                "Please correct your email address.",
                "failure"
            );

            return;
        }

        showMessage(
            forgotForm,
            "Your email has been validated. Password recovery will be handled by the backend.",
            "success"
        );

    });
}


// ===================================
// RESET PASSWORD
// ===================================

const resetForm = document.getElementById("resetForm");

if (resetForm) {

    resetForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const newPassword = document.getElementById("newPassword");

        const confirmPassword = document.getElementById("confirmNewPassword");

        clearError(newPassword);
        clearError(confirmPassword);

        let valid = true;

        if (newPassword.value.length < 8) {

            showError(
                newPassword,
                "Password must contain at least 8 characters."
            );

            valid = false;
        }

        if (newPassword.value !== confirmPassword.value) {

            showError(
                confirmPassword,
                "Passwords do not match."
            );

            valid = false;
        }

        if (!valid) {

            showMessage(
                resetForm,
                "Please correct the errors above.",
                "failure"
            );

            return;
        }

        showMessage(
            resetForm,
            "Password validated successfully. Actual password updating requires backend integration.",
            "success"
        );

    });

}