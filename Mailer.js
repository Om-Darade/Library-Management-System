// mailer.js — Email notification helper for Library Management System
const nodemailer = require('nodemailer');

// ── Configure your Gmail credentials here ──
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'your email ',       // ← Replace with your Gmail
        pass: 'your password '      // ← Replace with Gmail App Password
    }
});

// ── Verify connection on startup ──
transporter.verify((err) => {
    if (err) console.log('❌ Mailer not connected:', err.message);
    else     console.log('✅ Mailer ready');
});

/* ─────────────────────────────────────────────────────
   1. WELCOME EMAIL — sent when admin registers a student
───────────────────────────────────────────────────── */
async function sendWelcomeEmail({ name, email, username, password }) {
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0c10;color:#e8eaf0;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#1a1e2a,#0a0c10);padding:40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.07)">
        <h1 style="font-size:32px;color:#c9a84c;letter-spacing:3px;margin:0">LIBRARY</h1>
        <p style="color:#6b7280;font-size:12px;letter-spacing:4px;margin:4px 0 0">MANAGEMENT SYSTEM</p>
      </div>
      <div style="padding:36px 40px">
        <h2 style="color:#e8eaf0;margin-top:0">Welcome, ${name}! 🎓</h2>
        <p style="color:#9ca3af;line-height:1.7">Your library account has been created by the admin. You can now log in and start borrowing books.</p>
        
        <div style="background:#13161e;border:1px solid rgba(255,255,255,0.07);border-radius:12px;padding:24px;margin:24px 0">
          <p style="margin:0 0 16px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:2px">Your Login Credentials</p>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:10px 0;color:#6b7280;font-size:14px;width:120px">Username</td>
              <td style="padding:10px 0;color:#c9a84c;font-weight:bold;font-size:16px">${username}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Password</td>
              <td style="padding:10px 0;color:#c9a84c;font-weight:bold;font-size:16px">${password}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Email</td>
              <td style="padding:10px 0;color:#e8eaf0;font-size:14px">${email}</td>
            </tr>
          </table>
        </div>

        <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:14px 18px;margin-bottom:24px">
          <p style="margin:0;color:#ef4444;font-size:13px">⚠️ Please change your password after your first login for security.</p>
        </div>

        <a href="http://127.0.0.1:5500/studentlogin.html" 
           style="display:inline-block;background:#c9a84c;color:#0a0c10;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:bold;font-size:15px">
          Login to Library →
        </a>
      </div>
      <div style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.07);text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0">Library Management System &nbsp;•&nbsp; Do not reply to this email</p>
      </div>
    </div>`;

    await transporter.sendMail({
        from: '"Library Management System" <your_gmail@gmail.com>',
        to: email,
        subject: '🎓 Welcome to Library — Your Login Credentials',
        html
    });
    console.log(`✅ Welcome email sent to ${email}`);
}

/* ─────────────────────────────────────────────────────
   2. BOOK BORROWED EMAIL — sent when a book is issued
───────────────────────────────────────────────────── */
async function sendBorrowEmail({ name, email, bookName, borrowDate, dueDate }) {
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0c10;color:#e8eaf0;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#1a1e2a,#0a0c10);padding:40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.07)">
        <h1 style="font-size:32px;color:#c9a84c;letter-spacing:3px;margin:0">LIBRARY</h1>
        <p style="color:#6b7280;font-size:12px;letter-spacing:4px;margin:4px 0 0">MANAGEMENT SYSTEM</p>
      </div>
      <div style="padding:36px 40px">
        <h2 style="color:#e8eaf0;margin-top:0">Book Borrowed Successfully! 📚</h2>
        <p style="color:#9ca3af;line-height:1.7">Hi <strong style="color:#e8eaf0">${name}</strong>, you have successfully borrowed a book from the library.</p>

        <div style="background:#13161e;border:1px solid rgba(255,255,255,0.07);border-radius:12px;padding:24px;margin:24px 0">
          <p style="margin:0 0 16px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:2px">Loan Details</p>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:10px 0;color:#6b7280;font-size:14px;width:140px">Book Title</td>
              <td style="padding:10px 0;color:#c9a84c;font-weight:bold;font-size:15px">${bookName}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Borrow Date</td>
              <td style="padding:10px 0;color:#e8eaf0;font-size:14px">${borrowDate}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Due Date</td>
              <td style="padding:10px 0;color:#22c55e;font-weight:bold;font-size:15px">${dueDate}</td>
            </tr>
          </table>
        </div>

        <div style="background:rgba(201,168,76,0.08);border:1px solid rgba(201,168,76,0.2);border-radius:10px;padding:14px 18px;margin-bottom:24px">
          <p style="margin:0;color:#c9a84c;font-size:13px">📌 Please return the book by <strong>${dueDate}</strong> to avoid late fines of ₹5/day.</p>
        </div>
      </div>
      <div style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.07);text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0">Library Management System &nbsp;•&nbsp; Do not reply to this email</p>
      </div>
    </div>`;

    await transporter.sendMail({
        from: '"Library Management System" <your_gmail@gmail.com>',
        to: email,
        subject: `📚 Book Borrowed — "${bookName}" (Due: ${dueDate})`,
        html
    });
    console.log(`✅ Borrow email sent to ${email}`);
}

