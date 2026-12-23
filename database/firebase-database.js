import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    createUserWithEmailAndPassword,
    deleteUser,
    getAuth,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    onSnapshot,
    setDoc,
    updateDoc,
    writeBatch
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBZsy-QgIicgfgTpyMLC6p0YJY-_WIMJJI",
    authDomain: "secret-santa-ed0c2.firebaseapp.com",
    projectId: "secret-santa-ed0c2",
    storageBucket: "secret-santa-ed0c2.firebasestorage.app",
    messagingSenderId: "969398101185",
    appId: "1:969398101185:web:3753db65320add74782040"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const studentsCollection = collection(db, "students");
const adminMatricule = "ADMIN_ACCOUNT";
const adminEmail = "admin_account@secret-santa-ed0c2.firebaseapp.com";
const adminDocumentId = adminMatricule.toLowerCase();
const passwordSuffix = "-santa";

export function normalizeMatricule(matricule) {
    return String(matricule || "").trim().toUpperCase().replace(/\s/g, "");
}

function documentIdFor(matricule) {
    return normalizeMatricule(matricule).toLowerCase();
}

function emailFor(matricule) {
    const normalized = normalizeMatricule(matricule);
    if (normalized === adminMatricule) {
        return adminEmail;
    }
    return `${normalized.toLowerCase()}@secret-santa-ed0c2.firebaseapp.com`;
}

function passwordFor(pin) {
    return `${pin}${passwordSuffix}`;
}

function userFromSnapshot(snapshot) {
    if (!snapshot.exists()) {
        return null;
    }
    const data = snapshot.data();
    return {
        ...data,
        matricule: normalizeMatricule(data.matricule || snapshot.id),
        target: normalizeMatricule(data.target || "")
    };
}

function isAdminAccount(user) {
    return Boolean(user && user.email &&
        user.email.toLowerCase() === adminEmail);
}

async function ensureAdminProfile(user) {
    const adminRef = doc(db, "students", adminDocumentId);
    const snapshot = await getDoc(adminRef);
    if (!snapshot.exists()) {
        await setDoc(adminRef, {
            uid: user.uid,
            name: "Administrator",
            matricule: adminDocumentId,
            gender: "",
            preferences: [],
            approved: true,
            isAdmin: true,
            target: "",
            hasRevealed: false
        });
    } else if (snapshot.data().uid !== user.uid || !snapshot.data().isAdmin) {
        throw new Error("The administrator profile does not match the signed-in account.");
    }
    return userFromSnapshot(await getDoc(adminRef));
}

export async function getLoggedInUser() {
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) {
        return null;
    }
    if (isAdminAccount(user)) {
        return ensureAdminProfile(user);
    }
    const snapshot = await getDoc(doc(db, "students", documentIdFor(user.email.split("@")[0])));
    const profile = userFromSnapshot(snapshot);
    return profile && profile.uid === user.uid ? profile : null;
}

export function getLoggedInMatricule() {
    const user = auth.currentUser;
    return user && user.email ? normalizeMatricule(user.email.split("@")[0]) : null;
}

export async function isRegistrationOpen() {
    const snapshot = await getDoc(doc(db, "settings", "app"));
    return !snapshot.exists() || snapshot.data().registrationOpen !== false;
}

