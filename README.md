# MSD Academy – Club Management Demo

A clickable **mock-up** of a youth cricket academy / club management app, built as plain HTML, CSS and JavaScript. There is no server, no real login and no real payments.

**Live demo:** https://lbeukes.github.io/msd-academy-demo/

## What's in the demo

- **Landing page** with a "Demo with sample data" notice, mock Sign in / Register forms, and one-tap demo buttons for **Admin**, **Coach**, **Player** and **Parent**.
- **Role switcher** ("View as") at the top of every page, so you can jump between the four dashboards.
- **Admin dashboard:** players, coaches, attendance % and fees collected vs outstanding (in rand), 1-on-1 income, recent announcements, and quick links to manage the club.
- **Coach dashboard:** upcoming sessions, attendance roll-call (Present / Late / Absent, then Save), squad lists, 1-on-1 bookings, and adding development reports.
- **Player dashboard:** upcoming training, season batting and bowling stats, attendance summary, development reports, and announcements.
- **Parent dashboard:** the child's schedule, stats, attendance, latest report, fee statements (Paid / Due) with a demo "Mark EFT / Pay demo" button, and announcements.
- **Players & coaches:** search and filter, add a new player or coach.
- **Schedule:** weekly view with previous / this / next week, add a training session, take or edit attendance.
- **Coaching calendar:** week and month views of training, matches and 1-on-1 bookings, filterable by coach and team.
- **Scorecards & stats:** upload a photo or PDF of a scorecard (kept in the browser) and enter batting / bowling figures for club, school or friendly games. Stats roll up per player.
- **1-on-1 booking:** players and parents see coach availability, book a private session, and complete a mock payment in rand. Nothing is charged.
- **Video analysis:** play sample or uploaded clips and read timestamped coach notes. Uploads stay in the browser.
- **Reports:** filter by player, add a report rating Fitness, Technique, Teamwork and Attitude with notes and a next goal.
- **Fees & announcements:** record mock payments (admin), see 1-on-1 income, and post announcements that show up on the other dashboards.
- **Player registration:** parents open `/register` without picking a role, complete a multi-step demo form, and the submission is stored on the server so it appears as a pending registration on the Admin dashboard on any device. Admin can approve or decline. The rest of the club demo stays sample data in the browser.

## Registration hosting

Shared registrations need the app server and its database. Run `npm install` and `npm start`, then open `http://127.0.0.1:8780/register`. The published registration link is `https://msd-academy.apps.grok.bot/register`. The form is labelled as a test registration: do not enter real children's medical details.

Listing, viewing and approving registrations require a signed-in Grok account on the admin allowlist (`msdcricket101@gmail.com`). Submitting the form does not.

## Sample data

All names, fees, attendance, scorecards, bookings, videos and reports are made up. Changes are saved only in your own browser (`localStorage`, plus IndexedDB for uploaded files). Use **Reset demo data** (avatar menu on mobile, sidebar on desktop) to restore the original sample data.

## Files

- `index.html` – page shell
- `styles.css` – mobile-first styling
- `app.js` – app logic and sample data
- `assets/` – sample scorecard images, posters and short demo videos

## Run locally

Open `index.html` in a browser, or serve the folder, e.g. `python3 -m http.server`.