/* ─────────────────────────────────────────────────────
   3. OVERDUE ALERT EMAIL — sent daily for overdue books
───────────────────────────────────────────────────── */
async function sendOverdueEmail({ name, email, bookName, dueDate, daysOverdue }) {
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0c10;color:#e8eaf0;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#2a0a0a,#0a0c10);padding:40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.07)">
        <div style="font-size:48px;margin-bottom:12px">⚠️</div>
        <h1 style="font-size:28px;color:#ef4444;letter-spacing:2px;margin:0">OVERDUE ALERT</h1>
        <p style="color:#6b7280;font-size:12px;letter-spacing:4px;margin:4px 0 0">LIBRARY MANAGEMENT SYSTEM</p>
      </div>
      <div style="padding:36px 40px">
        <h2 style="color:#e8eaf0;margin-top:0">Book Return Overdue!</h2>
        <p style="color:#9ca3af;line-height:1.7">Hi <strong style="color:#e8eaf0">${name}</strong>, the book you borrowed is now <strong style="color:#ef4444">${daysOverdue} day(s) overdue</strong>. Please return it immediately.</p>

        <div style="background:#13161e;border:1px solid rgba(239,68,68,0.3);border-radius:12px;padding:24px;margin:24px 0">
          <p style="margin:0 0 16px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:2px">Overdue Book Details</p>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:10px 0;color:#6b7280;font-size:14px;width:140px">Book Title</td>
              <td style="padding:10px 0;color:#c9a84c;font-weight:bold;font-size:15px">${bookName}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Due Date</td>
              <td style="padding:10px 0;color:#ef4444;font-weight:bold;font-size:15px">${dueDate}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Days Overdue</td>
              <td style="padding:10px 0;color:#ef4444;font-weight:bold;font-size:15px">${daysOverdue} day(s)</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Fine Amount</td>
              <td style="padding:10px 0;color:#ef4444;font-weight:bold;font-size:15px">₹${daysOverdue * 5}</td>
            </tr>
          </table>
        </div>

        <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:14px 18px">
          <p style="margin:0;color:#ef4444;font-size:13px">⚠️ A fine of <strong>₹5 per day</strong> is being charged. Please return the book to the library as soon as possible.</p>
        </div>
      </div>
      <div style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.07);text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0">Library Management System &nbsp;•&nbsp; Do not reply to this email</p>
      </div>
    </div>`;

    await transporter.sendMail({
        from: '"Library Management System" <your_gmail@gmail.com>',
        to: email,
        subject: `⚠️ Overdue Alert — "${bookName}" is ${daysOverdue} day(s) late!`,
        html
    });
    console.log(`✅ Overdue email sent to ${email}`);
}

/* ─────────────────────────────────────────────────────
   4. SUBSCRIPTION EXPIRY EMAIL — sent 3 days before expiry
───────────────────────────────────────────────────── */
async function sendSubscriptionExpiryEmail({ name, email, plan, endDate, daysLeft }) {
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0c10;color:#e8eaf0;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#1a1e2a,#0a0c10);padding:40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.07)">
        <div style="font-size:48px;margin-bottom:12px">💳</div>
        <h1 style="font-size:28px;color:#c9a84c;letter-spacing:2px;margin:0">SUBSCRIPTION EXPIRING</h1>
        <p style="color:#6b7280;font-size:12px;letter-spacing:4px;margin:4px 0 0">LIBRARY MANAGEMENT SYSTEM</p>
      </div>
      <div style="padding:36px 40px">
        <h2 style="color:#e8eaf0;margin-top:0">Your Subscription is Expiring Soon!</h2>
        <p style="color:#9ca3af;line-height:1.7">Hi <strong style="color:#e8eaf0">${name}</strong>, your library subscription will expire in <strong style="color:#f97316">${daysLeft} day(s)</strong>. Please contact the admin to renew it.</p>

        <div style="background:#13161e;border:1px solid rgba(201,168,76,0.2);border-radius:12px;padding:24px;margin:24px 0">
          <p style="margin:0 0 16px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:2px">Subscription Details</p>
          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:10px 0;color:#6b7280;font-size:14px;width:140px">Plan</td>
              <td style="padding:10px 0;color:#c9a84c;font-weight:bold;font-size:15px">${plan}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Expiry Date</td>
              <td style="padding:10px 0;color:#f97316;font-weight:bold;font-size:15px">${endDate}</td>
            </tr>
            <tr style="border-top:1px solid rgba(255,255,255,0.05)">
              <td style="padding:10px 0;color:#6b7280;font-size:14px">Days Remaining</td>
              <td style="padding:10px 0;color:#f97316;font-weight:bold;font-size:15px">${daysLeft} day(s)</td>
            </tr>
          </table>
        </div>

        <div style="background:rgba(249,115,22,0.08);border:1px solid rgba(249,115,22,0.2);border-radius:10px;padding:14px 18px">
          <p style="margin:0;color:#f97316;font-size:13px">📌 After expiry, you will not be able to borrow new books. Contact the library admin to renew your subscription.</p>
        </div>
      </div>
      <div style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.07);text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0">Library Management System &nbsp;•&nbsp; Do not reply to this email</p>
      </div>
    </div>`;

    await transporter.sendMail({
        from: '"Library Management System" <your_gmail@gmail.com>',
        to: email,
        subject: `💳 Subscription Expiring in ${daysLeft} Day(s) — ${plan} Plan`,
        html
    });
    console.log(`✅ Subscription expiry email sent to ${email}`);
}

