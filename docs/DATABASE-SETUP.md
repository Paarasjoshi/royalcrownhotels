# Database Integration

This project now includes a small Node server and SQLite database.

## Run the project

```bash
npm start
```

Open:

```text
http://127.0.0.1:3000
```

## What is stored

- `POST /api/bookings` saves booking form submissions
- `POST /api/contact-messages` saves contact form submissions
- `GET /api/health` returns a simple API health check

## Database file

By default, the SQLite database is created here:

```text
C:\Users\91962\AppData\Local\Temp\royal-crown-hotel.sqlite
```

You can override that location with the `HOTEL_DB_PATH` environment variable before starting the server.
