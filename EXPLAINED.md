# Secret Santa Website Explained

## 1. Overview

This fake Secret Santa website lets a class sign up, wait for admin approval, generate random gift pairs, and reveal one target after logging in.

- `index.html` redirects visitors to the login page.
- `shared/base.css` holds styles used on every page.
- `shared/fakedatabase.js` stores all fake users in browser localStorage.
- `login/index.html` contains the login page structure.
- `login/style.css` contains login-specific styles.
- `login/script.js` checks PINs and opens the correct dashboard.
- `signup/index.html` contains the signup form structure.
- `signup/style.css` contains signup-specific styles.
- `signup/script.js` validates signups and creates users.
- `dashboard/index.html` contains the student dashboard structure.
- `dashboard/style.css` contains student dashboard styles.
- `dashboard/script.js` protects the page and reveals targets.
- `admin/index.html` contains the admin dashboard structure.
- `admin/style.css` contains admin-specific styles.
- `admin/script.js` approves users and generates pairings.
- `EXPLAINED.md` explains and teaches the project.

## 2. How a website works

HTML is the structure, like walls and rooms in a house. CSS is the looks, like paint and furniture. JavaScript is the behavior, like switches and doors that do things.

- HTML creates the form, headings, and buttons.
- CSS changes sizes, colors, spacing, and layout.
- JavaScript reacts to clicks and updates information.

## 3. Folder structure

Every page has its own folder so teammates can edit separate HTML, CSS, and JavaScript files. The `shared` folder holds things used everywhere. A page reaches shared files with `../`, meaning "go up one folder." For example, `login/index.html` uses `../shared/base.css`.

## 4. How the pages connect

1. A student signs up with a name, matricule, and PIN.
2. The signup is saved with `approved: false`.
3. The admin logs in and approves the student.
4. The admin generates circular pairings.
5. The student logs in and presses the reveal button.
6. The app hides the button and keeps the target visible after refresh.

## 5. Every HTML page

### Root `index.html`

The root page uses only a heading and a fallback link. JavaScript changes `window.location.href` to send the visitor to `login/index.html`.

### Login page

The `<form>` holds the `<label>` text and `<input>` fields. The `<button>` submits the form.

```html
<form id="loginForm">
    <label for="loginMatricule">Matricule</label>
    <input id="loginMatricule" type="text">
</form>
```

The `<div>` and `<p>` tags hold messages and sections.

### Signup page

The signup form uses text and password inputs. `maxlength="4"` prevents a PIN longer than four characters.

```html
<input id="signupPin" type="password" maxlength="4">
```

### Student dashboard

The `<main>` tag is the main page content. `<section>` groups the "How it works" and target areas. JavaScript fills the target card.

### Admin dashboard

The admin page uses `<section>` for pending approvals, approved students, and pairings. JavaScript adds `<div>` rows and `<button>` approve controls.

## 6. CSS explained

A CSS selector tells the browser what to change. For example, `.login-card h1` selects h1 headings inside the login card.

```css
.login-card h1 {
    color: var(--christmas-red);
}
```

`padding` is the space inside a box. `margin` is the space outside a box.

`base.css` defines variables such as `--christmas-red`. It also makes cards, forms, and buttons look consistent.

Flexbox can place items in a row or column. The admin rows use `display: flex` and `justify-content: space-between`.

```css
.admin-card .pending-row {
    display: flex;
    justify-content: space-between;
}
```

The one base.css media query changes the layout on screens 600 pixels wide or less.

```css
@media (max-width: 600px) {
    body {
        align-items: flex-start;
    }
}
```

## 7. JavaScript explained

JavaScript uses variables such as `const loggedInMatricule` to hold values. A function is a named group of instructions.

### Variables

A `const` value is named and not reassigned. A `let` value can change.

```javascript
const enteredMatricule = loginMatricule.value.toUpperCase();
```

### Functions and loops

A normal function begins with `function`, followed by a name and `()`.

```javascript
function showPendingUsers() {
}
```

`for` repeats a block. The admin uses loops to search and draw users.

```javascript
for (let userIndex = 0; userIndex < allUsers.length; userIndex++) {
}
```

### The DOM and events

The DOM is the live page that JavaScript can change. `document.getElementById("loginForm")` finds an element with that ID. `addEventListener("click", function () {})` waits for a click.

### If statements

An if statement runs code only when a condition is true.

```javascript
if (foundUser === null) {
    loginMessage.textContent = "We could not find that account.";
}
```

### Page scripts

