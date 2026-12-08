// Admin dashboard behavior.

// This block protects the admin page from non-admin visitors.
const loggedInMatricule = getLoggedInMatricule();
const loggedInUser = findUserByMatricule(loggedInMatricule);
if (loggedInUser === null) {
    window.location.href = "../login/index.html";
}
if (loggedInUser !== null && loggedInUser.isAdmin === false) {
    window.location.href = "../login/index.html";
}

// This block remembers the admin page elements.
const pendingList = document.getElementById("pendingList");
const approvedList = document.getElementById("approvedList");
const generatePairingsButton = document.getElementById("generatePairingsButton");
const pairingMessage = document.getElementById("pairingMessage");
const adminLogOutButton = document.getElementById("adminLogOutButton");

// This function shows all users waiting for approval.
function showPendingUsers() {
    pendingList.innerHTML = "";
    const allUsers = getAllUsers();
    let foundPendingUser = false;

    for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
        if (allUsers[userIndex].approved === false) {
            foundPendingUser = true;
            const pendingRow = document.createElement("div");
            pendingRow.className = "pending-row";

            const studentName = document.createElement("span");
            studentName.textContent = allUsers[userIndex].name + " (" + allUsers[userIndex].matricule + ")";

            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.type = "button";

            // This block approves the selected student when its button is pressed.
            approveButton.addEventListener("click", function () {
                const selectedMatricule = allUsers[userIndex].matricule;
                const latestUsers = getAllUsers();
                for (let latestIndex = 0; latestIndex < latestUsers.length; latestIndex++) {
                    if (latestUsers[latestIndex].matricule === selectedMatricule) {
                        latestUsers[latestIndex].approved = true;
                    }
                }
                saveAllUsers(latestUsers);
                showPendingUsers();
                showApprovedUsers();
            });

            pendingRow.appendChild(studentName);
            pendingRow.appendChild(approveButton);
            pendingList.appendChild(pendingRow);
        }
    }

    // This block gives a friendly message when everyone is approved.
    if (foundPendingUser === false) {
        pendingList.textContent = "No students are waiting for approval.";
    }
}

// This function shows approved students and their pairing if it exists.
function showApprovedUsers() {
    approvedList.innerHTML = "";
    const allUsers = getAllUsers();
    let pairingsExist = false;

    // This block checks whether at least one approved student has a target.
    for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
        if (allUsers[userIndex].approved === true && allUsers[userIndex].isAdmin === false && allUsers[userIndex].target !== "") {
            pairingsExist = true;
        }
    }

    // This block makes one row for every approved student.
    for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
        if (allUsers[userIndex].approved === true && allUsers[userIndex].isAdmin === false) {
            const approvedRow = document.createElement("div");
            approvedRow.className = "approved-row";

            let rowText = allUsers[userIndex].name + " (" + allUsers[userIndex].matricule + ")";
            if (pairingsExist === true && allUsers[userIndex].target !== "") {
                const targetUser = findUserByMatricule(allUsers[userIndex].target);
                if (targetUser !== null) {
                    rowText = rowText + " gives to " + targetUser.name + " (" + targetUser.matricule + ")";
                }
            }

            approvedRow.textContent = rowText;
            approvedList.appendChild(approvedRow);
        }
    }

    // This block gives a friendly message if no students are approved yet.
    if (approvedList.children.length === 0) {
        approvedList.textContent = "No approved students yet.";
    }
}

// This block shuffles the list of approved students.
function shuffleStudents(studentList) {
    for (let shuffleIndex = studentList.length - 1; shuffleIndex > 0; shuffleIndex--) {
        const randomIndex = Math.floor(Math.random() * (shuffleIndex + 1));
        const savedStudent = studentList[shuffleIndex];
        studentList[shuffleIndex] = studentList[randomIndex];
        studentList[randomIndex] = savedStudent;
    }
}

// This block generates a new circular set of pairings.
generatePairingsButton.addEventListener("click", function () {
    const allUsers = getAllUsers();
    const approvedStudents = [];

    // This block collects approved non-admin users.
    for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
        if (allUsers[userIndex].approved === true && allUsers[userIndex].isAdmin === false) {
            approvedStudents.push(allUsers[userIndex]);
        }
    }

    // This block requires at least two students.
    if (approvedStudents.length < 2) {
        pairingMessage.textContent = "You need at least 2 approved students.";
        return;
    }

    // This block asks before replacing any pairings that already exist.
    let pairingsExist = false;
    for (let userIndex = 0; userIndex < approvedStudents.length; userIndex++) {
        if (approvedStudents[userIndex].target !== "") {
            pairingsExist = true;
        }
    }
    if (pairingsExist === true) {
        const confirmed = confirm("Pairings already exist. Generate new pairings?");
        if (confirmed === false) {
            return;
        }
    }

    // This block randomly shuffles the approved students.
    shuffleStudents(approvedStudents);

    // This block resets all reveals and assigns the next person as target.
    for (let studentIndex = 0; studentIndex < approvedStudents.length; studentIndex++) {
        approvedStudents[studentIndex].target = "";
        approvedStudents[studentIndex].hasRevealed = false;
    }
    for (let studentIndex = 0; studentIndex < approvedStudents.length; studentIndex++) {
        const nextIndex = (studentIndex + 1) % approvedStudents.length;
        approvedStudents[studentIndex].target = approvedStudents[nextIndex].matricule;
    }

    // This block copies the pairings back into the complete saved user list.
    for (let studentIndex = 0; studentIndex < approvedStudents.length; studentIndex++) {
        for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
            if (allUsers[userIndex].matricule === approvedStudents[studentIndex].matricule) {
                allUsers[userIndex].target = approvedStudents[studentIndex].target;
                allUsers[userIndex].hasRevealed = false;
            }
        }
    }

    saveAllUsers(allUsers);
    pairingMessage.textContent = "Pairings generated successfully.";
    showApprovedUsers();
});

// This block logs the admin out.
adminLogOutButton.addEventListener("click", function () {
    logOut();
    window.location.href = "../login/index.html";
});

// This block draws the lists as soon as the admin opens the page.
showPendingUsers();
showApprovedUsers();
