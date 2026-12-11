# Ninth Frame

A demo booking website for a fictional portrait photography studio. Plain HTML, CSS and JavaScript in one file, with no libraries. No booking is sent anywhere: bookings are saved only in your browser (`localStorage`) and can be cancelled from **My bookings**.

## What it does

- Hero drawn as a camera viewfinder. Picking a backdrop colour repaints the studio set.
- Three packages shown as a list of rows.
- A five-step booking flow: package, backdrops, date and time, your details, review.
  - Backdrops are limited by the package (1, 2 or 3).
  - The calendar covers the next 30 days. Sundays are closed, past slots are blocked, and some slots and days are shown as taken.
  - Contact details are checked inline (name, Pakistani mobile number, email).
  - A summary panel updates as you go.
- **My bookings** dialog with a two-step cancel (no browser pop-ups). A cancelled slot becomes free again.
- Frequently asked questions as native `<details>` elements.

## How to run it

Open `index.html` in a browser.

## How the code is organised

1. **Content**: `PK` (packages), `BD` (backdrops) and `SLOTS` (daily start times).
2. **The studio set**: `setSVG(colour, withViewfinder)` returns the illustration as an SVG string. The viewfinder grid, focus corners and camera readout are added only for the hero.
3. **Availability**: `slotState(date, time)` returns `open`, `taken`, `past` or `yours`. "Taken" comes from a hash of the date and time, so it is the same every time. `dayState(date)` returns `open`, `closed`, `full` or `out`.
4. **Booking state** `B` holds the step and every choice. `renderBook()` draws the current step. Each step is its own small function (`stepPkg`, `stepBd`, `stepDate`, `stepDetails`, `stepReview`).
5. **Validation** runs when you leave the details step. The first invalid field gets focus, and its message clears as you type.
6. **Saved bookings** are an array in `localStorage`. The calendar reads it, so your own bookings show as unavailable.

## Questions to be ready for

- *How would real availability work?* Replace `slotState` with a request to a backend that returns booked slots for a date, and send the booking to it when "Confirm booking" is pressed.
- *Why a stepper?* One decision per screen keeps the form short, and each step can show exactly why "Continue" is disabled.
- *What about accessibility?* Steps are a list with the current one marked, the calendar is a real table of buttons with full-date labels, errors are tied to fields with `aria-describedby`, and focus moves to the step heading when the step changes.
