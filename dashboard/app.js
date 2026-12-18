const $ = (selector) => document.querySelector(selector);

async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

function showMessage(element, message, success = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("success-message", success);
}

if ($("#welcome-name")) {
  let currentUser = null;
  const message = $("#dashboard-message");

  function renderMyPreferences(preferences) {
    const list = $("#my-preferences-list");
    list.innerHTML = "";
    (preferences || []).forEach((preference) => {
      const li = document.createElement("li");
      const star = document.createElement("span");
      star.className = "star";
      star.textContent = "★";
      const text = document.createElement("span");
      text.textContent = preference;
      li.append(star, text);
      list.append(li);
    });
  }

  function renderRecipient(recipient) {
    $("#pair-placeholder").hidden = true;
    $("#pair-details").hidden = false;
    $("#pair-status").textContent = "Assigned";
    $("#pair-status").className = "pill pill-green";
    $("#recipient-name").textContent = recipient.name;
    $("#recipient-meta").textContent = `Matricule: ${recipient.matricule} · Gender: ${recipient.gender}`;
    $("#recipient-first-name").textContent = recipient.name;
    $("#recipient-preferences-title").textContent = `${recipient.name.split(" ")[0]}'s Gift Preferences`;

    const list = $("#recipient-preferences");
    list.innerHTML = "";
    (recipient.preferences || []).forEach((preference, index) => {
      const li = document.createElement("li");
      const number = document.createElement("span");
      number.className = "preference-number";
      number.textContent = index + 1;
      const text = document.createElement("span");
      text.textContent = preference;
      li.append(number, text);
      list.append(li);
    });

    const ready = Boolean(currentUser.giftReady);
    $("#gift-ready-label").textContent = ready ? "Gift Marked Ready" : "Mark Gift Ready";
    $("#gift-ready-button").classList.toggle("ready-button", ready);
  }

  function updateExchangeStatus(status) {
    $("#exchange-status").textContent = status;
    document.querySelectorAll(".step").forEach(step => step.classList.remove("active"));
    const active = status === "Completed" ? "#step-completed" :
      status === "In Process" ? "#step-in-process" : "#step-not-started";
    $(active).classList.add("active");
  }

  async function loadDashboard() {
    try {
      const data = await api("/api/me");
      currentUser = data.user;
      $("#welcome-name").textContent = `Welcome, ${currentUser.name}!`;
      $("#registration-status").textContent = data.registrationStatus;
      updateExchangeStatus(data.exchangeStatus);
      renderMyPreferences(currentUser.preferences || []);

      const form = $("#preferences-form");
      ["preference1", "preference2", "preference3"].forEach((name, index) => {
        form.elements[name].value = (currentUser.preferences || [])[index] || "";
      });

      if (data.hasPairing) {
        const result = await api("/api/reveal-pair", { method: "POST", body: "{}" });
        renderRecipient(result.recipient);
      }
    } catch (error) {
      showMessage(message, error.message);
      $("#welcome-name").textContent = "Welcome to Secret Santa!";
    }
  }

  $("#reveal-button").addEventListener("click", async () => {
    const button = $("#reveal-button");
    button.disabled = true;
    button.textContent = "Finding your match...";
    try {
      const result = await api("/api/reveal-pair", { method: "POST", body: "{}" });
      renderRecipient(result.recipient);
      updateExchangeStatus("In Process");
      showMessage(message, "Your Secret Santa recipient has been assigned!", true);
    } catch (error) {
      showMessage(message, error.message);
      button.disabled = false;
      button.textContent = "Reveal My Secret Santa";
    }
  });

  $("#edit-preferences-button").addEventListener("click", () => {
    const form = $("#preferences-form");
    const opening = form.hidden;
    form.hidden = !opening;
    $("#my-preferences-list").hidden = opening;
    $("#edit-preferences-button").textContent = opening ? "Cancel" : "Edit";
  });

  $("#preferences-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const preferences = ["preference1", "preference2", "preference3"]
      .map(name => form.elements[name].value);
    try {
      const result = await api("/api/preferences", {
        method: "PUT",
        body: JSON.stringify({ preferences })
      });
      currentUser.preferences = result.preferences;
      renderMyPreferences(result.preferences);
      form.hidden = true;
      $("#my-preferences-list").hidden = false;
      $("#edit-preferences-button").textContent = "Edit";
      showMessage(message, "Your gift preferences have been saved.", true);
    } catch (error) {
      showMessage(message, error.message);
    }
  });

  $("#gift-ready-button").addEventListener("click", async () => {
    try {
      const result = await api("/api/gift-ready", {
        method: "PUT",
        body: JSON.stringify({ ready: !currentUser.giftReady })
      });
      currentUser.giftReady = result.giftReady;
      $("#gift-ready-label").textContent = result.giftReady ? "Gift Marked Ready" : "Mark Gift Ready";
      $("#gift-ready-button").classList.toggle("ready-button", result.giftReady);
    } catch (error) {
      showMessage(message, error.message);
    }
  });

  $("#logout-button").addEventListener("click", async () => {
    try {
      await api("/api/logout", { method: "POST", body: "{}" });
      showMessage(message, "You have left this dashboard preview.", true);
      window.location.reload();
    } catch (error) {
      showMessage(message, error.message);
    }
  });

  loadDashboard();
}
