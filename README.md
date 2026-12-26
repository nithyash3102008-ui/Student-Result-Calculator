# Marksheet: Student Result Calculator

A responsive web application that calculates semester results from subject marks and keeps them in the browser.

**Live site:** https://nithyash3102008-ui.github.io/Student-Result-Calculator/

## Features
- Live result slip with total, percentage, grade and pass or fail status
- Add or remove subjects (up to 10)
- Input validation with clear messages
- Save, search and delete results, stored with LocalStorage
- Feedback form with saved entries
- Glassmorphism interface for mobile, tablet and desktop

## Built with
HTML5, CSS3 (Grid and Flexbox), Bootstrap 5.3, Tailwind CSS 3.4 and JavaScript.

## Getting started
```bash
git clone https://github.com/nithyash3102008-ui/Student-Result-Calculator.git
cd Student-Result-Calculator
```
Open `home.html` in a browser. To rebuild the Tailwind styles after editing them:
```bash
npm install
npm run build
```

## Project structure
```
home.html, about.html, contact.html   Pages
css/                                  Stylesheets
js/script.js                          Application logic
assets/                               Logo and Bootstrap files
tests/test_site.py                    Browser tests
documentation/                        Project report and screenshots
```

## Testing
```bash
pip install playwright
playwright install chromium
npm test
```

## Grading scale
| Grade | O | A+ | A | B+ | B | C | U |
|---|---|---|---|---|---|---|---|
| Minimum % | 91 | 81 | 71 | 61 | 56 | 50 | Fail |

A minimum of 50 is required in every subject to pass.
