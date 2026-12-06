const express = require("express");
const cors = require("cors");
const db = require("./db");
const { sendWelcomeEmail, sendBorrowEmail, sendOverdueEmail, sendSubscriptionExpiryEmail, sendOtpEmail } = require("./Mailer");

// ── In-memory OTP store: { email -> { otp, name, expiresAt } } ──
const otpStore = {};

const app = express();
app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());
app.use(express.static(__dirname));

/* ─────────────────────────────
   HEALTH CHECK
───────────────────────────── */
app.get("/", (req, res) => {
    res.send("Library Server Running 🚀");
});

/* ─────────────────────────────
   ADMIN LOGIN
───────────────────────────── */
app.post("/admin-login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.json({ success: false, message: "Email and password required" });

    db.query(
        "SELECT * FROM users WHERE (email=? OR username=?) AND password=? AND role='admin'",
        [username, username, password],
        (err, result) => {
            if (err) {
                console.log("Admin login error:", err.message);
                return res.json({ success: false, message: "DB error" });
            }
            if (result.length > 0)
                return res.json({ success: true, message: "Login successful", user: result[0] });
            return res.json({ success: false, message: "Invalid email or password" });
        }
    );
});

/* ─────────────────────────────
   STUDENT LOGIN
───────────────────────────── */
app.post("/student-login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.json({ success: false, message: "Email and password required" });

    db.query(
        "SELECT * FROM users WHERE (email=? OR username=?) AND password=? AND role='student'",
        [username, username, password],
        (err, result) => {
            if (err) {
                console.log("Student login error:", err.message);
                return res.json({ success: false, message: "DB error" });
            }
            if (result.length > 0)
                return res.json({ success: true, message: "Login successful", user: result[0] });
            return res.json({ success: false, message: "Invalid email or password" });
        }
    );
});

/* ─────────────────────────────
   GET ALL BOOKS
───────────────────────────── */
app.get("/books", (req, res) => {
    db.query("SELECT * FROM books ORDER BY id DESC", (err, result) => {
        if (err) {
            console.log("GET /books error:", err.message);
            return res.json({ success: false, message: err.message });
        }
        console.log("Books fetched:", result.length);
        res.json({ success: true, data: result });
    });
});

/* ─────────────────────────────
   ADD BOOK
───────────────────────────── */
app.post("/add-book", (req, res) => {
    const { name, author, barcode, category, publisher, isbn, copies, description } = req.body;
    console.log("Add book:", req.body);

    if (!name || !author || !barcode)
        return res.json({ success: false, message: "Name, author and barcode are required" });

    const c = parseInt(copies) || 1;

    db.query(
        `INSERT INTO books 
         (name, author, barcode, category, publisher, isbn, copies, available_copies, description, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available')`,
        [name, author, barcode, category || '', publisher || '', isbn || '', c, c, description || ''],
        (err) => {
            if (err) {
                console.log("Add book error:", err.message);
                if (err.code === 'ER_DUP_ENTRY')
                    return res.json({ success: false, message: "Barcode already exists!" });
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, message: "Book added successfully!" });
        }
    );
});