export async function registerStudent(details) {
    if (!details ||
        typeof details.name !== "string" ||
        typeof details.matricule !== "string" ||
        typeof details.gender !== "string" ||
        typeof details.pin !== "string") {
        return { success: false, reason: "invalid-details" };
    }

    const name = details.name.trim();
    const matricule = normalizeMatricule(details.matricule);
    const pin = details.pin;
    const gender = details.gender;
    const preferences = details.preferences;

    if (!name || !matricule || !/^\d{4}$/.test(pin) ||
        matricule === adminMatricule) {
        return { success: false, reason: "invalid-details" };
    }
    if (gender !== "Male" && gender !== "Female") {
        return { success: false, reason: "invalid-gender" };
    }
    if (!Array.isArray(preferences) || preferences.length !== 3 ||
        preferences.some(function (preference) {
            return typeof preference !== "string" || !preference.trim();
        })) {
        return { success: false, reason: "invalid-preferences" };
    }
    if (!(await isRegistrationOpen())) {
        return { success: false, reason: "registration-closed" };
    }

    const studentRef = doc(db, "students", documentIdFor(matricule));
    let credential;
    try {
        credential = await createUserWithEmailAndPassword(auth, emailFor(matricule), passwordFor(pin));
    } catch (error) {
        if (error.code === "auth/email-already-in-use") {
            return { success: false, reason: "duplicate-matricule" };
        }
        throw error;
    }

    try {
        await setDoc(studentRef, {
            uid: credential.user.uid,
            name: name,
            matricule: documentIdFor(matricule),
            gender: gender,
            preferences: preferences.map(function (preference) { return preference.trim(); }),
            approved: false,
            isAdmin: false,
            target: "",
            hasRevealed: false
        });
    } catch (error) {
        try {
            await deleteUser(credential.user);
        } catch (cleanupError) {
            await signOut(auth);
            throw new Error(
                "The student profile could not be saved, and the new sign-in account could not be removed. Contact the admin before trying again.",
                { cause: cleanupError }
            );
        }
        throw error;
    }

    await signOut(auth);
    return { success: true };
}

export async function authenticateUser(matricule, pin) {
    const normalized = normalizeMatricule(matricule);
    if (!normalized || !/^\d{4}$/.test(pin || "")) {
        return { success: false, reason: "invalid-credentials" };
    }

    let credential;
    try {
        credential = await signInWithEmailAndPassword(auth, emailFor(normalized), passwordFor(pin));
    } catch (error) {
        if (error.code === "auth/invalid-credential" ||
            error.code === "auth/user-not-found" ||
            error.code === "auth/wrong-password" ||
            error.code === "auth/invalid-email") {
            return { success: false, reason: "invalid-credentials" };
        }
        throw error;
    }

    let profile;
    if (isAdminAccount(credential.user)) {
        profile = await ensureAdminProfile(credential.user);
    } else {
        const snapshot = await getDoc(doc(db, "students", documentIdFor(normalized)));
        profile = userFromSnapshot(snapshot);
        if (!profile || profile.uid !== credential.user.uid) {
            await signOut(auth);
            return { success: false, reason: "account-not-found" };
        }
    }

    if (!profile.isAdmin && !profile.approved) {
        return { success: false, reason: "pending-approval", user: profile };
    }
    return { success: true, user: profile };
}

export async function logOut() {
    await signOut(auth);
}

export async function findUserByMatricule(matricule) {
    const normalized = normalizeMatricule(matricule);
    if (!normalized) {
        return null;
    }
    const snapshot = await getDoc(doc(db, "students", documentIdFor(normalized)));
    return userFromSnapshot(snapshot);
}

export async function getAllUsers() {
    const snapshot = await getDocs(studentsCollection);
    return snapshot.docs.map(userFromSnapshot);
}

export async function setRegistrationOpen(isOpen) {
    const currentUser = await getLoggedInUser();
    if (!currentUser || !currentUser.isAdmin) {
        return { success: false, reason: "admin-required" };
    }
    if (typeof isOpen !== "boolean") {
        return { success: false, reason: "invalid-status" };
    }
    await setDoc(doc(db, "settings", "app"), { registrationOpen: isOpen }, { merge: true });
    return { success: true };
}

export async function approveUser(matricule) {
    const currentUser = await getLoggedInUser();
    if (!currentUser || !currentUser.isAdmin) {
        return false;
    }

    const studentRef = doc(db, "students", documentIdFor(matricule));
    const snapshot = await getDoc(studentRef);
    if (!snapshot.exists() || snapshot.data().isAdmin || snapshot.data().approved) {
        return false;
    }
    await updateDoc(studentRef, { approved: true });
    return true;
}