/* ─────────────────────────────────────────────────────
   5. OTP EMAIL — sent when user requests password reset
───────────────────────────────────────────────────── */
async function sendOtpEmail({ name, email, otp }) {
    const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0a0c10;color:#e8eaf0;border-radius:16px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#1a1e2a,#0a0c10);padding:40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.07)">
        <h1 style="font-size:32px;color:#c9a84c;letter-spacing:3px;margin:0">LIBRARY</h1>
        <p style="color:#6b7280;font-size:12px;letter-spacing:4px;margin:4px 0 0">MANAGEMENT SYSTEM</p>
      </div>
      <div style="padding:36px 40px">
        <h2 style="color:#e8eaf0;margin-top:0">Password Reset OTP 🔐</h2>
        <p style="color:#9ca3af;line-height:1.7">Hi <strong style="color:#e8eaf0">${name}</strong>, use the OTP below to reset your password. It expires in <strong style="color:#c9a84c">10 minutes</strong>.</p>

        <div style="background:#13161e;border:1px solid rgba(201,168,76,0.3);border-radius:12px;padding:32px;margin:24px 0;text-align:center">
          <p style="margin:0 0 8px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:2px">Your OTP</p>
          <div style="font-size:42px;font-weight:bold;letter-spacing:12px;color:#c9a84c">${otp}</div>
        </div>

        <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:14px 18px">
          <p style="margin:0;color:#ef4444;font-size:13px">⚠️ Do not share this OTP with anyone. If you didn't request a password reset, ignore this email.</p>
        </div>
      </div>
      <div style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.07);text-align:center">
        <p style="color:#6b7280;font-size:12px;margin:0">Library Management System &nbsp;•&nbsp; Do not reply to this email</p>
      </div>
    </div>`;

    await transporter.sendMail({
        from: '"Library Management System" <your_gmail@gmail.com>',
        to: email,
        subject: `🔐 Your Password Reset OTP — ${otp}`,
        html
    });
    console.log(`✅ OTP email sent to ${email}`);
}

module.exports = {
    sendWelcomeEmail,
    sendBorrowEmail,
    sendOverdueEmail,
    sendSubscriptionExpiryEmail,
    sendOtpEmail
};