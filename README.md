# EdVyro Internship Board

A responsive internship board web application built as part of the EdVyro Full Stack Development Task 1. Users can browse, filter, and view detailed internship opportunities through an accessible, mobile-friendly interface.

## Features
- **Dynamic Filtering (`filter.js`):** Filter internships quickly based on user criteria.
- **Responsive Design (`styles.css`):** Mobile-first layout tested across 360px, 768px, and 1280px viewports.
- **Interactive UI (`app.js`, `index.html`):** Clean grid layout with interactive modal details.
- **Unit Testing (`filter.test.js`):** Verified filtering logic using Node's built-in test runner.
- **Accessibility & Documentation:** Includes `accessibility_notes.md`, `responsive_a11y_test_log.xlsx`, and `wireframes_360_768_1280.pdf`.

## Project Structure
- `index.html` — Main HTML page
- `styles.css` — Responsive styling
- `app.js` — UI interactions and modal handling
- `filter.js` — Core filtering logic
- `filter.test.js` — Unit tests for filtering
- `START-HERE.html` — Task instructions/overview
- `accessibility_notes.md` — Accessibility documentation
- `responsive_a11y_test_log.xlsx` — Responsive & accessibility test log
- `wireframes_360_768_1280.pdf` — Wireframes for mobile, tablet, and desktop

## How to Run Locally
1. Clone or download this repository.
2. Open `index.html` in any web browser (or use VS Code Live Server).

## Running Tests
Make sure Node.js is installed, then run:
```bash
node --test
