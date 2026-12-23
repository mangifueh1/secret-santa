import {
    isRegistrationOpen,
    registerStudent
} from "../database/firebase-database.js";

const signupForm = document.getElementById("signupForm");
const registrationClosedMessage = document.getElementById("registrationClosedMessage");

async function checkRegistrationStatus() {
    try {
        if (!(await isRegistrationOpen())) {
            signupForm.hidden = true;
            registrationClosedMessage.hidden = false;
            registrationClosedMessage.textContent =
                "Registration is currently closed. Please check back later.";
        }
    } catch (error) {
        console.error("Could not check the registration status.", error);
        signupForm.hidden = true;
        registrationClosedMessage.hidden = false;
        registrationClosedMessage.textContent =
            "Registration status could not be checked. Please try again later.";
    }
}

document.querySelectorAll(".show-pin").forEach(function (button) {
    button.addEventListener("click", function () {
        const input = document.getElementById(button.getAttribute("data-target"));
        input.type = input.type === "password" ? "text" : "password";
    });
});

signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = signupForm.querySelector('button[type="submit"]');
    if (submitButton.disabled) {
        return;
    }

    const name = document.getElementById("fullName").value.trim();
    const matricule = document.getElementById("matricule").value.toUpperCase().replace(/\s/g, "");
    const gender = document.getElementById("gender").value;
    const pin = document.getElementById("pin").value;
    const confirmPin = document.getElementById("confirmPin").value;
    const preferences = [
        document.getElementById("gift1").value.trim(),
        document.getElementById("gift2").value.trim(),
        document.getElementById("gift3").value.trim()
    ];

    if (!name || !matricule || !gender) {
        alert("Please complete all required registration fields.");
        return;
    }
    if (!/^\d{4}$/.test(pin)) {
        alert("Your PIN must contain exactly 4 digits.");
        return;
    }
    if (pin !== confirmPin) {
        alert("Your PINs do not match.");
        return;
    }

    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = "Creating account...";
    try {
        const registration = await registerStudent({
            name: name,
            matricule: matricule,
            pin: pin,
            gender: gender,
            preferences: preferences
        });

        if (!registration.success) {
            const messages = {
                "registration-closed": "Registration is currently closed. Please check back later.",
                "duplicate-matricule": "An account with that matricule already exists.",
                "invalid-details": "Please check your name, matricule, and PIN.",
                "invalid-gender": "Please select a valid gender.",
                "invalid-preferences": "Please enter all three gift preferences."
            };
            alert(messages[registration.reason] || "Registration could not be completed.");
            return;
        }

        alert("Registration completed successfully! Your account is waiting for admin approval.");
        window.location.href = "../login/index.html";
    } catch (error) {
        console.error("Student registration failed.", error);
        alert("Registration could not be completed. Check your connection and Firebase setup, then try again.");
    } finally {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.textContent = originalLabel;
    }
});

checkRegistrationStatus();
