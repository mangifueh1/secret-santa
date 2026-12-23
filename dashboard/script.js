import {
    findUserByMatricule,
    getLoggedInUser,
    logOut,
    revealAssignedStudent,
    watchStudent
} from "../database/firebase-database.js";

const $ = function (id) { return document.getElementById(id); };
let studentMatricule = "";
let recipientLoadInProgress = false;

function renderPreferences(preferences) {
    const list = $("recipient-preferences");
    list.replaceChildren();

    if (!preferences || preferences.length === 0) {
        list.textContent = "No gift preferences were provided.";
        return;
    }

    preferences.forEach(function (preference, index) {
        const item = document.createElement("li");
        const number = document.createElement("span");
        const text = document.createElement("span");
        number.className = "preference-number";
        text.textContent = preference;
        number.textContent = String(index + 1);
        item.append(number, text);
        list.appendChild(item);
    });
}

async function renderDashboard(student) {
    if (!student || student.isAdmin || !student.approved) {
        await logOut();
        window.location.href = "../login/index.html";
        return;
    }

    $("welcome-name").textContent = `Welcome, ${student.name}!`;
    $("registration-status").textContent = "Approved";

    const hasPairing = Boolean(student.target);
    const revealed = Boolean(student.hasRevealed && hasPairing);
    $("exchange-status").textContent = revealed
        ? "Recipient Revealed"
        : hasPairing ? "Pairings Ready" : "Waiting";
    $("step-in-process").textContent = hasPairing ? "Pairings ready" : "Ready to reveal";
    document.querySelectorAll(".step").forEach(function (step) {
        step.classList.toggle("active", step.id === (
            revealed ? "step-completed" : hasPairing ? "step-in-process" : "step-not-started"
        ));
    });

    $("pair-placeholder").hidden = revealed;
    $("pair-details").hidden = true;
    $("reveal-button").hidden = !hasPairing || revealed;
    $("placeholder-heading").textContent = hasPairing
        ? "Your surprise is ready!"
        : "Your surprise is waiting!";
    $("pair-status").textContent = hasPairing ? "Ready to Reveal" : "Not Assigned";
    $("pair-status").className = hasPairing ? "pill pill-green" : "pill pill-red";
    $("pairing-status").textContent = hasPairing
        ? "Your pairing is ready. Reveal your assigned student when you are ready."
        : "The admin has not generated your pairing yet. Check back soon.";

    if (!revealed || recipientLoadInProgress) {
        return;
    }
    recipientLoadInProgress = true;
    try {
        const recipient = await findUserByMatricule(student.target);
        if (!recipient) {
            $("dashboard-message").textContent =
                "Your assignment could not be found. Please contact the admin.";
            $("pair-placeholder").hidden = false;
            return;
        }

        $("pair-placeholder").hidden = true;
        $("pair-details").hidden = false;
        $("pair-status").textContent = "Assigned";
        $("pair-status").className = "pill pill-green";
        $("recipient-name").textContent = recipient.name;
        $("recipient-meta").textContent =
            `Matricule: ${recipient.matricule} · Gender: ${recipient.gender || "Not provided"}`;
        $("recipient-first-name").textContent = recipient.name;
        $("recipient-preferences-title").textContent =
            `${recipient.name.split(" ")[0]}'s Gift Preferences`;
        renderPreferences(recipient.preferences);
    } catch (error) {
        console.error("Could not load the assigned student.", error);
        $("dashboard-message").textContent =
            "Your assigned student could not be loaded. Check your connection and try again.";
    } finally {
        recipientLoadInProgress = false;
    }
}

$("reveal-button").addEventListener("click", async function () {
    const button = $("reveal-button");
    const originalLabel = button.textContent;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = "Revealing...";
    $("dashboard-message").textContent = "";
    try {
        const result = await revealAssignedStudent(studentMatricule);
        if (!result.success) {
            $("dashboard-message").textContent =
                "Your assignment is not available yet. Please wait for the admin.";
            return;
        }
        $("dashboard-message").textContent = "Your Secret Santa recipient has been revealed.";
        await renderDashboard(await getLoggedInUser());
    } catch (error) {
        console.error("Could not reveal the assigned student.", error);
        $("dashboard-message").textContent =
            "Your assignment could not be revealed. Check your connection and try again.";
    } finally {
        if (button.isConnected) {
            button.disabled = false;
            button.removeAttribute("aria-busy");
            button.textContent = originalLabel;
        }
    }
});

$("logout-button").addEventListener("click", async function () {
    const button = $("logout-button");
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.querySelector("span").textContent = "Logging out...";
    try {
        await logOut();
        window.location.href = "../login/index.html";
    } catch (error) {
        console.error("Could not sign out.", error);
        button.disabled = false;
        button.removeAttribute("aria-busy");
        button.querySelector("span").textContent = "Logout";
        $("dashboard-message").textContent = "Could not sign out. Please try again.";
    }
});

async function startDashboard() {
    const student = await getLoggedInUser();
    if (!student || student.isAdmin || !student.approved) {
        await logOut();
        window.location.href = "../login/index.html";
        return;
    }

    studentMatricule = student.matricule;
    watchStudent(studentMatricule, function (updatedStudent) {
        renderDashboard(updatedStudent).catch(function (error) {
            console.error("Could not refresh the student dashboard.", error);
            $("dashboard-message").textContent =
                "Could not refresh your dashboard. Check your connection and try again.";
        });
    }, function (error) {
        console.error("Could not watch the student profile.", error);
        $("dashboard-message").textContent =
            "Could not load your account. Check your connection and Firebase permissions.";
    });
}

startDashboard().catch(function (error) {
    console.error("Could not load the student dashboard.", error);
    $("dashboard-message").textContent =
        "Could not load your dashboard. Check your Firebase setup and connection.";
});
