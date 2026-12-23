import {
    approveUser,
    generatePairings,
    getAllUsers,
    getLoggedInUser,
    getPairingStatus,
    isRegistrationOpen,
    logOut,
    setRegistrationOpen
} from "../database/firebase-database.js";

async function startAdmin() {
const loggedInUser = await getLoggedInUser();
if (!loggedInUser || !loggedInUser.isAdmin) {
    logOut();
    window.location.href = "../login/index.html";
    return;
} else {
    const $ = function (id) { return document.getElementById(id); };
    const pendingList = $("pendingList");
    const approvedList = $("approvedList");
    const registrationToggle = $("registrationToggle");
    const generatePairingsButton = $("generatePairingsButton");
    const actionDialog = $("actionDialog");
    const pendingTab = $("pendingTab");
    const approvedTab = $("approvedTab");
    const studentPanels = $("studentPanels");
    const pageSize = 5;
    let pendingPage = 0;
    let approvedPage = 0;
    let activeStudentPanel = "pending";
    let swipeStart = null;
    let pendingAction = null;
    let successMessage = "";
    let actionInProgress = false;
    let actionButton = null;
    let actionButtonLabel = "";
    let actionWorkingLabel = "Working...";

    $("adminName").textContent = loggedInUser.name;

    function showConfirmation(title, message, confirmLabel, action, successFeedback,
        workingLabel, relatedButton) {
        $("dialogTitle").textContent = title;
        $("dialogMessage").textContent = message;
        $("confirmDialogButton").textContent = confirmLabel;
        pendingAction = action;
        successMessage = successFeedback;
        actionWorkingLabel = workingLabel || "Working...";
        actionButton = relatedButton || null;
        actionButtonLabel = actionButton ? actionButton.textContent : "";
        actionDialog.showModal();
        $("cancelDialogButton").focus();
    }

    function createStudentRow(user, isPending) {
        const row = document.createElement("div");
        row.className = "student-row";

        const identity = document.createElement("span");
        identity.className = "student-identity";
        const name = document.createElement("strong");
        name.textContent = user.name;
        const matricule = document.createElement("small");
        matricule.textContent = user.matricule;
        identity.append(name, matricule);
        row.appendChild(identity);

        if (isPending) {
            const approveButton = document.createElement("button");
            approveButton.type = "button";
            approveButton.className = "approve-button";
            approveButton.textContent = "Approve";
            approveButton.addEventListener("click", function () {
                showConfirmation(
                    "Approve student?",
                    `Do you want to approve ${user.matricule}?`,
                    "Approve student",
                    async function () {
                        const approvedSuccessfully = await approveUser(user.matricule);
                        return {
                            success: approvedSuccessfully,
                            reason: approvedSuccessfully ? "" : "approval-failed"
                        };
                    },
                    `${user.name} has been approved.`,
                    "Approving...",
                    approveButton
                );
            });
            row.appendChild(approveButton);
        } else {
            const state = document.createElement("span");
            state.className = user.target ? "student-state paired" : "student-state";
            state.textContent = user.target ? "Paired" : "Awaiting pairing";
            row.appendChild(state);
        }

        return row;
    }

    function renderStudents(users) {
        const students = users.filter(function (user) {
            return !user.isAdmin;
        });
        const pending = students.filter(function (user) {
            return !user.approved;
        });
        const approved = students.filter(function (user) {
            return user.approved;
        });

        $("registeredCount").textContent = String(students.length);
        $("approvedCount").textContent = String(approved.length);
        $("pendingCount").textContent = String(pending.length);
        $("pendingBadge").textContent = `${pending.length} pending`;
        $("approvedSummaryCount").textContent = `(${approved.length})`;

        pendingPage = renderPagination("pending", pending.length, pendingPage);
        approvedPage = renderPagination("approved", approved.length, approvedPage);
        pendingList.replaceChildren();
        approvedList.replaceChildren();
        if (pending.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No students are waiting for approval.";
            pendingList.appendChild(empty);
        } else {
            const firstIndex = pendingPage * pageSize;
            const pageUsers = pending.slice(firstIndex, firstIndex + pageSize);
            pageUsers.forEach(function (user) {
                pendingList.appendChild(createStudentRow(user, true));
            });
        }
        if (approved.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No approved students yet.";
            approvedList.appendChild(empty);
        } else {
            const firstIndex = approvedPage * pageSize;
            const pageUsers = approved.slice(firstIndex, firstIndex + pageSize);
            pageUsers.forEach(function (user) {
                approvedList.appendChild(createStudentRow(user, false));
            });
        }
    }

    function renderPagination(listName, itemCount, currentPage) {
        const pageCount = Math.ceil(itemCount / pageSize);
        const lastPage = Math.max(0, pageCount - 1);
        const page = Math.min(currentPage, lastPage);
        const firstItem = page * pageSize + 1;
        const lastItem = Math.min(firstItem + pageSize - 1, itemCount);
        const pagePrefix = listName === "pending" ? "Pending" : "Approved";
        $(`${listName}Pagination`).hidden = pageCount <= 1;
        $(`${listName}PageStatus`).textContent = itemCount === 0
            ? "No students to show"
            : `Showing ${firstItem}-${lastItem} of ${itemCount}`;
        $(`previous${pagePrefix}Page`).disabled = page === 0;
        $(`next${pagePrefix}Page`).disabled = page >= lastPage;
        return page;
    }

    function showStudentPanel(panelName) {
        activeStudentPanel = panelName;
        studentPanels.classList.toggle("show-approved", panelName === "approved");
        pendingTab.classList.toggle("active", panelName === "pending");
        approvedTab.classList.toggle("active", panelName === "approved");
        pendingTab.setAttribute("aria-selected", String(panelName === "pending"));
        approvedTab.setAttribute("aria-selected", String(panelName === "approved"));
        pendingTab.tabIndex = panelName === "pending" ? 0 : -1;
        approvedTab.tabIndex = panelName === "approved" ? 0 : -1;
        $("pendingPanel").setAttribute("aria-hidden", String(panelName !== "pending"));
        $("approvedPanel").setAttribute("aria-hidden", String(panelName !== "approved"));
        $("pendingPanel").inert = panelName !== "pending";
        $("approvedPanel").inert = panelName !== "approved";
    }

    async function renderRegistration() {
        const open = await isRegistrationOpen();
        $("registrationBadge").textContent = open ? "Open" : "Closed";
        $("registrationBadge").className = open
            ? "pill pill-green"
            : "pill pill-closed";
        $("registrationState").textContent = open
            ? "Registration is open"
            : "Registration is closed";
        $("registrationHelp").textContent = open
            ? "Students can create an account while registration is open."
            : "No new student accounts can be created while registration is closed.";
        $("registrationDescription").textContent = open
            ? "Signups are currently being accepted. Close registration before generating pairings."
            : "New signups are blocked. You can reopen registration to accept another group.";
        registrationToggle.setAttribute("aria-checked", String(open));
        registrationToggle.setAttribute("aria-label",
            open ? "Close student registration" : "Reopen student registration");
    }

    async function renderPairingStatus() {
        const status = await getPairingStatus();
        const registrationOpen = await isRegistrationOpen();
        $("unpairedCount").textContent = String(status.unpairedStudentCount);
        $("pairedCount").textContent = String(status.pairedStudentCount);

        if (registrationOpen) {
            $("pairingStatus").textContent =
                "Close registration before generating pairings.";
        } else if (status.unpairedStudentCount === 0 && status.pairedStudentCount > 0) {
            $("pairingStatus").textContent = "All approved students are paired.";
        } else if (status.unpairedStudentCount < 2) {
            $("pairingStatus").textContent =
                "At least two approved students without pairings are needed.";
        } else if (status.unpairedStudentCount % 2 !== 0) {
            $("pairingStatus").textContent =
                `Pairings need an even number of unpaired students (${status.unpairedStudentCount} now).`;
        } else {
            $("pairingStatus").textContent =
                `Ready to pair ${status.unpairedStudentCount} approved students. Existing pairings will stay unchanged.`;
        }
        generatePairingsButton.disabled = registrationOpen ||
            status.unpairedStudentCount < 2 ||
            status.unpairedStudentCount % 2 !== 0;
    }

    async function renderAdmin(users) {
        renderStudents(users || await getAllUsers());
        await renderRegistration();
        await renderPairingStatus();
    }

    registrationToggle.addEventListener("click", async function () {
        if (registrationToggle.disabled) {
            return;
        }
        registrationToggle.disabled = true;
        registrationToggle.setAttribute("aria-busy", "true");
        try {
            const open = await isRegistrationOpen();
            if (open) {
                showConfirmation(
                    "Close student registration?",
                    "Students will no longer be able to sign up. You can reopen registration later for another group.",
                    "Close registration",
                    function () { return setRegistrationOpen(false); },
                    "Registration closed.",
                    "Updating..."
                );
            } else {
                showConfirmation(
                    "Reopen student registration?",
                    "Students will be able to sign up again. Existing pairings will not be changed.",
                    "Reopen registration",
                    function () { return setRegistrationOpen(true); },
                    "Registration reopened.",
                    "Updating..."
                );
            }
        } catch (error) {
            console.error("Could not check the registration status.", error);
            $("pairingMessage").textContent =
                "Could not check registration status. Check your connection and try again.";
        } finally {
            registrationToggle.disabled = false;
            registrationToggle.removeAttribute("aria-busy");
        }
    });

    generatePairingsButton.addEventListener("click", async function () {
        if (generatePairingsButton.disabled) {
            return;
        }
        generatePairingsButton.disabled = true;
        generatePairingsButton.setAttribute("aria-busy", "true");
        generatePairingsButton.textContent = "Checking...";
        try {
            const status = await getPairingStatus();
            showConfirmation(
                "Generate Secret Santa pairings?",
                `This will pair ${status.unpairedStudentCount} approved students who do not have a pairing yet. Existing pairings will remain unchanged.`,
                "Generate pairings",
                generatePairings,
                "Pairings generated successfully.",
                "Generating..."
            );
        } catch (error) {
            console.error("Could not check pairing status.", error);
            $("pairingMessage").textContent =
                "Could not check pairing status. Check your connection and try again.";
        } finally {
            generatePairingsButton.removeAttribute("aria-busy");
            generatePairingsButton.textContent = "Generate pairings";
            try {
                await renderPairingStatus();
            } catch (error) {
                console.error("Could not refresh pairing status.", error);
                $("pairingMessage").textContent =
                    "Could not refresh pairing status. Check your connection and try again.";
            }
        }
    });

    pendingTab.addEventListener("click", function () {
        showStudentPanel("pending");
    });

    approvedTab.addEventListener("click", function () {
        showStudentPanel("approved");
    });

    [pendingTab, approvedTab].forEach(function (tab) {
        tab.addEventListener("keydown", function (event) {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                const nextPanel = activeStudentPanel === "pending" ? "approved" : "pending";
                showStudentPanel(nextPanel);
                (nextPanel === "pending" ? pendingTab : approvedTab).focus();
            }
        });
    });

    studentPanels.addEventListener("touchstart", function (event) {
        if (event.touches.length === 1) {
            swipeStart = {
                x: event.touches[0].clientX,
                y: event.touches[0].clientY
            };
        }
    }, { passive: true });

    studentPanels.addEventListener("touchend", function (event) {
        if (!swipeStart || event.changedTouches.length !== 1) {
            swipeStart = null;
            return;
        }

        const deltaX = event.changedTouches[0].clientX - swipeStart.x;
        const deltaY = event.changedTouches[0].clientY - swipeStart.y;
        if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 0 && activeStudentPanel === "pending") {
                showStudentPanel("approved");
            } else if (deltaX < 0 && activeStudentPanel === "approved") {
                showStudentPanel("pending");
            }
        }
        swipeStart = null;
    }, { passive: true });

    $("previousPendingPage").addEventListener("click", async function () {
        if (pendingPage > 0) {
            pendingPage -= 1;
            renderStudents(await getAllUsers());
        }
    });

    $("nextPendingPage").addEventListener("click", async function () {
        const users = await getAllUsers();
        const pendingCount = users.filter(function (user) {
            return !user.isAdmin && !user.approved;
        }).length;
        if (pendingPage < Math.ceil(pendingCount / pageSize) - 1) {
            pendingPage += 1;
            renderStudents(users);
        }
    });

    $("previousApprovedPage").addEventListener("click", async function () {
        if (approvedPage > 0) {
            approvedPage -= 1;
            renderStudents(await getAllUsers());
        }
    });

    $("nextApprovedPage").addEventListener("click", async function () {
        const users = await getAllUsers();
        const approvedCount = users.filter(function (user) {
            return !user.isAdmin && user.approved;
        }).length;
        if (approvedPage < Math.ceil(approvedCount / pageSize) - 1) {
            approvedPage += 1;
            renderStudents(users);
        }
    });

    $("confirmDialogButton").addEventListener("click", async function () {
        if (!pendingAction || actionInProgress) {
            return;
        }
        actionInProgress = true;
        const action = pendingAction;
        const confirmButton = $("confirmDialogButton");
        const cancelButton = $("cancelDialogButton");
        confirmButton.disabled = true;
        confirmButton.setAttribute("aria-busy", "true");
        confirmButton.textContent = actionWorkingLabel;
        cancelButton.disabled = true;
        if (actionButton) {
            actionButton.disabled = true;
            actionButton.setAttribute("aria-busy", "true");
            actionButton.textContent = actionWorkingLabel;
        }
        let result;
        try {
            result = await action();
        } catch (error) {
            console.error("Firebase admin action failed.", error);
            $("pairingMessage").textContent =
                "The action failed. Check your connection and Firebase permissions, then try again.";
            pendingAction = null;
            actionDialog.close();
            successMessage = "";
            if (actionButton && actionButton.isConnected) {
                actionButton.disabled = false;
                actionButton.removeAttribute("aria-busy");
                actionButton.textContent = actionButtonLabel;
            }
            actionButton = null;
            actionInProgress = false;
            confirmButton.disabled = false;
            confirmButton.removeAttribute("aria-busy");
            cancelButton.disabled = false;
            await renderAdmin();
            return;
        }
        pendingAction = null;
        actionDialog.close();
        if (!result.success) {
            const messages = {
                "admin-required": "Only an admin can change registration or generate pairings.",
                "registration-open": "Close registration before generating pairings.",
                "odd-student-count": "The number of approved students without pairings must be even.",
                "too-few-students": "At least two approved students without pairings are required.",
                "too-many-students": "Pairings cannot be generated for more than 500 students at once.",
                "approval-failed": "This student could not be approved. Refresh the page and try again."
            };
            $("pairingMessage").textContent =
                messages[result.reason] || "The action could not be completed. Refresh and try again.";
        } else {
            $("pairingMessage").textContent = successMessage;
        }
        successMessage = "";
        if (actionButton && actionButton.isConnected) {
            actionButton.disabled = false;
            actionButton.removeAttribute("aria-busy");
            actionButton.textContent = actionButtonLabel;
        }
        actionButton = null;
        actionInProgress = false;
        confirmButton.disabled = false;
        confirmButton.removeAttribute("aria-busy");
        cancelButton.disabled = false;
        await renderAdmin();
    });

    $("cancelDialogButton").addEventListener("click", function () {
        if (actionInProgress) {
            return;
        }
        pendingAction = null;
        actionButton = null;
        actionDialog.close();
    });

    actionDialog.addEventListener("cancel", function (event) {
        if (actionInProgress) {
            event.preventDefault();
            return;
        }
        pendingAction = null;
        actionButton = null;
    });

    $("adminLogOutButton").addEventListener("click", async function () {
        const button = $("adminLogOutButton");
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
            button.querySelector("span").textContent = "Log out";
            $("pairingMessage").textContent = "Could not sign out. Please try again.";
        }
    });

    window.setInterval(function () {
        renderAdmin().catch(function (error) {
            console.error("Could not refresh the admin dashboard.", error);
            $("pairingMessage").textContent =
                "Could not refresh the dashboard. Check your connection and try again.";
        });
    }, 5000);

    await renderAdmin();
}
}

startAdmin().catch(function (error) {
    console.error("Could not load the admin dashboard.", error);
    const message = document.getElementById("pairingMessage");
    if (message) {
        message.textContent =
            "Could not load the admin dashboard. Check your Firebase setup and connection.";
    }
});