function hasValidPairing(student, students) {
    if (!student.target || student.target === student.matricule) {
        return false;
    }
    const recipient = students.find(function (candidate) {
        return candidate.matricule === student.target;
    });
    return Boolean(recipient && recipient.target === student.matricule);
}

export async function getPairingStatus() {
    const students = (await getAllUsers()).filter(function (user) {
        return user.approved && !user.isAdmin;
    });
    const pairedStudentCount = students.filter(function (student) {
        return hasValidPairing(student, students);
    }).length;
    const unpairedStudentCount = students.length - pairedStudentCount;

    return {
        approvedStudentCount: students.length,
        pairedStudentCount: pairedStudentCount,
        unpairedStudentCount: unpairedStudentCount,
        generated: students.length >= 2 && unpairedStudentCount === 0
    };
}

export async function generatePairings() {
    const currentUser = await getLoggedInUser();
    if (!currentUser || !currentUser.isAdmin) {
        return { success: false, reason: "admin-required" };
    }
    if (await isRegistrationOpen()) {
        return { success: false, reason: "registration-open" };
    }

    const users = await getAllUsers();
    const students = users.filter(function (user) {
        return user.approved && !user.isAdmin;
    });
    const unpairedStudents = students.filter(function (student) {
        return !hasValidPairing(student, students);
    });
    if (unpairedStudents.length < 2) {
        return { success: false, reason: "too-few-students" };
    }
    if (unpairedStudents.length % 2 !== 0) {
        return { success: false, reason: "odd-student-count" };
    }
    if (unpairedStudents.length > 500) {
        return { success: false, reason: "too-many-students" };
    }

    for (let index = unpairedStudents.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        const temporary = unpairedStudents[index];
        unpairedStudents[index] = unpairedStudents[randomIndex];
        unpairedStudents[randomIndex] = temporary;
    }

    const batch = writeBatch(db);
    for (let index = 0; index < unpairedStudents.length; index += 2) {
        const firstStudent = unpairedStudents[index];
        const secondStudent = unpairedStudents[index + 1];
        batch.update(doc(db, "students", documentIdFor(firstStudent.matricule)), {
            target: documentIdFor(secondStudent.matricule),
            hasRevealed: false
        });
        batch.update(doc(db, "students", documentIdFor(secondStudent.matricule)), {
            target: documentIdFor(firstStudent.matricule),
            hasRevealed: false
        });
    }
    await batch.commit();
    return { success: true };
}

export async function revealAssignedStudent(matricule) {
    const currentUser = await getLoggedInUser();
    if (!currentUser || currentUser.isAdmin ||
        normalizeMatricule(matricule) !== currentUser.matricule ||
        !currentUser.target) {
        return { success: false, reason: "student-not-assigned" };
    }

    const studentRef = doc(db, "students", documentIdFor(currentUser.matricule));
    await updateDoc(studentRef, { hasRevealed: true });
    const recipient = await findUserByMatricule(currentUser.target);
    if (!recipient) {
        return { success: false, reason: "recipient-not-found" };
    }
    return { success: true, recipient: recipient };
}

export function watchAllUsers(onChange, onError) {
    return onSnapshot(studentsCollection, function (snapshot) {
        onChange(snapshot.docs.map(userFromSnapshot));
    }, onError);
}

export function watchStudent(matricule, onChange, onError) {
    return onSnapshot(doc(db, "students", documentIdFor(matricule)), function (snapshot) {
        onChange(userFromSnapshot(snapshot));
    }, onError);
}

export function watchAppSettings(onChange, onError) {
    return onSnapshot(doc(db, "settings", "app"), function (snapshot) {
        onChange(!snapshot.exists() || snapshot.data().registrationOpen !== false);
    }, onError);
}
