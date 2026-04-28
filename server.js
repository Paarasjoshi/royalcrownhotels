const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const [majorVersion] = process.versions.node.split('.').map(Number);
if (Number.isNaN(majorVersion) || majorVersion < 24) {
    console.error('Royal Crown Hotel requires Node.js 24 or newer because it uses the built-in node:sqlite module.');
    console.error('Install a newer Node.js release, then run "npm start" again.');
    process.exit(1);
}

let DatabaseSync;
try {
    ({ DatabaseSync } = require('node:sqlite'));
} catch (error) {
    console.error('Unable to load node:sqlite. Make sure you are running Node.js 24 or newer.');
    console.error(error.message);
    process.exit(1);
}

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DB_PATH = process.env.HOTEL_DB_PATH || path.join(os.tmpdir(), 'royal-crown-hotel.sqlite');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference TEXT NOT NULL UNIQUE,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        checkin TEXT NOT NULL,
        checkout TEXT NOT NULL,
        room_code TEXT NOT NULL,
        room_name TEXT NOT NULL,
        adults INTEGER NOT NULL,
        children INTEGER NOT NULL DEFAULT 0,
        special_requests TEXT,
        extras_json TEXT NOT NULL DEFAULT '[]',
        room_total INTEGER NOT NULL,
        extras_total INTEGER NOT NULL,
        service_fee INTEGER NOT NULL,
        tax INTEGER NOT NULL,
        total INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        consent INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`);

const insertBooking = db.prepare(`
    INSERT INTO bookings (
        reference,
        first_name,
        last_name,
        email,
        phone,
        checkin,
        checkout,
        room_code,
        room_name,
        adults,
        children,
        special_requests,
        extras_json,
        room_total,
        extras_total,
        service_fee,
        tax,
        total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertContactMessage = db.prepare(`
    INSERT INTO contact_messages (
        name,
        email,
        phone,
        subject,
        message,
        consent
    ) VALUES (?, ?, ?, ?, ?, ?)
`);

const selectBookingByReference = db.prepare(`
    SELECT
        reference,
        first_name,
        last_name,
        email,
        phone,
        checkin,
        checkout,
        room_code,
        room_name,
        adults,
        children,
        special_requests,
        extras_json,
        room_total,
        extras_total,
        service_fee,
        tax,
        total,
        created_at
    FROM bookings
    WHERE reference = ?
`);

const selectRecentBookings = db.prepare(`
    SELECT
        id,
        reference,
        first_name,
        last_name,
        email,
        phone,
        checkin,
        checkout,
        room_name,
        adults,
        children,
        extras_json,
        total,
        created_at
    FROM bookings
    ORDER BY id DESC
`);

const selectRecentContactMessages = db.prepare(`
    SELECT
        id,
        name,
        email,
        phone,
        subject,
        message,
        created_at
    FROM contact_messages
    ORDER BY id DESC
`);

const MIME_TYPES = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8'
    });
    res.end(JSON.stringify(payload));
}

