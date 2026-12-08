// Later, this is the only file we will replace with a real database (Firebase).

// This key is the name used to store all users in the browser.
const fakeDatabaseKey = "secretSantaUsers";

// This function gets every saved user or an empty array.
function getAllUsers() {
    const savedUsers = localStorage.getItem(fakeDatabaseKey);
    if (savedUsers === null) {
        return [];
    }
    return JSON.parse(savedUsers);
}

// This function saves the complete user array.
function saveAllUsers(users) {
    localStorage.setItem(fakeDatabaseKey, JSON.stringify(users));
}

// This function finds one user by matricule.
function findUserByMatricule(matricule) {
    const allUsers = getAllUsers();
    for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
        if (allUsers[userIndex].matricule === matricule) {
            return allUsers[userIndex];
        }
    }
    return null;
}

// This function adds a student with a waiting-for-approval status.
function addUser(name, matricule, pin) {
    const allUsers = getAllUsers();
    const newUser = {
        name: name,
        matricule: matricule,
        pin: pin,
        approved: false,
        isAdmin: false,
        target: "",
        hasRevealed: false
    };
    allUsers.push(newUser);
    saveAllUsers(allUsers);
}

// This function returns the matricule of the logged-in person.
function getLoggedInMatricule() {
    return localStorage.getItem("secretSantaLoggedIn");
}

// This function remembers who is logged in.
function setLoggedInMatricule(matricule) {
    localStorage.setItem("secretSantaLoggedIn", matricule);
}

// This function clears the logged-in person.
function logOut() {
    localStorage.removeItem("secretSantaLoggedIn");
}

// This function resets the fake demo users and removes the login.
function resetFakeData() {
    const startingUsers = [
        { name: "Class Admin", matricule: "ADMIN001", pin: "0000", approved: true, isAdmin: true, target: "", hasRevealed: false },
        { name: "Alex Snow", matricule: "STU001", pin: "1111", approved: true, isAdmin: false, target: "", hasRevealed: false },
        { name: "Bella Frost", matricule: "STU002", pin: "2222", approved: true, isAdmin: false, target: "", hasRevealed: false },
        { name: "Charlie Holly", matricule: "STU003", pin: "3333", approved: true, isAdmin: false, target: "", hasRevealed: false },
        { name: "Dana Bells", matricule: "STU004", pin: "4444", approved: true, isAdmin: false, target: "", hasRevealed: false },
        { name: "Ellie Star", matricule: "STU005", pin: "5555", approved: false, isAdmin: false, target: "", hasRevealed: false },
        { name: "Finn Gift", matricule: "STU006", pin: "6666", approved: false, isAdmin: false, target: "", hasRevealed: false }
    ];
    saveAllUsers(startingUsers);
    logOut();
}

// This block creates mock data the first time the site is used.
if (getAllUsers().length === 0) {
    resetFakeData();
}
