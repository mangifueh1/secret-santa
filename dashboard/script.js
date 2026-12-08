// Student dashboard behavior.

// This block sends visitors without a student login back to the login page.
const loggedInMatricule = getLoggedInMatricule();
if (loggedInMatricule === null) {
    window.location.href = "../login/index.html";
}

// This block loads the logged-in student.
const loggedInStudent = findUserByMatricule(loggedInMatricule);
if (loggedInStudent !== null && loggedInStudent.isAdmin === true) {
    window.location.href = "../admin/index.html";
}

// This block remembers the page elements used by the dashboard.
const welcomeMessage = document.getElementById("welcomeMessage");
const pairingMessage = document.getElementById("pairingMessage");
const revealButton = document.getElementById("revealButton");
const targetCard = document.getElementById("targetCard");
const studentLogOutButton = document.getElementById("studentLogOutButton");

// This block draws the welcome and target information.
if (loggedInStudent !== null) {
    welcomeMessage.textContent = "Welcome, " + loggedInStudent.name + "! ";

    // This block checks whether pairings exist for this student.
    if (loggedInStudent.target === "") {
        pairingMessage.textContent = "Pairings are not ready yet. Check back soon!";
        revealButton.style.display = "none";
        targetCard.style.display = "none";
    } else {
        pairingMessage.textContent = "";

        // This block shows the target immediately if it was already revealed.
        if (loggedInStudent.hasRevealed === true) {
            revealButton.style.display = "none";
            showTargetName();
        } else {
            revealButton.style.display = "block";
            targetCard.style.display = "none";
        }
    }
}

// This function finds the target's name and shows it in the card.
function showTargetName() {
    if (loggedInStudent === null) {
        return;
    }
    const targetUser = findUserByMatricule(loggedInStudent.target);
    if (targetUser !== null) {
        targetCard.textContent = "You give a gift to " + targetUser.name + "!";
        targetCard.style.display = "block";
    }
}

// This block reveals the target and removes the reveal button permanently.
revealButton.addEventListener("click", function () {
    if (loggedInStudent === null) {
        return;
    }

    // This block updates the student and saves that decision.
    loggedInStudent.hasRevealed = true;
    const allUsers = getAllUsers();
    for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
        if (allUsers[userIndex].matricule === loggedInStudent.matricule) {
            allUsers[userIndex].hasRevealed = true;
        }
    }
    saveAllUsers(allUsers);

    // This block hides the button and shows the permanent target card.
    revealButton.style.display = "none";
    showTargetName();
});

// This block logs the student out.
studentLogOutButton.addEventListener("click", function () {
    logOut();
    window.location.href = "../login/index.html";
});
