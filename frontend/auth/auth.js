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


// BASIC EMAIL VALIDATION
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


// LOGIN FORM
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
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

        showMessage(
            loginForm,
            "Form validated successfully. Backend authentication is pending.",
            "success"
        );
    });
}


// REGISTRATION FORM
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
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

        showMessage(
            registerForm,
            "Registration form validated successfully. Backend integration is pending.",
            "success"
        );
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