- `signup/script.js` reads fields, validates the PIN, checks duplicates, and calls `addUser`.
- `login/script.js` finds the matricule, checks the PIN and approval status, remembers the login, and redirects.
- `dashboard/script.js` checks login status, protects the student page, reveals a target, saves `hasRevealed`, and logs out.
- `admin/script.js` protects the admin page, lists pending users, approves them, shuffles approved students, creates circular targets, and logs out.

## 8. `fakedatabase.js`

`localStorage` is browser storage that remains after a refresh on the same browser. It stores text, so the code uses `JSON.stringify` to turn arrays into text and `JSON.parse` to turn text back into arrays.

This database is fake because it belongs to one browser and has no real server. Clearing browser data removes it. Later, the only fake database file will be replaced with Firebase, and the other files will barely change.

## 9. Teaching plan for Day 1

### Session 1: How a website works

What to explain: HTML, CSS, JavaScript, the house analogy, files, and folders.

What to show: `index.html`, `shared/base.css`, and one page script.

Hands-on exercises:
1. Change the text in the root page.
2. Find and change one CSS variable in `base.css`.

### Session 2: HTML and CSS using Login and Signup

What to explain: tags, forms, labels, inputs, buttons, selectors, colors, padding, margin, and Flexbox.

What to show: `login/index.html`, `signup/index.html`, and both page style sheets.

Hands-on exercises:
1. Change the login heading text.
2. Change the card padding or button color.

### Session 3: JavaScript using the Student dashboard

What to explain: variables, functions, the DOM, events, if statements, and loops.

What to show: `dashboard/script.js` and `shared/fakedatabase.js`.

Hands-on exercises:
1. Change the welcome message or festive text.
2. Change the waiting-for-pairings message.

## 10. Working together on GitHub

Suggested folder owners:

- Login folder: ________________
- Signup folder: ________________
- Student dashboard folder: ________________
- Admin dashboard folder: ________________
- Shared files: ________________

Only edit files inside your own folder. Only the team leader changes `shared/base.css`, `shared/fakedatabase.js`, and `EXPLAINED.md`.

Basic Git steps:

1. `git clone` copies the project.
2. `git switch -c branch-name` creates a working branch.
3. `git add .` stages your files.
4. `git commit -m "Describe your change"` saves a checkpoint.
5. `git push origin branch-name` uploads the branch.
6. Open a pull request to ask for the work to be reviewed.

## 11. Glossary

- **HTML**: The structure of a page.
- **CSS**: The looks of a page.
- **JavaScript**: The behavior of a page.
- **Tag**: A piece of HTML that marks a heading, form, or button.
- **Selector**: A CSS pattern that chooses elements.
- **Property**: A CSS setting such as color or padding.
- **Value**: The setting placed in a property.
- **Variable**: A named place where a value is stored.
- **Function**: A reusable group of instructions.
- **Loop**: Code that repeats instructions.
- **Array**: A numbered list of values or objects.
- **Object**: A named collection of fields.
- **DOM**: The live HTML structure shown in the browser.
- **Event**: Something such as a click or form submit.
- **Event listener**: Code that waits for an event.
- **If statement**: Code that runs only when a condition is true.
- **Form**: HTML for collecting input.
- **Input**: A field where a visitor enters text.
- **Button**: A control that performs an action.
- **Flexbox**: CSS layout for rows and columns.
- **Padding**: Space inside an element.
- **Margin**: Space outside an element.
- **Media query**: CSS rules for certain screen sizes.
- **localStorage**: Storage inside one browser.
- **JSON**: Text format for data objects and arrays.
- **Firebase**: A real hosted database and login service.
- **Matricule**: A student's identification number.
- **PIN**: A four-digit secret number.
- **Approved**: A student allowed to use the site.
- **Pairing**: One student giving a gift to another student.
- **Target**: The student who receives a gift.

## 12. Questions to ask the team

1. What does HTML add to a page?
2. What does CSS change?
3. What does JavaScript do?
4. Why does every page have a folder?
5. What is the purpose of `shared/base.css`?
6. What does `getAllUsers()` return?
7. Why does the signup user have `approved: false`?
8. What does `document.getElementById` find?
9. Why does the reveal button disappear?
10. Why will localStorage be replaced by Firebase later?

## 13. What changes on Day 2

Firebase will replace `shared/fakedatabase.js` and, behind it, provide real shared storage for every browser. Most HTML and CSS will stay the same. Student and admin JavaScript should remain similar because they continue calling functions such as `getAllUsers`, `findUserByMatricule`, and `saveAllUsers`.

Signup will turn the matricule into a hidden fake email and the PIN into a password with a fixed prefix behind the scenes. This will allow Firebase Authentication to use the same simple form while keeping the existing website behavior.
