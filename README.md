# Royal Crown Hotel Website

Royal Crown Hotel is a multi-page hotel website built with HTML, CSS, JavaScript, and a small Node.js server. It includes:

- a booking form that saves to SQLite
- a contact form that saves to SQLite
- an admin page to view saved data
- a hotel chatbot tuned for this website

This README is meant for someone opening the project for the first time.

## Features

- Static hotel website pages
- Booking submission with database storage
- Contact form submission with database storage
- Admin dashboard for viewing saved bookings and contact messages
- Local SQLite database
- Chatbot widget and helpdesk page

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js 24+
- built-in `node:sqlite`

## Project Structure

```text
hotel-website/
├── admin.html
├── amenities.html
├── booking.html
├── chatbot.css
├── chatbot.js
├── contact.html
├── gallery.html
├── helpdesk.html
├── index.html
├── main.js
├── package.json
├── rooms.html
├── server.js
├── styles.css
├── README.md
├── docs/
│   ├── CHATBOT-SETUP.md
│   └── DATABASE-SETUP.md
└── data/
```

## Requirements

You need:

1. Node.js `24` or newer
2. npm
3. A web browser

Check your version:

```bash
node -v
npm -v
```

## Quick Start

Open a terminal in the project folder and run:

```bash
npm start
```

Then open:

```text
http://127.0.0.1:3000
```

Useful pages:

- Home: `http://127.0.0.1:3000/`
- Booking: `http://127.0.0.1:3000/booking.html`
- Contact: `http://127.0.0.1:3000/contact.html`
- Helpdesk: `http://127.0.0.1:3000/helpdesk.html`
- Admin: `http://127.0.0.1:3000/admin`

## What Works

### Booking flow

- homepage quick booking redirects to the main booking page
- booking form validates on the frontend
- booking data is sent to `/api/bookings`
- booking is saved into SQLite
- confirmation modal is shown after save

### Contact flow

- contact form validates on the frontend
- contact data is sent to `/api/contact-messages`
- message is saved into SQLite
- success state is shown after save

### Admin view

- `/admin` and `/admin.html` both work
- saved bookings are listed
- saved contact messages are listed
- data is read live from the SQLite database

### Chatbot

- floating chatbot widget appears on site pages
- helpdesk page is available
- FAQ matching is enabled
- message formatting is improved for multi-paragraph replies
- optimized for hotel/booking/contact questions on this website

## Database

### Default database location

By default, the SQLite database file is created in:

```text
C:\Users\YOUR_USERNAME\AppData\Local\Temp\royal-crown-hotel.sqlite
```

This is intentional because OneDrive-backed folders can cause SQLite disk I/O problems.

### Custom database location

PowerShell:

```powershell
$env:HOTEL_DB_PATH="C:\hotel-data\royal-crown-hotel.sqlite"
npm start
```

Command Prompt:

```cmd
set HOTEL_DB_PATH=C:\hotel-data\royal-crown-hotel.sqlite
npm start
```

### How to view saved data

Option 1:

- open `http://127.0.0.1:3000/admin`

Option 2:

- open the SQLite file in a tool like DB Browser for SQLite

## API Endpoints

- `GET /api/health`
- `POST /api/bookings`
- `POST /api/contact-messages`
- `GET /api/admin/bookings`
- `GET /api/admin/contact-messages`

Health check:

```text
http://127.0.0.1:3000/api/health
```

Expected response:

```json
{"ok":true}
```

## Important Files

- [server.js](server.js): local server, API routes, SQLite logic
- [main.js](main.js): frontend interactions, booking form, contact form
- [chatbot.js](chatbot.js): chatbot behavior and FAQ logic
- [chatbot.css](chatbot.css): chatbot styling
- [booking.html](booking.html): booking page
- [contact.html](contact.html): contact page
- [admin.html](admin.html): admin dashboard
- [styles.css](styles.css): shared site styling

## Additional Documentation

- [Database setup](docs/DATABASE-SETUP.md)
- [Chatbot setup](docs/CHATBOT-SETUP.md)

## Troubleshooting

### `node is not recognized`

Install Node.js 24+ and restart the terminal.

### `Royal Crown Hotel requires Node.js 24 or newer`

Upgrade Node.js, then run `npm start` again.

### Port `3000` is already in use

PowerShell:

```powershell
$env:PORT=3001
npm start
```

Then open:

```text
http://127.0.0.1:3001
```

### `disk I/O error`

This usually means SQLite is trying to write in a restricted or cloud-synced location.

Use the default temp-folder DB path or set `HOTEL_DB_PATH` to a normal local folder.

### The page opens but form data is not saved

Make sure you are using:

```text
http://127.0.0.1:3000
```

Do not open the HTML files directly by double-clicking them.

### `/admin` shows old behavior

Restart the server so the latest routes load:

```bash
npm start
```

### The chatbot gives the wrong response

Refresh the browser after restarting the server so the latest `chatbot.js` and `chatbot.css` are loaded.

## Codebase Cleanup Notes

Recent cleanup in this repo includes:

- added admin dashboard and read-only admin API routes
- removed duplicate booking submit logic
- improved booking validation feedback
- organized setup docs into `docs/`
- updated chatbot matching and message formatting
- added `/admin` route support

## Create a New Git Repository

If you want to push this project to a brand new GitHub repository, use these steps.

### 1. Initialize git if needed

```bash
git init
```

### 2. Check files

```bash
git status
```

### 3. Add everything

```bash
git add .
```

### 4. Create the first commit

```bash
git commit -m "Initial hotel website app with booking, contact, admin, and chatbot"
```

### 5. Create a new empty repo on GitHub

Create a repository in GitHub with no README, no license, and no `.gitignore`.

### 6. Connect your local repo to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

### 7. Push

```bash
git branch -M main
git push -u origin main
```

## Before You Push

Recommended quick checks:

1. Run `npm start`
2. Open `/booking.html` and submit a booking
3. Open `/contact.html` and submit a message
4. Open `/admin` and verify both records appear
5. Open the chatbot and test a few common questions

## Notes

- `.sqlite` files are ignored by git
- the local test SQLite files currently in the folder should not be pushed
- for production, add authentication before exposing the admin page publicly
