# Marksheet: Student Result Calculator

Student name: ____________   Register number: ____________

## 1. Introduction, objectives and scope
A responsive three-page web app that calculates a semester result. Objectives: apply CSS Grid, Flexbox, Bootstrap, Tailwind, DOM manipulation, events, validation and LocalStorage. Scope: one user on one browser. There is no server, login or user roles, because the assignment does not ask for them.

## 2. Technologies and why
- HTML5: page structure.
- CSS3: theme variables, Grid, Flexbox, glassmorphism panels (backdrop-filter) and the stamp animation.
- Bootstrap 5.3: navbar, grid, cards, modal, carousel, alerts, tables.
- Tailwind CSS 3.4: spacing and small responsive layouts, with a tw- prefix.
- JavaScript (no framework): logic, events and DOM updates.
- LocalStorage: keeps data after the tab closes (SessionStorage would not).

## 3. Architecture and workflow
```
 Browser
 +----------------------------------------------------+
 | home.html       about.html       contact.html      |
 |   | style.css + bootstrap + tailwind.css           |
 |   v                                                |
 | script.js: events -> validate -> calculate -> DOM  |
 |                          |                         |
 |                    LocalStorage                    |
 +----------------------------------------------------+
        ^ static files served by GitHub Pages / Render
```
```
 Type marks -> slip previews -> Save -> valid? --no--> error alert
                                          |yes
                          store record -> success alert -> redraw table
```

## 4. Data structure
There is no database server. LocalStorage holds two independent JSON arrays (no relationships between them).
```
 results:  [ {name, reg (unique), total, percent, passed, grade} ]
 feedback: [ {name, email, text} ]
```
Saving a register number that already exists replaces the old record.

API endpoints: none. The site makes no network requests for data.

## 5. Modules and files
- home.html: calculator form, live result slip, saved results, search, delete-all modal.
- about.html: carousel of steps, grade table, card.
- contact.html: feedback form and saved list.
- index.html: forwards the site root to home.html.
- css/style.css: theme variables, .desk (Grid), .subject (Flexbox), .slip, .stamp, media queries.
- src/tailwind.css and tailwind.config.js: Tailwind input and settings; css/tailwind.css is the build output.
- assets/: logo and local Bootstrap files.

Functions in js/script.js:
- load, store: read and write JSON safely with try/catch.
- calculate, gradeFor: total, average, pass or fail, grade.
- validMark: rejects blank or out-of-range marks.
- showAlert, cell: show messages and add table cells as plain text.
- initCalculator (addSubject, preview, render, reset): the calculator page.
- initFeedback: the feedback page.

Rules (assumed, check your college's regulation): pass mark 50 per subject; O 91+, A+ 81+, A 71+, B+ 61+, B 56+, C 50+, otherwise U. All subjects carry equal weight (no credits).

## 6. Install and run
Open home.html in a browser. To change Tailwind classes, install Node.js, then:
```
npm install
npm run build
```
No environment variables are needed.

## 7. Testing
Automated in headless Chromium with Playwright (pip install playwright, playwright install chromium, then npm test). It covers validation, calculation, storage, search, delete, modal, carousel, navigation, mobile menu and layout at 375, 768 and 1366 px. Results are in documentation/test-results.txt.
Still to do by hand for the assignment: open Chrome DevTools (F12, then Ctrl+Shift+M), check mobile, tablet and desktop views, and repeat on the live URL.

## 8. CSS vs Tailwind CSS
Normal CSS and Tailwind solve the same problem from opposite directions. With normal CSS, I name a component, such as .slip, and write its rules in a separate stylesheet. With Tailwind, I compose small ready-made classes, such as tw-grid and tw-gap-3, directly in the HTML.

Performance: browsers apply both as ordinary CSS, so rendering speed is practically the same. The difference is file size. Tailwind scans the HTML and JavaScript and generates only the classes that are used, so its output stays small as a project grows. Hand-written CSS can collect unused rules over time unless someone removes them. In this project style.css is 4,257 bytes and the compiled tailwind.css is 513 bytes. These are not a like-for-like benchmark, because the two files style different things. Bootstrap, at 232,803 bytes, is by far the largest because the whole library is loaded.

Development time: Tailwind was quicker for spacing, gaps and breakpoints, because there is no need to invent class names or switch files. It does need installation, configuration and a build step, and a beginner must learn its class names first. Normal CSS starts instantly with no tools.

Flexibility: normal CSS can express anything directly, including the frosted-glass panels, the stamp keyframes and the sticky result slip. Tailwind can also do custom work using arbitrary values or configuration, but long expressions become harder to read than a few lines of CSS.

Ease of styling: Tailwind gives a consistent spacing scale and keeps responsive rules next to the element, for example sm:tw-grid-cols-2. The drawback is crowded HTML and repetition. Normal CSS keeps HTML clean and lets one rule change many elements, but naming and specificity need care.

Development experience: combining them worked well here. Bootstrap supplied interactive components, Tailwind handled small layout adjustments, and style.css gave the site its identity. Mixing frameworks can cause class conflicts (both define .collapse), so Tailwind uses a prefix and its base reset is turned off. For a very small site, normal CSS alone would be enough.

## 9. GitHub
Create an empty repository at github.com/new (name Assignment-2, no README). In the project folder:
```
git init
git add .
git commit -m "Add Marksheet web application"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/Assignment-2.git
git push -u origin main
```
If Git asks who you are: git config --global user.name "Your Name" and git config --global user.email "you@example.com". For later updates:
```
git add .
git commit -m "Describe the change"
git push
```

## 10. Deployment
GitHub Pages (named in the assignment): repository Settings, Pages, Deploy from a branch, main, / (root), Save. Site: https://YOUR-USERNAME.github.io/Assignment-2/

Render (static site; no backend or database to deploy):
1. Sign in at dashboard.render.com with GitHub.
2. New, Static Site, select the repository.
3. Build command: npm install && npm run build. Publish directory: . (a single dot). No environment variables.
4. Create the site and wait for the deploy to finish. Later pushes redeploy automatically.
render.yaml holds the same settings if you use New, Blueprint instead.

Verify: open the URL, visit all three pages, save a result, reload, send feedback, check on a phone.

Common errors:
- Page not found at the root: check Publish directory is . and index.html was pushed.
- tailwindcss not found: ensure package.json and package-lock.json were pushed.
- Missing styles: file names are case-sensitive; push the css and assets folders.
- Old version showing: hard refresh with Ctrl+F5.

Live URL: ____________   Repository URL: ____________

## 11. Learning outcomes
Building layouts with Grid and Flexbox, using two CSS frameworks together, handling events, validating input, updating the DOM safely and storing data on the client.

## 12. Future improvements
Credit-weighted GPA, edit a saved record, CSV export, and a backend with login so results are shared between devices.

## 13. Viva questions
- Grid or Flexbox? Grid lays out rows and columns together; Flexbox lays out along one direction.
- What is the DOM? The browser's object tree of the page, which JavaScript can change.
- LocalStorage vs SessionStorage? LocalStorage persists; SessionStorage ends with the tab.
- Why JSON.stringify? Storage holds only strings.
- What does preventDefault do? Stops the form from reloading the page.
- What is event delegation? One listener on the subject list handles all remove buttons, including new ones.
- Why textContent or append instead of innerHTML for user input? It prevents script injection (XSS).
- What is mobile-first? Base styles target small screens; breakpoints add to them.
- Why the tw- prefix? To avoid clashes with Bootstrap class names.
- Is client-side validation secure? No. A real server must validate again.
- What is glassmorphism? A translucent background, backdrop-filter blur and a thin light border, over a colourful backdrop.