/* ─────────────────────────────
   UPDATE BOOK
───────────────────────────── */
app.put("/book/:id", (req, res) => {
    const { name, author, barcode, category, status } = req.body;
    db.query(
        "UPDATE books SET name=?, author=?, barcode=?, category=?, status=? WHERE id=?",
        [name, author, barcode, category || '', status, req.params.id],
        (err) => {
            if (err) {
                console.log("Update book error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, message: "Book updated!" });
        }
    );
});

/* ─────────────────────────────
   DELETE BOOK
───────────────────────────── */
app.delete("/book/:id", (req, res) => {
    db.query("DELETE FROM books WHERE id=?", [req.params.id], (err) => {
        if (err) {
            console.log("Delete book error:", err.message);
            return res.json({ success: false, message: err.message });
        }
        res.json({ success: true, message: "Book deleted!" });
    });
});

/* ─────────────────────────────
   GET ALL STUDENTS
───────────────────────────── */
app.get("/students", (req, res) => {
    db.query(
        `SELECT 
            u.id, u.name, u.username, u.email,
            u.phone, u.roll_no, u.course, u.year,
            u.status, u.created_at,
            COALESCE(s.plan, 'N/A')          AS plan,
            COALESCE(s.start_date, NULL)     AS start_date,
            COALESCE(s.end_date, NULL)       AS end_date,
            COALESCE(s.status, 'Expired')    AS sub_status,
            COUNT(l.id)                      AS books_borrowed
        FROM users u
        LEFT JOIN subscriptions s
            ON s.student_id = u.id
            AND s.id = (SELECT MAX(id) FROM subscriptions WHERE student_id = u.id)
        LEFT JOIN loans l
            ON l.student_id = u.id AND l.status = 'Borrowed'
        WHERE u.role = 'student'
        GROUP BY u.id, s.plan, s.start_date, s.end_date, s.status
        ORDER BY u.id DESC`,
        (err, result) => {
            if (err) {
                console.log("GET /students error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            console.log("Students fetched:", result.length);
            res.json({ success: true, data: result });
        }
    );
});

/* ─────────────────────────────
   ADD STUDENT
───────────────────────────── */
app.post("/add-student", (req, res) => {
    const { name, username, email, phone, rollNo, course, year, password } = req.body;
    console.log("Add student:", req.body);

    if (!name || !username || !email || !password)
        return res.json({ success: false, message: "Name, username, email and password required" });

    db.query(
        `INSERT INTO users (name, username, email, phone, roll_no, course, year, password, role, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'student', 'Active')`,
        [name, username, email, phone || '', rollNo || '', course || '', year || '', password],
        (err, result) => {
            if (err) {
                console.log("Add student error:", err.message);
                if (err.code === 'ER_DUP_ENTRY')
                    return res.json({ success: false, message: "Email or username already exists!" });
                return res.json({ success: false, message: err.message });
            }

            const studentId = result.insertId;
            db.query(
                `INSERT INTO subscriptions (student_id, plan, start_date, end_date, status)
                 VALUES (?, 'Monthly', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Active')`,
                [studentId],
                (err2) => {
                    if (err2) console.log("Subscription error:", err2.message);
                    res.json({ success: true, message: "Student registered successfully!" });
                    // Send welcome email
                    sendWelcomeEmail({ name, email, username, password })
                        .catch(e => console.log("Welcome email error:", e.message));
                }
            );
        }
    );
});

/* ─────────────────────────────
   DELETE STUDENT
───────────────────────────── */
app.delete("/student/:id", (req, res) => {
    db.query(
        "DELETE FROM users WHERE id=? AND role='student'",
        [req.params.id],
        (err) => {
            if (err) {
                console.log("Delete student error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, message: "Student removed!" });
        }
    );
});


/* ─────────────────────────────
   BORROW BOOK
───────────────────────────── */
app.post("/borrow-book", (req, res) => {
    const { studentId, bookId } = req.body;
    console.log("Borrow request — studentId:", studentId, "bookId:", bookId);

    if (!studentId || !bookId)
        return res.json({ success: false, message: "Student ID and Book ID required" });

    db.query("SELECT * FROM books WHERE id = ?", [bookId], (err, books) => {
        if (err) {
            console.log("Book check error:", err.message);
            return res.json({ success: false, message: err.message });
        }
        if (!books.length)
            return res.json({ success: false, message: "Book not found" });

        if (books[0].status !== 'Available')
            return res.json({ success: false, message: "Book is not available right now" });

        db.query(
            "SELECT id FROM loans WHERE student_id = ? AND book_id = ? AND status = 'Borrowed'",
            [studentId, bookId],
            (err2, existing) => {
                if (err2) return res.json({ success: false, message: err2.message });
                if (existing.length > 0)
                    return res.json({ success: false, message: "You already borrowed this book!" });

                const today = new Date();
                const due = new Date();
                due.setDate(due.getDate() + 14);
                const pad = n => String(n).padStart(2, '0');
                const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

                db.query(
                    `INSERT INTO loans (student_id, book_id, borrow_date, due_date, status)
                     VALUES (?, ?, ?, ?, 'Borrowed')`,
                    [studentId, bookId, fmt(today), fmt(due)],
                    (err3) => {
                        if (err3) {
                            console.log("Insert loan error:", err3.message);
                            return res.json({ success: false, message: err3.message });
                        }
                        db.query(
                            "UPDATE books SET status = 'On Loan' WHERE id = ?",
                            [bookId],
                            (err4) => {
                                if (err4) return res.json({ success: false, message: err4.message });
                                console.log("✅ Book borrowed successfully");
                                res.json({ success: true, message: "Book borrowed! Due in 14 days." });
                                // Send borrow confirmation email
                                db.query("SELECT name, email FROM users WHERE id=?", [studentId], (e, uRows) => {
                                    if (!e && uRows.length) {
                                        sendBorrowEmail({
                                            name: uRows[0].name,
                                            email: uRows[0].email,
                                            bookName: books[0].name,
                                            borrowDate: fmt(today),
                                            dueDate: fmt(due)
                                        }).catch(er => console.log("Borrow email error:", er.message));
                                    }
                                });
                            }
                        );
                    }
                );
            }
        );
    });
});

/* ─────────────────────────────
   STUDENT DASHBOARD DATA
───────────────────────────── */
app.get("/student-data/:id", (req, res) => {
    const id = req.params.id;
    console.log("Student data request for id:", id);

    db.query(
        "SELECT id, name, email, course, year FROM users WHERE id=? AND role='student'",
        [id],
        (err, user) => {
            if (err || !user.length) {
                console.log("Student not found:", id);
                return res.json({ success: false, message: "Student not found" });
            }

            db.query(
                `SELECT l.*, b.name AS book_name
                 FROM loans l
                 JOIN books b ON b.id = l.book_id
                 WHERE l.student_id = ?
                 ORDER BY l.id DESC`,
                [id],
                (err2, loans) => {
                    if (err2) console.log("Loans fetch error:", err2.message);

                    db.query(
                        "SELECT * FROM subscriptions WHERE student_id=? ORDER BY id DESC LIMIT 1",
                        [id],
                        (err3, sub) => {
                            if (err3) console.log("Sub fetch error:", err3.message);
                            res.json({
                                success: true,
                                user: user[0],
                                loans: loans || [],
                                subscription: sub[0] || null
                            });
                        }
                    );
                }
            );
        }
    );
});

/* ─────────────────────────────
   DASHBOARD STATS
───────────────────────────── */
app.get("/stats", (req, res) => {
    db.query("SELECT COUNT(*) AS total FROM books", (err, r1) => {
        if (err) return res.json({ success: false, message: err.message });
        db.query("SELECT COUNT(*) AS total FROM users WHERE role='student'", (err, r2) => {
            if (err) return res.json({ success: false, message: err.message });
            db.query("SELECT COUNT(*) AS total FROM loans WHERE status='Borrowed'", (err, r3) => {
                if (err) return res.json({ success: false, message: err.message });
                db.query("SELECT COUNT(*) AS total FROM loans WHERE status='Overdue'", (err, r4) => {
                    if (err) return res.json({ success: false, message: err.message });
                    res.json({
                        success: true,
                        data: {
                            totalBooks: r1[0].total,
                            totalStudents: r2[0].total,
                            activeLoans: r3[0].total,
                            overdueBooks: r4[0].total
                        }
                    });
                });
            });
        });
    });
});

/* ─────────────────────────────
   RECENT ACTIVITY
───────────────────────────── */
app.get("/recent-activity", (req, res) => {
    db.query(
        `(SELECT 'book' AS type,
            CONCAT('Book "', name, '" added') AS title,
            id AS time
          FROM books ORDER BY id DESC LIMIT 3)
         UNION ALL
         (SELECT 'student' AS type,
            CONCAT('New student ', name, ' registered') AS title,
            id AS time
          FROM users WHERE role='student' ORDER BY id DESC LIMIT 3)
         ORDER BY time DESC LIMIT 6`,
        (err, result) => {
            if (err) {
                console.log("Recent activity error:", err.message);
                return res.json({ success: false, data: [] });
            }
            res.json({ success: true, data: result });
        }
    );
});

/* ─────────────────────────────
   GET ALL LOANS (Admin)
───────────────────────────── */
app.get("/loans", (req, res) => {
    db.query(
        `SELECT l.id, l.borrow_date, l.due_date, l.return_date, l.status,
                u.name AS student_name, u.email AS student_email,
                b.name AS book_name, b.barcode
         FROM loans l
         JOIN users  u ON u.id = l.student_id
         JOIN books  b ON b.id = l.book_id
         ORDER BY l.id DESC`,
        (err, result) => {
            if (err) {
                console.log("GET /loans error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, data: result });
        }
    );
});

/* ─────────────────────────────
   RETURN BOOK
───────────────────────────── */
app.put("/return-book/:id", (req, res) => {
    const id = req.params.id;
    // Get book_id from loan first
    db.query("SELECT book_id FROM loans WHERE id=?", [id], (err, rows) => {
        if (err || !rows.length)
            return res.json({ success: false, message: "Loan not found" });

        const bookId = rows[0].book_id;
        db.query(
            "UPDATE loans SET status='Returned', return_date=CURDATE() WHERE id=?",
            [id],
            (err2) => {
                if (err2) return res.json({ success: false, message: err2.message });
                db.query(
                    "UPDATE books SET status='Available' WHERE id=?",
                    [bookId],
                    (err3) => {
                        if (err3) return res.json({ success: false, message: err3.message });
                        res.json({ success: true, message: "Book returned successfully!" });
                    }
                );
            }
        );
    });
});

/* ─────────────────────────────
   LOAN STATS
───────────────────────────── */
app.get("/loan-stats", (req, res) => {
    db.query("SELECT COUNT(*) AS total FROM loans WHERE status='Borrowed'", (err, r1) => {
        if (err) return res.json({ success: false, message: err.message });
        db.query("SELECT COUNT(*) AS total FROM loans WHERE status='Overdue'", (err, r2) => {
            if (err) return res.json({ success: false, message: err.message });
            db.query(
                "SELECT COUNT(*) AS total FROM loans WHERE status='Returned' AND DATE(return_date)=CURDATE()",
                (err, r3) => {
                    if (err) return res.json({ success: false, message: err.message });
                    res.json({
                        success: true,
                        data: { active: r1[0].total, overdue: r2[0].total, returnedToday: r3[0].total }
                    });
                }
            );
        });
    });
});

/* ─────────────────────────────
   GET ALL SUBSCRIPTIONS (history — all records)
   ⚠️ Must be defined BEFORE /subscriptions to avoid route conflict
───────────────────────────── */
app.get("/subscriptions-history", (req, res) => {
    db.query(
        `SELECT s.id, s.plan, s.start_date, s.end_date, s.status,
                u.name AS student_name, u.email AS student_email
         FROM subscriptions s
         JOIN users u ON u.id = s.student_id
         ORDER BY s.id DESC`,
        (err, result) => {
            if (err) {
                console.log("GET /subscriptions-history error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, data: result });
        }
    );
});

/* ─────────────────────────────
   GET ALL SUBSCRIPTIONS (active only)
───────────────────────────── */
app.get("/subscriptions", (req, res) => {
    db.query(
        `SELECT s.id, s.plan, s.start_date, s.end_date, s.status,
                u.name AS student_name, u.email AS student_email
         FROM subscriptions s
         JOIN users u ON u.id = s.student_id
         WHERE s.status = 'Active'
         ORDER BY s.id DESC`,
        (err, result) => {
            if (err) {
                console.log("GET /subscriptions error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, data: result });
        }
    );
});

/* ─────────────────────────────
   ASSIGN SUBSCRIPTION
───────────────────────────── */
app.post("/assign-subscription", (req, res) => {
    const { studentId, plan, startDate, endDate, price } = req.body;
    if (!studentId || !plan || !startDate || !endDate)
        return res.json({ success: false, message: "All fields required" });

    // Expire any existing active subscriptions for this student
    db.query(
        "UPDATE subscriptions SET status='Expired' WHERE student_id=? AND status='Active'",
        [studentId],
        (err) => {
            if (err) {
                console.log("Expire sub error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            db.query(
                `INSERT INTO subscriptions (student_id, plan, start_date, end_date, status, price)
                 VALUES (?, ?, ?, ?, 'Active', ?)`,
                [studentId, plan, startDate, endDate, price || 0],
                (err2) => {
                    if (err2) {
                        // Fallback if price column doesn't exist yet
                        db.query(
                            `INSERT INTO subscriptions (student_id, plan, start_date, end_date, status)
                             VALUES (?, ?, ?, ?, 'Active')`,
                            [studentId, plan, startDate, endDate],
                            (err3) => {
                                if (err3) return res.json({ success: false, message: err3.message });
                                res.json({ success: true, message: "Subscription assigned!" });
                            }
                        );
                    } else {
                        res.json({ success: true, message: "Subscription assigned!" });
                    }
                }
            );
        }
    );
});

/* ─────────────────────────────
   REVOKE / DELETE SUBSCRIPTION
───────────────────────────── */
app.delete("/subscription/:id", (req, res) => {
    db.query(
        "UPDATE subscriptions SET status='Expired' WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) {
                console.log("Revoke sub error:", err.message);
                return res.json({ success: false, message: err.message });
            }
            res.json({ success: true, message: "Subscription revoked!" });
        }
    );
});



/* ─────────────────────────────
   CHANGE PASSWORD (Admin + Student — generic)
───────────────────────────── */
app.post("/change-password", (req, res) => {
    console.log("change-password body:", req.body);
    const identifier  = (req.body.identifier  || '').trim();
    const userId      = req.body.userId        || null;
    const oldPassword = (req.body.oldPassword  || '').trim();
    const newPassword = (req.body.newPassword  || '').trim();

    if (!oldPassword) return res.json({ success: false, message: "Current password is required" });
    if (!newPassword) return res.json({ success: false, message: "New password is required" });
    if (!identifier && !userId) return res.json({ success: false, message: "Email or username is required" });

    const sql    = identifier
        ? "SELECT id FROM users WHERE (email = ? OR username = ?) AND password = ?"
        : "SELECT id FROM users WHERE id = ? AND password = ?";
    const params = identifier
        ? [identifier, identifier, oldPassword]
        : [userId, oldPassword];

    db.query(sql, params, (err, rows) => {
        if (err) { console.log("change-password DB error:", err.message); return res.json({ success: false, message: "DB error: " + err.message }); }
        if (!rows.length)
            return res.json({ success: false, message: "Current password is incorrect" });

        db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [newPassword, rows[0].id],
            (err2) => {
                if (err2) return res.json({ success: false, message: err2.message });
                console.log("Password updated for user id:", rows[0].id);
                res.json({ success: true, message: "Password updated successfully!" });
            }
        );
    });
});

/* ─────────────────────────────
   STUDENT CHANGE PASSWORD
───────────────────────────── */
app.post("/student-change-password", (req, res) => {
    const { studentId, oldPassword, newPassword } = req.body;
    if (!studentId || !oldPassword || !newPassword)
        return res.json({ success: false, message: "All fields are required" });

    // Verify current password first
    db.query(
        "SELECT id FROM users WHERE id = ? AND password = ? AND role = 'student'",
        [studentId, oldPassword],
        (err, rows) => {
            if (err) return res.json({ success: false, message: "DB error" });
            if (!rows.length)
                return res.json({ success: false, message: "Current password is incorrect" });

            // Update to new password
            db.query(
                "UPDATE users SET password = ? WHERE id = ?",
                [newPassword, studentId],
                (err2) => {
                    if (err2) return res.json({ success: false, message: err2.message });
                    res.json({ success: true, message: "Password updated successfully!" });
                }
            );
        }
    );
});

/* ─────────────────────────────
   FORGOT PASSWORD — Send OTP
───────────────────────────── */
app.post("/forgot-password", (req, res) => {
    const { email } = req.body;
    if (!email) return res.json({ success: false, message: "Email is required" });

    db.query(
        "SELECT name, email FROM users WHERE email = ?",
        [email],
        async (err, rows) => {
            if (err) return res.json({ success: false, message: "DB error" });
            if (!rows.length)
                return res.json({ success: false, message: "No account found with this email" });

            const user = rows[0];
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            otpStore[email] = { otp, name: user.name, expiresAt: Date.now() + 10 * 60 * 1000 };

            try {
                await sendOtpEmail({ name: user.name, email, otp });
                res.json({ success: true, message: "OTP sent to your email!" });
            } catch (e) {
                console.log("OTP email error:", e.message);
                res.json({ success: false, message: "Failed to send OTP. Check mailer config." });
            }
        }
    );
});

/* ─────────────────────────────
   RESET PASSWORD — Verify OTP & Update Password
───────────────────────────── */
app.post("/reset-password", (req, res) => {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword)
        return res.json({ success: false, message: "Email, OTP and new password are required" });

    const record = otpStore[email];
    if (!record)
        return res.json({ success: false, message: "No OTP requested for this email. Please request again." });

    if (Date.now() > record.expiresAt) {
        delete otpStore[email];
        return res.json({ success: false, message: "OTP has expired. Please request a new one." });
    }

    if (record.otp !== otp)
        return res.json({ success: false, message: "Invalid OTP. Please check and try again." });

    db.query(
        "UPDATE users SET password = ? WHERE email = ?",
        [newPassword, email],
        (err) => {
            if (err) return res.json({ success: false, message: "DB error: " + err.message });
            delete otpStore[email];
            res.json({ success: true, message: "Password reset successfully!" });
        }
    );
});

/* ─────────────────────────────
   START SERVER
───────────────────────────── */
app.listen(3000, () => {
    console.log("Server → http://localhost:3000 🚀");
});
/* ─────────────────────────────
   DAILY CRON — Overdue & Subscription Expiry Alerts
   Runs every day at server startup and every 24 hours
───────────────────────────── */
function runDailyAlerts() {
    console.log('Running daily email alerts...');

    // 1. Find overdue loans, mark them, send emails
    db.query(
        `SELECT l.id, l.due_date,
                u.name, u.email,
                b.name AS book_name,
                DATEDIFF(CURDATE(), l.due_date) AS days_overdue
         FROM loans l
         JOIN users u ON u.id = l.student_id
         JOIN books b ON b.id = l.book_id
         WHERE l.status = 'Borrowed' AND l.due_date < CURDATE()`,
        (err, overdueLoans) => {
            if (err) return console.log('Overdue query error:', err.message);
            overdueLoans.forEach(loan => {
                db.query("UPDATE loans SET status='Overdue' WHERE id=?", [loan.id]);
                sendOverdueEmail({
                    name: loan.name,
                    email: loan.email,
                    bookName: loan.book_name,
                    dueDate: new Date(loan.due_date).toLocaleDateString('en-IN'),
                    daysOverdue: loan.days_overdue
                }).catch(e => console.log('Overdue email error:', e.message));
            });
            if (overdueLoans.length) console.log('Sent ' + overdueLoans.length + ' overdue alert(s)');
        }
    );

    // 2. Warn students whose subscription expires in 0-3 days
    db.query(
        `SELECT s.plan, s.end_date,
                u.name, u.email,
                DATEDIFF(s.end_date, CURDATE()) AS days_left
         FROM subscriptions s
         JOIN users u ON u.id = s.student_id
         WHERE s.status = 'Active'
           AND DATEDIFF(s.end_date, CURDATE()) BETWEEN 0 AND 3`,
        (err, expiringSubs) => {
            if (err) return console.log('Subscription expiry query error:', err.message);
            expiringSubs.forEach(sub => {
                sendSubscriptionExpiryEmail({
                    name: sub.name,
                    email: sub.email,
                    plan: sub.plan,
                    endDate: new Date(sub.end_date).toLocaleDateString('en-IN'),
                    daysLeft: sub.days_left
                }).catch(e => console.log('Subscription expiry email error:', e.message));
            });
            if (expiringSubs.length) console.log('Sent ' + expiringSubs.length + ' subscription expiry warning(s)');
        }
    );

    // 3. Auto-expire subscriptions past end_date
    db.query(
        "UPDATE subscriptions SET status='Expired' WHERE status='Active' AND end_date < CURDATE()",
        (err) => { if (err) console.log('Auto-expire error:', err.message); }
    );
}

// Run once on startup then every 24 hours
runDailyAlerts();
setInterval(runDailyAlerts, 24 * 60 * 60 * 1000);