function generateBookingReference() {
    return `RC${Date.now().toString().slice(-8)}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
    return /^[\d\s\-+()]+$/.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

function parseJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';

        req.on('data', (chunk) => {
            body += chunk;

            if (body.length > 1_000_000) {
                reject(new Error('Request body too large.'));
                req.destroy();
            }
        });

        req.on('end', () => {
            if (!body) {
                resolve({});
                return;
            }

            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error('Invalid JSON payload.'));
            }
        });

        req.on('error', reject);
    });
}

function validateBooking(payload) {
    const errors = [];

    if (!payload.firstName?.trim()) errors.push('First name is required.');
    if (!payload.lastName?.trim()) errors.push('Last name is required.');
    if (!payload.email?.trim() || !isValidEmail(payload.email)) errors.push('A valid email is required.');
    if (!payload.phone?.trim() || !isValidPhone(payload.phone)) errors.push('A valid phone number is required.');
    if (!payload.checkin) errors.push('Check-in date is required.');
    if (!payload.checkout) errors.push('Check-out date is required.');
    if (payload.checkin && payload.checkout && new Date(payload.checkin) >= new Date(payload.checkout)) {
        errors.push('Check-out must be after check-in.');
    }
    if (!payload.roomCode?.trim()) errors.push('Room selection is required.');
    if (!payload.roomName?.trim()) errors.push('Room name is required.');
    if (!Number.isInteger(payload.adults) || payload.adults < 1) errors.push('At least one adult is required.');
    if (!Number.isInteger(payload.children) || payload.children < 0) errors.push('Children count is invalid.');

    const amountFields = ['roomTotal', 'extrasTotal', 'serviceFee', 'tax', 'total'];
    amountFields.forEach((field) => {
        if (!Number.isInteger(payload[field]) || payload[field] < 0) {
            errors.push(`${field} is invalid.`);
        }
    });

    if (!Array.isArray(payload.extras)) {
        errors.push('Extras must be an array.');
    }

    return errors;
}

function validateContactMessage(payload) {
    const errors = [];

    if (!payload.name?.trim()) errors.push('Name is required.');
    if (!payload.email?.trim() || !isValidEmail(payload.email)) errors.push('A valid email is required.');
    if (payload.phone?.trim() && !isValidPhone(payload.phone)) errors.push('Phone number is invalid.');
    if (!payload.subject?.trim()) errors.push('Subject is required.');
    if (!payload.message?.trim() || payload.message.trim().length < 10) errors.push('Message must be at least 10 characters.');
    if (payload.consent !== true) errors.push('Consent is required.');

    return errors;
}

async function handleApi(req, res) {
    if (req.method === 'GET' && req.url === '/api/health') {
        sendJson(res, 200, { ok: true });
        return true;
    }

    if (req.method === 'GET' && req.url === '/api/admin/bookings') {
        const bookings = selectRecentBookings.all().map((booking) => ({
            ...booking,
            extras: JSON.parse(booking.extras_json || '[]')
        }));
        sendJson(res, 200, { bookings });
        return true;
    }

    if (req.method === 'GET' && req.url === '/api/admin/contact-messages') {
        const messages = selectRecentContactMessages.all();
        sendJson(res, 200, { messages });
        return true;
    }

    if (req.method === 'POST' && req.url === '/api/bookings') {
        try {
            const payload = await parseJsonBody(req);
            payload.adults = Number(payload.adults);
            payload.children = Number(payload.children);
            payload.roomTotal = Number(payload.roomTotal);
            payload.extrasTotal = Number(payload.extrasTotal);
            payload.serviceFee = Number(payload.serviceFee);
            payload.tax = Number(payload.tax);
            payload.total = Number(payload.total);

            const errors = validateBooking(payload);
            if (errors.length > 0) {
                sendJson(res, 400, { error: errors[0], errors });
                return true;
            }

            const reference = generateBookingReference();
            insertBooking.run(
                reference,
                payload.firstName.trim(),
                payload.lastName.trim(),
                payload.email.trim(),
                payload.phone.trim(),
                payload.checkin,
                payload.checkout,
                payload.roomCode.trim(),
                payload.roomName.trim(),
                payload.adults,
                payload.children,
                payload.specialRequests?.trim() || '',
                JSON.stringify(payload.extras),
                payload.roomTotal,
                payload.extrasTotal,
                payload.serviceFee,
                payload.tax,
                payload.total
            );

            const savedBooking = selectBookingByReference.get(reference);
            if (!savedBooking) {
                throw new Error('Booking could not be verified after save.');
            }

            sendJson(res, 201, {
                success: true,
                reference: savedBooking.reference,
                createdAt: savedBooking.created_at
            });
            return true;
        } catch (error) {
            sendJson(res, 500, { error: error.message || 'Unable to save booking.' });
            return true;
        }
    }

    if (req.method === 'POST' && req.url === '/api/contact-messages') {
        try {
            const payload = await parseJsonBody(req);
            const errors = validateContactMessage(payload);
            if (errors.length > 0) {
                sendJson(res, 400, { error: errors[0], errors });
                return true;
            }

            insertContactMessage.run(
                payload.name.trim(),
                payload.email.trim(),
                payload.phone?.trim() || '',
                payload.subject.trim(),
                payload.message.trim(),
                1
            );

            sendJson(res, 201, { success: true });
            return true;
        } catch (error) {
            sendJson(res, 500, { error: error.message || 'Unable to save message.' });
            return true;
        }
    }

    return false;
}

async function serveStaticFile(req, res) {
    const requestUrl = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
    let relativePath = requestUrl.pathname;

    if (relativePath === '/') {
        relativePath = '/index.html';
    } else if (relativePath === '/admin' || relativePath === '/admin/') {
        relativePath = '/admin.html';
    }

    const decodedPath = decodeURIComponent(relativePath);
    const normalizedPath = path.normalize(decodedPath).replace(/^(\.\.[/\\])+/, '');
    const safePath = normalizedPath.replace(/^[/\\]+/, '');
    const filePath = path.join(ROOT_DIR, safePath);

    if (!filePath.startsWith(ROOT_DIR)) {
        sendJson(res, 403, { error: 'Forbidden.' });
        return;
    }

    try {
        const stats = await fsp.stat(filePath);
        if (!stats.isFile()) {
            sendJson(res, 404, { error: 'Not found.' });
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
            'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
        });
        fs.createReadStream(filePath).pipe(res);
    } catch {
        sendJson(res, 404, { error: 'Not found.' });
    }
}

const server = http.createServer(async (req, res) => {
    try {
        const handled = await handleApi(req, res);
        if (!handled) {
            await serveStaticFile(req, res);
        }
    } catch (error) {
        sendJson(res, 500, { error: error.message || 'Internal server error.' });
    }
});

server.listen(PORT, HOST, () => {
    console.log(`Royal Crown Hotel server running at http://${HOST}:${PORT}`);
    console.log(`SQLite database file: ${DB_PATH}`);
});
