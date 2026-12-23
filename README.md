# Pennywise — Income & Expense Tracker

A responsive, browser-based personal finance tracker built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**. No framework or build tools required.

## Features

- Add income and expense transactions with description, amount, category and date.
- Live total income, total expenses and available balance.
- Delete transactions; summary recalculates immediately.
- Search by description/category and filter by income or expense.
- Form validation with clear field-level error messages.
- Saves transactions and theme preference in `localStorage`.
- Dark/light mode toggle.
- Export transaction history as CSV.
- Responsive layout for mobile, tablet and desktop.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Add a transaction. Your data is saved in that browser's local storage.

No `npm install` or server is needed.

## Project structure

```text
income-expense-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How it works

- `index.html` provides semantic page structure and labelled form controls.
- `style.css` defines the visual design, focus states, dark theme and responsive breakpoints.
- `script.js` validates form data, stores transactions, calculates totals and renders the list.
- `localStorage` keeps data after the browser is closed. Data is local to the current browser/device; it is not synced to an account or another device.

## Git and GitHub

Example commands:

```bash
git init
git add .
git commit -m "Build responsive income and expense tracker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/income-expense-tracker.git
git push -u origin main
```

For GitHub Pages: open the repository's **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save. GitHub will provide the live URL.

## Suggested commits

- `Create semantic tracker page structure`
- `Style responsive dashboard and transaction form`
- `Implement transaction CRUD and live summaries`
- `Add validation and local storage persistence`
- `Add search, filters, theme toggle and CSV export`
- `Write project documentation`

## AI assistance disclosure

AI assistance was used to help scaffold the initial HTML, CSS and JavaScript, suggest the layout and features, and draft this README. The project owner should review, test and understand the code before submission, and should be able to explain the validation, array methods, DOM updates and localStorage logic during a viva.

## Before submission

- [ ] Test adding both income and expense entries.
- [ ] Test empty fields, zero/negative amount and future dates.
- [ ] Refresh the browser and confirm data persists.
- [ ] Test delete, search, filter, CSV export and theme toggle.
- [ ] Check mobile, tablet and desktop layouts.
- [ ] Add your own screenshots to this README after running the app.
- [ ] Push the project to GitHub and add the deployed live link.
