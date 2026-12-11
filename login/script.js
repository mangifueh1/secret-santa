// Login page behavior.

// This block remembers the login form and message area.
const loginForm = document.getElementById("loginForm");
const loginMatricule = document.getElementById("loginMatricule");
const loginPin = document.getElementById("loginPin");
const loginMessage = document.getElementById("loginMessage");

// This block handles a submitted login form.
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // This block reads and cleans the values entered by the user.
    const enteredMatricule = loginMatricule.value.toUpperCase().replace(/ /g, "");
    const enteredPin = loginPin.value;

    // This block checks that both fields contain values.
    if (enteredMatricule === "" || enteredPin === "") {
        loginMessage.textContent = "Please enter your matricule and PIN.";
        return;
    }

    // This block requires exactly four numeric PIN digits.
    if (enteredPin.length !== 4 || isNaN(enteredPin)) {
        loginMessage.textContent = "Please enter exactly 4 digits for your PIN.";
        return;
    }

    // This block finds the matricule in the fake database.
    const foundUser = findUserByMatricule(enteredMatricule);

    // This block stops the login when no account or PIN is correct.
    if (foundUser === null || foundUser.pin !== enteredPin) {
        loginMessage.textContent = "Incorrect matricule or PIN.";
        return;
    }

    // This block checks approval for a normal student account.
    if (foundUser.isAdmin === false && foundUser.approved === false) {
        loginMessage.textContent = "Your account is waiting for admin approval.";
        return;
    }

    // This block saves the login and opens the correct page.
    setLoggedInMatricule(foundUser.matricule);

    if (foundUser.isAdmin === true) {
        window.location.href = "../admin/index.html";
    } else {
        window.location.href = "../dashboard/index.html";
    }
});
