// ===================================
// RESIDENT PROFILE MANAGEMENT
// ===================================

const defaultProfile = {
    fullName: "Resident Name",
    email: "",
    phone: "",
    houseNumber: "",
    address: "",
    neighbourhood: ""
};
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
// Retrieve saved profile or use demonstration data
function getProfile() {
    const saved = localStorage.getItem("residentProfile");

    return saved ? JSON.parse(saved) : defaultProfile;
}

// Save profile
function saveProfile(profile) {
    localStorage.setItem("residentProfile", JSON.stringify(profile));
}

// DISPLAY PROFILE
const profileData = getProfile();

if (document.getElementById("displayName")) {

    document.getElementById("displayName").textContent =
        profileData.fullName || "Resident Name";

    document.getElementById("fullName").textContent =
        profileData.fullName || "Not provided";

    document.getElementById("email").textContent =
        profileData.email || "Not provided";

    document.getElementById("phone").textContent =
        profileData.phone || "Not provided";

    document.getElementById("houseNumber").textContent =
        profileData.houseNumber || "Not provided";

    document.getElementById("address").textContent =
        profileData.address || "Not provided";

    document.getElementById("neighbourhood").textContent =
        profileData.neighbourhood || "Not provided";

    document.getElementById("profileAvatar").textContent =
        (profileData.fullName || "R").charAt(0).toUpperCase();
}
const photo = document.getElementById("profilePhoto");

if (photo && profileData.profilePicture) {
    photo.src = profileData.profilePicture;
    photo.style.display = "block";

    document.getElementById("profileAvatar").style.display = "none";
}


// ===================================
// EDIT PROFILE
// ===================================

const editForm = document.getElementById("editProfileForm");

if (editForm) {

    const fields = [
        "fullName",
        "email",
        "phone",
        "houseNumber",
        "address",
        "neighbourhood"
    ];

    // Load existing information into form
    const savedProfile = getProfile();

    fields.forEach(id => {
        document.getElementById(id).value =
            savedProfile[id] || "";
    });

    editForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let valid = true;

        fields.forEach(id => {

            const input = document.getElementById(id);
            const error = input.parentElement.querySelector(".error");

            error.textContent = "";

            if (!input.value.trim()) {
                error.textContent = "This field is required.";
                valid = false;
            }

        });

        const email = document.getElementById("email");

        if (email.value.trim() && !validEmail(email.value.trim())) {
            email.parentElement.querySelector(".error").textContent =
                "Enter a valid email address.";
            valid = false;
        }

        if (!valid) return;

        const updatedProfile = {};

        fields.forEach(id => {
            updatedProfile[id] =
                document.getElementById(id).value.trim();
        });
        updatedProfile.profilePicture = selectedPicture;    
        saveProfile(updatedProfile);

        document.getElementById("profileMessage").textContent =
            "Your profile has been updated successfully!";

    });

}
// ===================================
// ACCOUNT SETTINGS
// ===================================

const changePasswordForm =
    document.getElementById("changePasswordForm");

if (changePasswordForm) {

    changePasswordForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const current = document.getElementById("currentPassword");
        const newPass = document.getElementById("newPassword");
        const confirm = document.getElementById("confirmPassword");

        [current, newPass, confirm].forEach(input => {
            input.parentElement.querySelector(".error").textContent = "";
        });

        let valid = true;

        if (!current.value) {
            current.parentElement.querySelector(".error").textContent =
                "Enter your current password.";
            valid = false;
        }

        if (newPass.value.length < 8) {
            newPass.parentElement.querySelector(".error").textContent =
                "Password must contain at least 8 characters.";
            valid = false;
        }

        if (newPass.value !== confirm.value) {
            confirm.parentElement.querySelector(".error").textContent =
                "Passwords do not match.";
            valid = false;
        }

        if (current.value && newPass.value === current.value) {
            newPass.parentElement.querySelector(".error").textContent =
                "Choose a different password.";
            valid = false;
        }

        if (!valid) return;

        document.getElementById("settingsMessage").textContent =
            "Password validated. Actual password updating requires backend integration.";

        changePasswordForm.reset();
    });
}


// ===================================
// LOGOUT INTERACTION
// ===================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        const confirmLogout =
            confirm("Are you sure you want to log out?");

        if (confirmLogout) {
            window.location.href = "../auth/login.html";
        }

    });

}// ===================================
// PROFILE PICTURE UPLOAD
// ===================================

const pictureInput = document.getElementById("profilePicture");
const imagePreview = document.getElementById("imagePreview");

let selectedPicture = getProfile().profilePicture || "";

if (pictureInput) {

    if (selectedPicture) {
        imagePreview.src = selectedPicture;
        imagePreview.style.display = "block";
    }

    pictureInput.addEventListener("change", function() {

        const file = this.files[0];

        if (!file) return;

        const error = this.parentElement.querySelector(".error");
        error.textContent = "";

        if (!file.type.startsWith("image/")) {
            error.textContent = "Please select an image.";
            this.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            error.textContent = "Image must not exceed 2MB.";
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {
            selectedPicture = event.target.result;
            imagePreview.src = selectedPicture;
            imagePreview.style.display = "block";
        };

        reader.readAsDataURL(file);

    });
}