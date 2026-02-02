/**
 * Forex Bootcamp Backend
 * - POST /api/register: multipart form (name, email, cell, reference, pop file) → append to Excel, save POP
 * - GET /api/check-member?email= → { allowed, liveZoomLink, lessonsLink } if registered
 * - Excel: bootcamp.xlsx in project root (Registrations sheet + Config sheet for links)
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const XLSX = require('xlsx');

const app = express();
const PORT = process.env.PORT || 3001;

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
// Write to bootcamp.xlsx in project root so you can open the same file you expect
const EXCEL_PATH = path.join(__dirname, '..', 'bootcamp.xlsx');

// Ensure dirs exist
[DATA_DIR, UPLOADS_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Multer: store POPs in uploads/ with timestamp + original name
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || '.jpg';
        const base = path.basename(file.originalname, ext).replace(/\s+/g, '_').slice(0, 30);
        cb(null, `${Date.now()}_${base}${ext}`);
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        const allowed = /\.(jpg|jpeg|png|gif|webp|pdf)$/i.test(file.originalname);
        if (allowed) cb(null, true);
        else cb(new Error('Only images and PDF allowed for POP'));
    }
});

app.use(cors());
app.use(express.json());

// Serve static frontend from parent folder (open http://localhost:3001)
const FRONTEND = path.join(__dirname, '..');
app.use(express.static(FRONTEND));
app.get('/', (req, res) => {
    const index = path.join(FRONTEND, 'index.html');
    if (fs.existsSync(index)) res.sendFile(index);
    else res.send('Forex Bootcamp — run from forex-bootcamp folder.');
});

// ----- Helpers: Excel -----
// Excel columns: Name, Email, Cell Number, PaymentReference, POP (YES/NO), RegisteredAt
const REG_HEADERS = ['Name', 'Email', 'Cell Number', 'PaymentReference', 'POP', 'RegisteredAt'];

function ensureExcel() {
    if (!fs.existsSync(EXCEL_PATH)) {
        const excelDir = path.dirname(EXCEL_PATH);
        if (!fs.existsSync(excelDir)) fs.mkdirSync(excelDir, { recursive: true });
        const wb = XLSX.utils.book_new();
        const registrations = [REG_HEADERS];
        const config = [
            ['Key', 'Value'],
            ['LiveZoomLink', process.env.LIVE_ZOOM_LINK || ''],
            ['LessonsLink', process.env.LESSONS_LINK || '']
        ];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(registrations), 'Registrations');
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(config), 'Config');
        XLSX.writeFile(wb, EXCEL_PATH);
    }
}

// Email format validation (RFC 5322 simplified)
function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const trimmed = email.trim();
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(trimmed) && trimmed.length <= 254;
}

function readExcel() {
    ensureExcel();
    return XLSX.readFile(EXCEL_PATH);
}

function appendRegistration(row) {
    const excelDir = path.dirname(EXCEL_PATH);
    if (!fs.existsSync(excelDir)) {
        fs.mkdirSync(excelDir, { recursive: true });
    }

    const wb = readExcel();
    const ws = wb.Sheets['Registrations'];
    if (!ws) {
        throw new Error('Registrations sheet not found in workbook');
    }
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
    const headers = (data[0] || []).slice();
    const existingRows = data.slice(1);

    // Use new column format: Name, Email, Cell Number, PaymentReference, POP (YES/NO), RegisteredAt
    if (String(headers[0]) !== 'Name' || String(headers[4]) !== 'POP') {
        // Migrate old format to new: FullName->Name, Cell->Cell Number, Reference->PaymentReference, POPFilename/Status->POP YES
        const migrated = existingRows.map(r => {
            const name = r[0] != null ? r[0] : '';
            const email = r[1] != null ? r[1] : '';
            const cell = r[2] != null ? r[2] : '';
            const ref = r[3] != null ? r[3] : '';
            const pop = (r[4] != null && r[4] !== '') || (r[5] === 'Registered') ? 'YES' : 'NO';
            const date = r[6] != null ? r[6] : (r[5] && r[5] !== 'Registered' ? r[5] : '');
            return [name, email, cell, ref, pop, date];
        });
        data.length = 0;
        data.push(REG_HEADERS, ...migrated, row);
    } else {
        data.push(row);
    }

    const newWs = XLSX.utils.aoa_to_sheet(data);
    wb.Sheets['Registrations'] = newWs;
    try {
        XLSX.writeFile(wb, EXCEL_PATH);
    } catch (writeErr) {
        console.error('Excel write failed:', writeErr);
        throw new Error('Could not save to Excel. Close the file if it is open in another program: ' + (writeErr.message || ''));
    }
}

function getConfig() {
    const wb = readExcel();
    const ws = wb.Sheets['Config'];
    if (!ws) return { LiveZoomLink: '', LessonsLink: '' };
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
    const obj = { LiveZoomLink: '', LessonsLink: '' };

    const firstHeader = (rows[0] && rows[0][0]) ? String(rows[0][0]).trim() : '';
    // Format A: Key / Value columns (row per link)
    if (firstHeader === 'Key') {
        rows.slice(1).forEach(([key, value]) => {
            if (key) obj[key] = value || '';
        });
    } else {
        // Format B: Column headers = link names (liveZoomlink, LessonLink), one row of URLs
        const headers = (rows[0] || []).map(h => String(h || '').trim());
        const dataRow = rows[1] || [];
        headers.forEach((h, i) => {
            const v = dataRow[i] != null ? String(dataRow[i]).trim() : '';
            const keyLower = h.toLowerCase();
            if (keyLower === 'livezoomlink' || keyLower === 'livezoom') obj.LiveZoomLink = v;
            else if (keyLower === 'lessonslink' || keyLower === 'lessonlink' || keyLower === 'lessons') obj.LessonsLink = v;
        });
    }

    return obj;
}

function findMemberByEmail(email) {
    const wb = readExcel();
    const ws = wb.Sheets['Registrations'];
    const data = XLSX.utils.sheet_to_json(ws);
    const normalized = (email || '').trim().toLowerCase();
    return data.find(row => (row.Email || '').trim().toLowerCase() === normalized && (row.POP || '').toUpperCase() === 'YES');
}

// ----- Routes -----

// POST /api/register — multipart: fullName, email, cell, reference, pop (file)
// Writes to Excel: Name, Email, Cell Number, PaymentReference, POP (YES/NO), RegisteredAt
app.post('/api/register', upload.single('pop'), (req, res) => {
    try {
        const { fullName, email, cell, reference } = req.body || {};
        const file = req.file;

        const name = (fullName || '').trim();
        const emailTrimmed = (email || '').trim();
        const cellTrimmed = (cell || '').trim();
        const paymentRef = (reference || `${name} ${cellTrimmed}`).trim();

        if (!name) {
            return res.status(400).json({ error: 'Full name is required.' });
        }
        if (!emailTrimmed) {
            return res.status(400).json({ error: 'Email is required.' });
        }
        if (!isValidEmail(emailTrimmed)) {
            return res.status(400).json({ error: 'Please enter a valid email address.' });
        }
        if (!cellTrimmed) {
            return res.status(400).json({ error: 'Cell number is required.' });
        }
        if (!file) {
            return res.status(400).json({ error: 'Proof of payment (POP) file is required.' });
        }

        const popValue = 'YES'; // POP uploaded = YES
        const registeredAt = new Date().toISOString();
        const row = [name, emailTrimmed, cellTrimmed, paymentRef, popValue, registeredAt];

        appendRegistration(row);

        res.json({
            success: true,
            message: 'Registration complete. You are fully registered for the bootcamp.'
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: err.message || 'Registration failed.' });
    }
});

// GET /api/check-member?email=...
app.get('/api/check-member', (req, res) => {
    try {
        const email = (req.query.email || '').trim();
        if (!email) {
            return res.status(400).json({ error: 'Email is required.' });
        }

        const member = findMemberByEmail(email);
        const config = getConfig();

        if (!member) {
            return res.json({ allowed: false, message: 'No registered member found for this email.' });
        }

        res.json({
            allowed: true,
            liveZoomLink: config.LiveZoomLink || process.env.LIVE_ZOOM_LINK || '#',
            lessonsLink: config.LessonsLink || process.env.LESSONS_LINK || '#'
        });
    } catch (err) {
        console.error('Check-member error:', err);
        res.status(500).json({ error: err.message || 'Check failed.' });
    }
});

// Health
app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.listen(PORT, () => {
    ensureExcel();
    console.log(`Forex Bootcamp server running at http://localhost:${PORT}`);
    console.log('API: POST /api/register, GET /api/check-member?email=...');
});
