// Login page behavior.

// This block remembers the login form and message area.
const loginForm = document.getElementById("loginForm");
const loginMatricule = document.getElementById("loginMatricule");
const loginPin = document.getElementById("loginPin");
const loginMessage = document.getElementById("loginMessage");
const resetDemoLink = document.getElementById("resetDemoLink");

// This block handles login form submission.
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // This block cleans the entered matricule and reads the PIN.
    const enteredMatricule = loginMatricule.value.toUpperCase().replace(/ /g, "");
    const enteredPin = loginPin.value;

    // This block finds the matching user.
    const foundUser = findUserByMatricule(enteredMatricule);
    if (foundUser === null) {
        loginMessage.textContent = "We could not find that account.";
        return;
    }

    // This block checks the student's secret PIN.
    if (foundUser.pin !== enteredPin) {
        loginMessage.textContent = "That PIN is not correct.";
        return;
    }

    // This block stops an unapproved student from entering.
    if (foundUser.approved === false) {
        loginMessage.textContent = "Your account has not been approved yet.";
        return;
    }

    // This block remembers the successful login and opens the correct dashboard.
    setLoggedInMatricule(foundUser.matricule);
    if (foundUser.isAdmin === true) {
        window.location.href = "../admin/index.html";
    } else {
        window.location.href = "../dashboard/index.html";
    }
});

// This block resets demo data when the small testing link is pressed.
resetDemoLink.addEventListener("click", function (event) {
    event.preventDefault();
    resetFakeData();
    loginMessage.textContent = "Demo data has been reset.";
});
