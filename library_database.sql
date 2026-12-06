-- Library Management System
-- Database schema for local development / GitHub repository.
-- Import this file into MySQL to create the database and its tables.
--
-- SECURITY:
-- This file intentionally does not include personal user records or real login
-- credentials. Create your own local admin/student accounts after importing.
-- Do not commit passwords, Gmail App Passwords, or other secrets to GitHub.

CREATE DATABASE IF NOT EXISTS library;
USE library;

-- -----------------------------------------------------
-- Users: administrators and students
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    roll_no VARCHAR(50),
    course VARCHAR(100),
    year VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'student') DEFAULT 'student',
    status ENUM('Active', 'Expired') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- Books
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    barcode VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(100),
    publisher VARCHAR(100),
    isbn VARCHAR(50),
    copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    description TEXT,
    status ENUM('Available', 'On Loan', 'Overdue') DEFAULT 'Available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- Loans: connects a student/user to a book
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS loans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    book_id INT NOT NULL,
    borrow_date DATE DEFAULT (CURRENT_DATE),
    due_date DATE,
    return_date DATE,
    status ENUM('Borrowed', 'Returned', 'Overdue') DEFAULT 'Borrowed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_loans_student
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_loans_book
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Subscriptions
-- The original script's final ALTER statement changed Yearly to Annual.
-- This schema therefore uses Annual.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    plan ENUM('Monthly', 'Quarterly', 'Annual') NOT NULL DEFAULT 'Monthly',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('Active', 'Expired') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_subscriptions_student
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- Optional sample book records
-- These are demonstration records, not real library inventory.
-- Remove this INSERT block if you want an empty books table.
-- -----------------------------------------------------
INSERT INTO books
    (name, author, barcode, category, publisher, isbn, copies, available_copies, status)
VALUES
    ('Python Programming', 'Mark Lutz', 'BC-2024-001', 'Programming', 'OReilly', '978-0-596-15806-4', 3, 3, 'Available'),
    ('Data Structures & Algorithms', 'Thomas Cormen', 'BC-2024-002', 'Computer Science', 'MIT Press', '978-0-262-03384-8', 2, 1, 'On Loan'),
    ('Java: The Complete Reference', 'Herbert Schildt', 'BC-2024-003', 'Programming', 'McGraw Hill', '978-1-260-44022-5', 2, 2, 'Available'),
    ('Operating Systems', 'Silberschatz', 'BC-2024-004', 'Computer Science', 'Wiley', '978-1-118-06333-0', 1, 0, 'On Loan'),
    ('Database Management Systems', 'Ramakrishnan', 'BC-2024-005', 'Computer Science', 'McGraw Hill', '978-0-072-46535-5', 2, 2, 'Available'),
    ('Computer Networks', 'Tanenbaum', 'BC-2024-006', 'Networking', 'Pearson', '978-0-132-12695-3', 2, 2, 'Available');

-- No user/admin seed accounts are included.
-- Create local accounts using your application or add test users manually.
