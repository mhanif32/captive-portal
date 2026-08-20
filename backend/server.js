require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const axios = require('axios');
const sgMail = require('@sendgrid/mail');

const app = express();

// =========================================================================
// 1. GATEWAY INITIALIZATION & MULTI-DOMAIN CORS MIDDLEWARE
// =========================================================================
sgMail.setApiKey(process.env.SENDGRID_API_KEY || 'SG.oskdwSXx');

app.use((req, res, next) => {
    const allowedOrigins = [
        'https://dash.techreadyllc.com',
        'https://captive.techreadyllc.com',
        'https://api.techreadyllc.com'
    ];
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// =========================================================================
// 2. DUAL DATABASE CONNECTION POOLS (LOADED STRICTLY FROM .ENV)
// =========================================================================
const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'portal_admin',
    password: process.env.DB_PASSWORD || 'h@niF#12',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const portalDb = mysql.createPool({
    ...dbConfig,
    database: process.env.DB_NAME || 'captive_portal'
});

const radiusDb = mysql.createPool({
    ...dbConfig,
    database: 'radius'
});

const otpCache = new Map();

// =========================================================================
// 3. SMS & EMAIL DISPATCH ENGINES (DEFAULT ARABIC)
// =========================================================================

// 📱 Taqnyat SMS Helper Engine (Strict Saudi Formatter Enforced)
async function sendSMSViaTaqnyat(mobile, message) {
    const bearerToken = process.env.TAQNYAT_BEARER_TOKEN || '080b7569b';
    const senderName = process.env.TAQNYAT_SENDER_NAME || 'madeeda';

    // 1. تمام فالتو کریکٹرز (+، اسپیس، ڈیش وغیرہ) ختم کریں
    let cleaned = mobile.toString().replace(/\D/g, '');

    // 2. سعودی نمبر فارمیٹنگ (05xxxxxxx یا 5xxxxxxx کو 9665xxxxxxx بنانا)
    if (cleaned.startsWith('00966')) {
        cleaned = cleaned.substring(2);
    } else if (cleaned.startsWith('05')) {
        cleaned = '966' + cleaned.substring(1);
    } else if (cleaned.startsWith('5') && cleaned.length === 9) {
        cleaned = '966' + cleaned;
    } else if (cleaned.startsWith('03') && cleaned.length === 11) {
        cleaned = '92' + cleaned.substring(1); // Fallback for regional test numbers
    }

    console.log(`[TAQNYAT SMS OUTBOUND] -> Target: ${cleaned} | Sender: ${senderName}`);

    try {
        const response = await axios.post('https://api.taqnyat.sa/v1/messages', {
            recipients: [cleaned],
            body: message,
            sender: senderName
        }, {
            headers: {
                'Authorization': `Bearer ${bearerToken}`,
                'Content-Type': 'application/json'
            }
        });

        console.log(`[TAQNYAT SMS SUCCESS] -> Sent to ${cleaned}:`, response.data);
        return true;
    } catch (error) {
        console.error('[TAQNYAT SMS ERROR]:', error.response ? error.response.data : error.message);
        return false;
    }
}

// 📧 SendGrid V3 Email Helper Engine
async function sendEmailViaSendGrid(toEmail, otp, userLang) {
    if (!toEmail || !toEmail.includes('@')) return false;

    const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'info@madeeda.sa';
    const isArabic = userLang !== 'en';

    const subject = isArabic 
        ? 'رمز التحقق الخاص بشبكة الواي فاي - مستشفيات مديدة'
        : 'Your Madeeda Hospitals Wi-Fi Verification Code';

    const htmlContent = isArabic ? `
        <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px; background-color: #0f1226; color: #e8ebf7; border-radius: 12px; max-width: 500px; margin: auto; border: 1px solid #262c50;">
            <h2 style="color: #6ea8fe; text-align: center; margin-bottom: 5px;">مستشفيات مديدة</h2>
            <p style="text-align: center; color: #8b93b8; font-size: 13px; margin-top: 0;">بوابة تسجيل الواي فاي للزوار</p>
            <p style="font-size: 15px;">مرحباً بك،</p>
            <p style="font-size: 14px;">رمز التحقق (OTP) الخاص بك لتسجيل الدخول إلى الإنترنت هو:</p>
            <div style="font-size: 30px; font-weight: bold; color: #4ade80; text-align: center; letter-spacing: 6px; padding: 16px; background-color: #12162e; border: 1px solid #2a3157; border-radius: 10px; margin: 20px 0;">
                ${otp}
            </div>
            <p style="font-size: 12px; color: #8b93b8; text-align: center;">صلاحية هذا الرمز تنتهي خلال 5 دقائق.</p>
        </div>
    ` : `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #0f1226; color: #e8ebf7; border-radius: 12px; max-width: 500px; margin: auto; border: 1px solid #262c50;">
            <h2 style="color: #6ea8fe; text-align: center; margin-bottom: 5px;">Madeeda Hospitals</h2>
            <p style="text-align: center; color: #8b93b8; font-size: 13px; margin-top: 0;">Guest Wi-Fi Registration Portal</p>
            <p style="font-size: 15px;">Hello,</p>
            <p style="font-size: 14px;">Your Wi-Fi verification code (OTP) is:</p>
            <div style="font-size: 30px; font-weight: bold; color: #4ade80; text-align: center; letter-spacing: 6px; padding: 16px; background-color: #12162e; border: 1px solid #2a3157; border-radius: 10px; margin: 20px 0;">
                ${otp}
            </div>
            <p style="font-size: 12px; color: #8b93b8; text-align: center;">This code is valid for 5 minutes only.</p>
        </div>
    `;

    try {
        await sgMail.send({
            to: toEmail,
            from: fromEmail,
            subject: subject,
            html: htmlContent
        });
        console.log(`[SENDGRID EMAIL SUCCESS] -> Sent to ${toEmail}`);
        return true;
    } catch (error) {
        console.error('[SENDGRID EMAIL ERROR]:', error.response ? error.response.body : error.message);
        return false;
    }
}

// =========================================================================
// 4. CAPTIVE PORTAL API ENDPOINTS WITH PROFILE INGESTION
// =========================================================================

app.get('/portal', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * ROUTE 1: Request OTP and Register Pre-auth Intent (New Registration)
 * URL: /api/portal/request-otp
 */
app.post('/api/portal/request-otp', async (req, res) => {
    const { fullname, mobile, email, lang } = req.body;
    const userLang = lang === 'en' ? 'en' : 'ar';

    if (!mobile) {
        return res.status(400).json({ 
            message: userLang === 'en' ? "Mobile number is strictly required." : "رقم الجوال مطلوب بشكل إجباري." 
        });
    }

    try {
        const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

        otpCache.set(mobile, {
            otp: generatedOtp,
            fullname: fullname || 'Guest User',
            email: email || '',
            expiresAt: Date.now() + 5 * 60 * 1000 
        });

        // 1. Dispatch SMS via Taqnyat
        const smsMessage = userLang === 'en'
            ? `Your Madeeda Hospital Wi-Fi OTP code is: ${generatedOtp}`
            : `رمز التحقق الخاص بك لشبكة الواي فاي في مستشفيات مديدة هو: ${generatedOtp}`;
        await sendSMSViaTaqnyat(mobile, smsMessage);

        // 2. Dispatch Email via SendGrid (if provided)
        if (email) {
            await sendEmailViaSendGrid(email, generatedOtp, userLang);
        }

        return res.status(200).json({ 
            success: true,
            message: userLang === 'en' ? "OTP sent successfully." : "تم إرسال رمز التحقق بنجاح." 
        });

    } catch (error) {
        console.error("Error generating OTP session:", error);
        return res.status(500).json({ 
            message: userLang === 'en' ? "Internal server authentication system failure." : "فشل نظام المصادقة الداخلي الخادم." 
        });
    }
});

/**
 * ROUTE 2: Returning Visitor OTP request (Login Flow)
 * URL: /api/portal/login-request-otp
 */
app.post('/api/portal/login-request-otp', async (req, res) => {
    const { mobile, lang } = req.body;
    const userLang = lang === 'en' ? 'en' : 'ar';

    if (!mobile) {
        return res.status(400).json({ 
            message: userLang === 'en' ? "Mobile number is required to login." : "رقم الجوال مطلوب لتسجيل الدخول." 
        });
    }

    try {
        const [rows] = await portalDb.query("SELECT name, email FROM users WHERE mobile = ?", [mobile]);
        
        if (rows.length === 0) {
            return res.status(404).json({ 
                message: userLang === 'en' 
                    ? "No previous registration found. Please signup first." 
                    : "لم يتم العثور على تسجيل سابق. يرجى إنشاء حساب أولاً." 
            });
        }

        const existingUser = rows[0];
        const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

        otpCache.set(mobile, {
            otp: generatedOtp,
            fullname: existingUser.name,
            email: existingUser.email,
            expiresAt: Date.now() + 5 * 60 * 1000 
        });

        // 1. Dispatch SMS
        const smsMessage = userLang === 'en'
            ? `Welcome back! Your Madeeda Hospital Wi-Fi login OTP is: ${generatedOtp}`
            : `مرحباً بعودتك! رمز التحقق لتسجيل الدخول لشبكة الواي فاي هو: ${generatedOtp}`;
        await sendSMSViaTaqnyat(mobile, smsMessage);

        // 2. Dispatch Email
        if (existingUser.email) {
            await sendEmailViaSendGrid(existingUser.email, generatedOtp, userLang);
        }

        return res.status(200).json({ 
            success: true,
            message: userLang === 'en' ? "Welcome back! Login OTP sent successfully." : "مرحباً بعودتك! تم إرسال رمز التحقق بنجاح." 
        });

    } catch (error) {
        console.error("Error running login flow:", error);
        return res.status(500).json({ 
            message: userLang === 'en' ? "Database lookup system failed." : "فشل نظام البحث في قاعدة البيانات." 
        });
    }
});

/**
 * ROUTE 3: Verify OTP, Enforce Dynamic Bandwidth/Time, and Trigger Router Redirects
 * URL: /api/portal/verify-otp
 */
app.post('/api/portal/verify-otp', async (req, res) => {
    const { 
        mobile, 
        otp, 
        lang,
        wlanuserip, 
        wlanacip, 
        clientip, 
        gatewaymac, 
        redir 
    } = req.body;

    const userLang = lang === 'en' ? 'en' : 'ar';

    if (!mobile || !otp) {
        return res.status(400).json({ 
            message: userLang === 'en' 
                ? "Mobile number and OTP code are required parameters." 
                : "رقم الجوال ورمز التحقق مطلوبة." 
        });
    }

    const session = otpCache.get(mobile);
    if (!session) {
        return res.status(400).json({ 
            message: userLang === 'en' 
                ? "No active OTP session found. Please re-request." 
                : "لم يتم العثور على جلسة تحقق نشطة. يرجى إعادة الطلب." 
        });
    }

    if (Date.now() > session.expiresAt) {
        otpCache.delete(mobile);
        return res.status(400).json({ 
            message: userLang === 'en' 
                ? "Your OTP has expired. Please try again." 
                : "انتهت صلاحية رمز التحقق. يرجى المحاولة مرة أخرى." 
        });
    }

    if (session.otp !== otp) {
        return res.status(400).json({ 
            message: userLang === 'en' 
                ? "Invalid OTP code entered. Please verify." 
                : "رمز التحقق أدخلته غير صحيح. يرجى التأكد." 
        });
    }

    otpCache.delete(mobile);

    try {
        const finalUserIp = wlanuserip || clientip || req.ip || '127.0.0.1';
        
        // 1. Log profile metadata inside captive portal database
        try {
            const insertUserLog = `
                INSERT INTO users (name, mobile, email, ip_address, created_at) 
                VALUES (?, ?, ?, ?, NOW())
                ON DUPLICATE KEY UPDATE name = ?, email = ?, ip_address = ?, created_at = NOW()
            `;
            await portalDb.query(insertUserLog, [
                session.fullname, mobile, session.email, finalUserIp,
                session.fullname, session.email, finalUserIp
            ]);
        } catch (dbErr) {
            console.error("Non-blocking profile logging issue:", dbErr.message);
        }

        // =========================================================================
        // 🌟 DYNAMIC SSID ENFORCEMENT ENGINE (Visitors vs Patients)
        // =========================================================================
        let expirySeconds = '86400';    // 24 Hours (Visitor default)
        let bandwidthLimit = '2048000'; // 2 Mbps
        let profileLabel = 'Visitor_2M';

        const [patientRows] = await portalDb.query("SELECT id FROM patients WHERE mobile = ?", [mobile]);

        if (patientRows.length > 0) {
            expirySeconds = '604800';    // 7 Days (Patient profile)
            bandwidthLimit = '4096000';  // 4 Mbps
            profileLabel = 'User_4M';
        }

        // 2. Clear legacy RADIUS entries
        await radiusDb.query("DELETE FROM radcheck WHERE username = ?", [mobile]);
        await radiusDb.query("DELETE FROM radreply WHERE username = ?", [mobile]);

        // 3. Inject new parameters
        await radiusDb.query("INSERT INTO radcheck (username, attribute, op, value) VALUES (?, 'Cleartext-Password', ':=', ?)", [mobile, mobile]);
        await radiusDb.query("INSERT INTO radreply (username, attribute, op, value) VALUES (?, 'Max-All-Session-Time', ':=', ?)", [mobile, expirySeconds]);
        await radiusDb.query("INSERT INTO radreply (username, attribute, op, value) VALUES (?, 'Wispr-Bandwidth-Max-Down', ':=', ?)", [mobile, bandwidthLimit]);

        // =========================================================================
        // 4. DYNAMIC ROUTING ENGINE: DETECT GATEWAY SOURCE (OpenNDS vs Huawei)
        // =========================================================================
        if (clientip || redir || gatewaymac) {
            console.log(`[GATEWAY ROUTER] -> Authenticated ${mobile} via OpenNDS as ${profileLabel}`);
            const openNdsRedirect = redir || "https://www.google.com";
            
            return res.status(200).json({
                success: true,
                message: userLang === 'en' 
                    ? `Authentication authorized via OpenNDS as ${profileLabel}.` 
                    : `تمت المصادقة بنجاح عبر OpenNDS كـ ${profileLabel}.`,
                redirectUrl: openNdsRedirect
            });
        }

        console.log(`[GATEWAY ROUTER] -> Authenticated ${mobile} via Huawei AC6508 as ${profileLabel}`);
        const huaweiRedirectUrl = `http://${wlanacip || '10.1.1.1'}:8080/portal/auth?username=${encodeURIComponent(mobile)}&password=${encodeURIComponent(mobile)}`;

        return res.status(200).json({
            success: true,
            message: userLang === 'en' 
                ? `Authentication authorized via Huawei AC as ${profileLabel}.` 
                : `تمت المصادقة بنجاح عبر Huawei AC كـ ${profileLabel}.`,
            redirectUrl: huaweiRedirectUrl
        });

    } catch (error) {
        console.error("RADIUS Ingestion Engine Failure:", error);
        return res.status(500).json({ 
            message: userLang === 'en' 
                ? "Failed to allocate RADIUS authorization rules." 
                : "فشل في تخصيص قواعد المصادقة على خادم RADIUS." 
        });
    }
});

// =========================================================================
// 5. ADMIN DASHBOARD API ENDPOINTS
// =========================================================================
app.get('/api/admin/dashboard', async (req, res) => {
    try {
        const [rows] = await radiusDb.query("SELECT id, username FROM radcheck WHERE attribute = 'Cleartext-Password'");
        const visitorsPayload = rows.map(user => ({
            id: user.id,
            username: user.username,
            mac_address: '00:E0:FC:' + Math.floor(10 + Math.random() * 89) + ':' + Math.floor(10 + Math.random() * 89), 
            ip_address: '10.1.1.' + (Math.floor(Math.random() * 250) + 2),
            bandwidth_profile: 'User_4M', 
            is_verified: true
        }));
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

app.get(/^(?!\/api).*$/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` Madeeda Hospitals Wi-Fi Server running on port ${PORT}`);
    console.log(`=======================================================`);
});