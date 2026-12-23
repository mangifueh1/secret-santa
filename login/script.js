import {
    authenticateUser,
    findUserByMatricule,
    getLoggedInUser,
    logOut
} from "../database/firebase-database.js";

const loginForm = document.getElementById("loginForm");
const loginMatricule = document.getElementById("loginMatricule");
const loginPin = document.getElementById("loginPin");
const loginMessage = document.getElementById("loginMessage");
const toggleLoginPin = document.getElementById("toggleLoginPin");
const loginEyeIcon = document.getElementById("loginEyeIcon");
const pendingApprovalCard = document.getElementById("pendingApprovalCard");
let pendingMatricule = "";
let approvalCheckTimer = null;

function stopApprovalWatch() {
    if (approvalCheckTimer !== null) {
        window.clearInterval(approvalCheckTimer);
        approvalCheckTimer = null;
    }
}

async function checkPendingApproval() {
    if (!pendingMatricule) {
        return;
    }
    try {
        const user = await findUserByMatricule(pendingMatricule);
        if (user && user.approved) {
            stopApprovalWatch();
            pendingMatricule = "";
            window.location.href = "../dashboard/index.html";
        }
    } catch (error) {
        console.error("Could not check student approval.", error);
        loginMessage.textContent = "Could not check approval status. Please refresh and try again.";
        stopApprovalWatch();
    }
}

toggleLoginPin.addEventListener("click", function () {
    const showPin = loginPin.type === "password";
    loginPin.type = showPin ? "text" : "password";
    loginEyeIcon.textContent = showPin ? "visibility_off" : "visibility";
    toggleLoginPin.setAttribute("aria-label", showPin ? "Hide PIN" : "Show PIN");
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    stopApprovalWatch();
    pendingMatricule = "";
    pendingApprovalCard.hidden = true;
    loginMessage.textContent = "";

    const matricule = loginMatricule.value.trim().toUpperCase().replace(/\s/g, "");
    const pin = loginPin.value;
    if (!/^\d{4}$/.test(pin)) {
        loginMessage.textContent = "Please enter exactly 4 digits for your PIN.";
        return;
    }

    const submitButton = loginForm.querySelector('button[type="submit"]');
    const originalLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = "Signing in...";
    try {
        await logOut();
        const result = await authenticateUser(matricule, pin);
        if (!result.success) {
            if (result.reason === "pending-approval") {
                pendingMatricule = matricule;
                pendingApprovalCard.hidden = false;
                await checkPendingApproval();
                if (pendingMatricule) {
                    approvalCheckTimer = window.setInterval(checkPendingApproval, 3000);
                }
            } else {
                loginMessage.textContent = "Incorrect matricule or PIN.";
            }
            return;
        }

        window.location.href = result.user.isAdmin
            ? "../admin/index.html"
            : "../dashboard/index.html";
    } catch (error) {
        console.error("Login failed.", error);
        loginMessage.textContent =
            "Login could not be completed. Check your connection and Firebase setup, then try again.";
    } finally {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.textContent = originalLabel;
    }
});

getLoggedInUser().then(function (user) {
    if (user && user.isAdmin) {
        window.location.href = "../admin/index.html";
    } else if (user && user.approved) {
        window.location.href = "../dashboard/index.html";
    } else if (user) {
        pendingMatricule = user.matricule;
        pendingApprovalCard.hidden = false;
        approvalCheckTimer = window.setInterval(checkPendingApproval, 3000);
    }
}).catch(function (error) {
    console.error("Could not restore the signed-in user.", error);
});
