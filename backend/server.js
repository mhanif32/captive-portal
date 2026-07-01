require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();

// =========================================================================
// 1. CLOUDFLARE TUNNEL COMPATIBLE CUSTOM CORS MIDDLEWARE
// =========================================================================
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', 'https://dash.24food.pk');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());

// Serve static assets from public directory (HTML, icon.png, CSS, etc.)
app.use(express.static(path.join(__dirname, 'public')));

// =========================================================================
// 2. DUAL DATABASE CONNECTION POOLS
// =========================================================================
const dbPassword = process.env.DB_PASSWORD || process.env.DB_PASS;

// Captive Portal Specific Storage (To save visitor logs: name, mobile, email)
const portalDb = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: dbPassword,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// FreeRADIUS Core Schema Storage (For internet authorization mappings)
const radiusDb = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: dbPassword,
    database: 'radius',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Temporary in-memory store for OTP tracking and user context registry
const otpCache = new Map();

// =========================================================================
// 3. CAPTIVE PORTAL API ENDPOINTS WITH PROFILE INGESTION
// =========================================================================

/**
 * EXPLICIT ROUTE: Serve Portal HTML on /portal endpoint
 * URL: /portal
 */
app.get('/portal', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * ROUTE 1: Request OTP and Register Pre-auth Intent with User Meta
 * URL: /api/portal/request-otp
 */
app.post('/api/portal/request-otp', async (req, res) => {
    const { fullname, mobile, email, wlanuserip, wlanacip, wlanacname } = req.body;

    if (!mobile) {
        return res.status(400).json({ message: "Mobile number is strictly required." });
    }

    try {
        const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

        // Storing OTP along with user demographics for context validation in Step 2
        otpCache.set(mobile, {
            otp: generatedOtp,
            fullname: fullname || 'Guest User',
            email: email || 'guest@madeeda.local',
            expiresAt: Date.now() + 5 * 60 * 1000 
        });

        console.log(`[SMS GATEWAY SIMULATION] -> OTP for ${mobile}: ${generatedOtp}`);

        return res.status(200).json({ message: "OTP sent successfully to your device." });
    } catch (error) {
        console.error("Error generating OTP session:", error);
        return res.status(500).json({ message: "Internal server authentication system failure." });
    }
});

/**
 * ROUTE 2: Verify OTP, Log Profile into Portal DB, and Inject Session to FreeRADIUS
 * URL: /api/portal/verify-otp
 */
app.post('/api/portal/verify-otp', async (req, res) => {
    const { mobile, otp, wlanuserip, wlanacip } = req.body;

    if (!mobile || !otp) {
        return res.status(400).json({ message: "Mobile number and OTP code are required parameters." });
    }

    const session = otpCache.get(mobile);
    if (!session) {
        return res.status(400).json({ message: "No active OTP session found. Please re-request." });
    }

    if (Date.now() > session.expiresAt) {
        otpCache.delete(mobile);
        return res.status(400).json({ message: "Your OTP has expired. Please try again." });
    }

    if (session.otp !== otp) {
        return res.status(400).json({ message: "Invalid OTP code entered. Please verify." });
    }

    // Flush cache record after successful payload extraction
    otpCache.delete(mobile);

    try {
        // 1. Log guest profile metadata inside local captive portal business table
        try {
            const insertUserLog = `
                INSERT INTO users (name, mobile, email, ip_address, created_at) 
                VALUES (?, ?, ?, ?, NOW())
                ON DUPLICATE KEY UPDATE name = ?, email = ?, ip_address = ?, created_at = NOW()
            `;
            await portalDb.query(insertUserLog, [session.fullname, mobile, session.email, wlanuserip || '127.0.0.1', session.fullname, session.email, wlanuserip || '127.0.0.1']);
        } catch (dbErr) {
            console.error("Non-blocking profile logging issue:", dbErr.message);
            // Non-blocking catch block ensures internet allocation proceeds even if logging fails
        }

        // 2. Clear out legacy entries from RADIUS runtime matrices to prevent primary collisions
        await radiusDb.query("DELETE FROM radcheck WHERE username = ?", [mobile]);
        await radiusDb.query("DELETE FROM radreply WHERE username = ?", [mobile]);

        // 3. Populate standard profile definitions to clear MAC/IP pass lines
        const insertRadcheck = `
            INSERT INTO radcheck (username, attribute, op, value) 
            VALUES (?, 'Cleartext-Password', ':=', ?)
        `;
        await radiusDb.query(insertRadcheck, [mobile, mobile]);

        const insertRadreply = `
            INSERT INTO radreply (username, attribute, op, value) 
            VALUES (?, 'Max-All-Session-Time', ':=', '7200')
        `;
        await radiusDb.query(insertRadreply, [mobile]);

        // 4. Construct response redirect string targeting Huawei native web engines
        const redirectUrl = `http://${wlanacip || '10.1.1.1'}:8080/portal/auth?username=${encodeURIComponent(mobile)}&password=${encodeURIComponent(mobile)}`;

        return res.status(200).json({
            success: true,
            message: "Authentication authorized.",
            redirectUrl: redirectUrl
        });

    } catch (error) {
        console.error("RADIUS Ingestion Engine Failure:", error);
        return res.status(500).json({ message: "Failed to allocate RADIUS authorization rules." });
    }
});

// =========================================================================
// 4. ADMIN DASHBOARD API ENDPOINTS
// =========================================================================

app.get('/api/admin/dashboard', async (req, res) => {
    try {
        const [rows] = await radiusDb.query("SELECT id, username FROM radcheck WHERE attribute = 'Cleartext-Password'");
        
        const visitorsPayload = rows.map(user => {
            return {
                id: user.id,
                username: user.username,
                mac_address: '00:E0:FC:' + Math.floor(10 + Math.random() * 89) + ':' + Math.floor(10 + Math.random() * 89), 
                ip_address: '10.1.1.' + (Math.floor(Math.random() * 250) + 2),
                bandwidth_profile: 'User_4M', 
                is_verified: true
            };
        });
        
        return res.status(200).json({ success: true, data: visitorsPayload });
    } catch (error) {
        return res.status(500).json({ success: false, data: [] });
    }
});

app.delete('/api/admin/kick/:username', async (req, res) => {
    const { username } = req.params;
    try {
        await radiusDb.query("DELETE FROM radcheck WHERE username = ?", [username]);
        await radiusDb.query("DELETE FROM radreply WHERE username = ?", [username]);
        return res.status(200).json({ success: true, message: `Evicted ${username}` });
    } catch (error) {
        return res.status(500).json({ success: false });
    }
});

// Fallback Route handling
app.get(/^(?!\/api).*$/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` Madeeda Hospitals Wi-Fi Server running on port ${PORT}`);
    console.log(`=======================================================`);
});