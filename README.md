# Ninth Frame

A multi-page website for a portrait photography studio, built with plain HTML, CSS and JavaScript. There is no build step, no framework and no backend. Serve the folder with any static web server (for example `python3 -m http.server`) and open `index.html`.

The studio, its address, prices and bookings are made up. It is a portfolio project: nothing is sent anywhere and nothing is charged. Bookings and messages are saved only in your own browser (`localStorage`).

## Pages

| Page | What it does |
|---|---|
| `index.html` | Home: hero portrait, an interactive contact sheet of nine frames (pick a frame and keep it, the red outline follows), the three packages, how a session goes, recent work and the latest journal articles |
| `portfolio.html` | 25 photographs with category filters (kept in the URL, for example `?cat=studio`) and a full-screen viewer with arrow keys, swipe, wrap-around and focus return |
| `sessions.html` | The three packages side by side, a comparison table, the eight paper backdrops, how to prepare and a FAQ |
| `book.html` | A five-step booking flow: package, backdrops (limited by the package), date and time, details, review. `?pkg=port` starts at step 2 |
| `about.html` | The studio's story, how it works, gear and how to visit |
| `journal.html` | Six short articles with a category filter. `?post=<id>` shows one article with links to the next and previous |
| `contact.html` | Contact form with validation and a character counter, plus opening hours |

My bookings (in the header of every page) lists saved bookings and cancels them with a two-step confirmation. A cancelled slot becomes free again.

## How the booking flow works

- The calendar covers the next 30 days. Sundays are closed, past times are blocked, and some days and times show as taken. "Taken" comes from a hash of the date and time, so the same slots are taken on every visit.
- The package limits how many backdrops can be ticked, and **Continue** stays disabled with a visible reason until the step is complete.
- Details are validated when you leave the step (name, Pakistani mobile number, email). The first invalid field gets focus and its message clears as you type.
- Steps are an ordered list with the current one marked, and focus moves to the step heading when it changes.

## How it is organised

```
assets/css/site.css     design tokens, header, footer, buttons, forms, dialog, FAQ
assets/css/pages.css    styles that belong to one page
assets/js/data.js       packages, backdrops, time slots, portfolio list and journal articles
assets/js/photos.js     photographs (Pexels id and alt text for each)
assets/js/site.js       header, footer, availability, saved bookings and the My bookings dialog
assets/js/<page>.js     one script per page
assets/img/             photographs
tests/                  Playwright tests
tools/                  fetch_photos.py, make_credits.py
CREDITS.md
```

## Design notes

- Black, white and greys, with one red detail: the ninth frame. Red marks the kept frame on the contact sheet, the booking reference and the main call to action in the booking flow.
- Photographs are always shown in black and white (a CSS filter), so any photograph reads as part of one set. If a photograph is missing, a grey tone holds its place.
- A high-contrast serif (Bodoni Moda) for headings and a plain sans (Instrument Sans) for reading.

## Photographs

`tools/fetch_photos.py` downloads every photograph listed in `assets/js/photos.js` from Pexels into `assets/img/`. `tools/make_credits.py` rewrites `CREDITS.md`. All images are used under the Pexels licence.

## Tests

```
python3 -m http.server 8804
node tests/site.test.js
```

Set `PLAYWRIGHT_PATH`, `CHROME` or `BASE` if your setup differs.

## Things worth asking about in an interview

- Why the "taken" slots come from a hash, and what would replace it with a real backend (a request for the booked slots on a date, and a request to create the booking).
- Why booking is a stepper rather than one long form.
- How the photo viewer handles keyboard, touch and focus.
- Why every photograph gets the same black and white treatment in CSS instead of editing the files.
