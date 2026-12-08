// Signup page behavior.

// This block remembers the signup form and message area.
const signupForm = document.getElementById("signupForm");
const signupName = document.getElementById("signupName");
const signupMatricule = document.getElementById("signupMatricule");
const signupPin = document.getElementById("signupPin");
const signupMessage = document.getElementById("signupMessage");

// This block handles a submitted signup form.
signupForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // This block reads and cleans the values entered by the student.
    const enteredName = signupName.value;
    const enteredMatricule = signupMatricule.value.toUpperCase().replace(/ /g, "");
    const enteredPin = signupPin.value;

    // This block checks that all fields contain useful values.
    if (enteredName === "" || enteredMatricule === "" || enteredPin === "") {
        signupMessage.textContent = "Please fill in every field.";
        return;
    }

    // This block requires exactly four numeric PIN digits.
    if (enteredPin.length !== 4 || isNaN(enteredPin)) {
        signupMessage.textContent = "Please enter exactly 4 digits for your PIN.";
        return;
    }

    // This block checks for a duplicate matricule.
    const existingUser = findUserByMatricule(enteredMatricule);
    if (existingUser !== null) {
        signupMessage.textContent = "That matricule already has an account.";
        return;
    }

    // This block creates the account and tells the student what happens next.
    addUser(enteredName, enteredMatricule, enteredPin);
    signupMessage.textContent = "Your account is waiting for admin approval.";
});
