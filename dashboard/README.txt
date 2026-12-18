SECRET SANTA — STUDENT DASHBOARD ONLY

This folder contains only the student dashboard work. There is NO login.html and NO public/backend subfolder.

FILES
- index.html: student dashboard page
- style.css: dashboard styling
- app.js: dashboard interactions
- server.js: small Express server and API
- database.json: sample/fake students and pairings
- package.json: Node.js dependencies

FOLDER ARRANGEMENT
Keep all these files together in the same folder. Do not move them into another folder.

HOW TO RUN THE DASHBOARD
1. Extract this ZIP file.
2. Open the extracted secret_santa_dashboard_only folder in VS Code.
3. Open Terminal > New Terminal.
4. Run: npm install
5. Run: npm start
6. Open this address in your browser: http://localhost:3000

IMPORTANT
- Do NOT use Live Server for this full project. Use the Node server command above.
- The dashboard opens at index.html directly. It does not redirect to login.html.
- A demo student named Ama N. is included so you can preview the dashboard immediately.
- Click "Reveal My Secret Santa" to test the anonymous assignment. The other sample students are in database.json.
- The other group member can later connect their login/registration page to the /api/register and /api/login endpoints. No login page is included in this ZIP.
- This is a learning/demo JSON database, not a production database.
