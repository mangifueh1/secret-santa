const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, "database.json");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: "change-this-secret-santa-demo-key",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax" }
}));

// Serve the dashboard and its CSS/JS from this same folder.
app.use(express.static(__dirname));

function readDB() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
function safeUser(user) {
  if (!user) return null;
  const { passwordHash, ...visible } = user;
  return visible;
}
function getCurrentUser(req, db) {
  // A demo account lets the dashboard open even before the separate login page is connected.
  const id = req.session.userId || db.demoUserId;
  return db.users.find(user => user.id === id);
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/index.html", (req, res) => res.sendFile(path.join(__dirname, "index.html")));

// These endpoints allow the other team member's login/registration page to connect later.
app.post("/api/register", async (req, res) => {
  const { name, email, password, matricule, gender, preferences = [] } = req.body;
  if (!name || !email || !password || !matricule || !gender) {
    return res.status(400).json({ message: "Please complete all required fields." });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: "Password must contain at least 6 characters." });
  }

  const db = readDB();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanMatricule = String(matricule).trim().toUpperCase();
  if (db.users.some(user => user.email === cleanEmail)) {
    return res.status(409).json({ message: "This email is already registered." });
  }
  if (db.users.some(user => user.matricule === cleanMatricule)) {
    return res.status(409).json({ message: "This matricule is already registered." });
  }

  const user = {
    id: `student-${Date.now()}`,
    name: String(name).trim(),
    email: cleanEmail,
    passwordHash: await bcrypt.hash(String(password), 10),
    matricule: cleanMatricule,
    gender: String(gender),
    preferences: (Array.isArray(preferences) ? preferences : []).map(String).map(x => x.trim()).filter(Boolean).slice(0, 3),
    giftReady: false
  };
  while (user.preferences.length < 3) user.preferences.push("No preference added");
  db.users.push(user);
  writeDB(db);
  req.session.userId = user.id;
  res.status(201).json({ user: safeUser(user) });
});

app.post("/api/login", async (req, res) => {
  const db = readDB();
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = db.users.find(item => item.email === email);
  if (!user || !user.passwordHash || !(await bcrypt.compare(String(req.body.password || ""), user.passwordHash))) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }
  req.session.userId = user.id;
  res.json({ user: safeUser(user) });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ message: "Session ended." }));
});

app.get("/api/me", (req, res) => {
  const db = readDB();
  const user = getCurrentUser(req, db);
  if (!user) return res.status(404).json({ message: "Demo student was not found in database.json." });
  res.json({
    user: safeUser(user),
    registrationStatus: "Registered",
    exchangeStatus: db.exchangeStatus || "Not Started",
    hasPairing: Boolean(db.pairings[user.id])
  });
});

app.post("/api/reveal-pair", (req, res) => {
  const db = readDB();
  const user = getCurrentUser(req, db);
  if (!user) return res.status(404).json({ message: "Student account was not found." });

  if (!db.pairings[user.id]) {
    const participants = db.users.filter(item => item.id !== user.id);
    if (participants.length < 1) {
      return res.status(409).json({ message: "At least two students must be in the fake database before pairing." });
    }

    // Create one anonymous circular assignment for all students, avoiding self-pairing.
    const group = shuffle(db.users);
    const pairings = {};
    group.forEach((giver, index) => {
      pairings[giver.id] = group[(index + 1) % group.length].id;
    });
    db.pairings = { ...db.pairings, ...pairings };
    db.exchangeStatus = "In Process";
    writeDB(db);
  }

  const recipient = db.users.find(item => item.id === db.pairings[user.id]);
  if (!recipient) return res.status(500).json({ message: "The assigned student could not be found." });
  res.json({ recipient: safeUser(recipient), status: "Assigned" });
});

app.put("/api/preferences", (req, res) => {
  const db = readDB();
  const user = getCurrentUser(req, db);
  if (!user) return res.status(404).json({ message: "Student account was not found." });
  user.preferences = (Array.isArray(req.body.preferences) ? req.body.preferences : [])
    .map(String).map(value => value.trim()).filter(Boolean).slice(0, 3);
  while (user.preferences.length < 3) user.preferences.push("No preference added");
  writeDB(db);
  res.json({ preferences: user.preferences });
});

app.put("/api/gift-ready", (req, res) => {
  const db = readDB();
  const user = getCurrentUser(req, db);
  if (!user) return res.status(404).json({ message: "Student account was not found." });
  user.giftReady = Boolean(req.body.ready);
  writeDB(db);
  res.json({ giftReady: user.giftReady });
});

app.listen(PORT, () => {
  console.log(`Secret Santa student dashboard is running at http://localhost:${PORT}`);
});
