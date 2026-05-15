# FinTrack — Personal Finance Tracker

A clean, fully client-side personal finance tracker built with vanilla HTML, CSS, and JavaScript. No frameworks, no backend, no installation required.
## Live Demo  
[View Project](https://vansh-singh44.github.io/FinTrack/)

---

## 🚀 Getting Started

1. Download or clone the project folder
2. Open `index.html` in any modern browser
3. Start tracking your finances

> No server, no dependencies to install. Everything runs in the browser.

---

## ✨ Features

### 📊 Dashboard
- Net balance, total income, total expenses, and this month's savings at a glance
- Monthly income vs expenses bar chart (last 6 months)
- Spending by category doughnut chart

### 💳 Transactions
- Add transactions with description, amount, type, category, date, and an optional note
- Edit any previous transaction inline via a modal
- Delete transactions with a confirmation prompt
- Search by description or category
- Filter by month and by type (income / expense)

### 📈 Analytics
- Balance trend line chart (last 6 months)
- Income vs expense split doughnut chart
- Category breakdown table with percentage of total

### 🏦 Monthly Savings
- Bar chart showing savings per month (green = positive, red = negative)
- Table with income, expenses, savings amount, and savings rate per month

### Other
- 🗑️ Clear all data button in the sidebar (with confirmation)
- All data persisted in `localStorage` — survives page refreshes
- Fully responsive — works on mobile, tablet, and desktop

---

## 📁 Project Structure

```
finance_tracker/
├── index.html   # App structure and markup
├── style.css    # All styles and layout
├── app.js       # Logic, charts, localStorage
└── README.md    # This file
```

---

## 🗂️ Supported Categories

| Category      | Type            |
|---------------|-----------------|
| Salary        | Income          |
| Freelance     | Income          |
| Investment    | Income          |
| Food          | Expense         |
| Transport     | Expense         |
| Shopping      | Expense         |
| Health        | Expense         |
| Entertainment | Expense         |
| Bills         | Expense         |
| Other         | Income/Expense  |

---

## 🛠️ Built With

- HTML5 & CSS3
- Vanilla JavaScript (ES6+)
- [Chart.js](https://www.chartjs.org/) — for all charts
- `localStorage` — for data persistence

---

## 📌 Notes

- Data is stored locally in your browser. Clearing browser data will erase all transactions.
- To manually reset all data, click the **🗑️ Clear All Data** button in the sidebar.
- To reset via console: `localStorage.removeItem('fintrack_v2'); location.reload();`
