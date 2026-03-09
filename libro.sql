-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 09, 2026 at 09:08 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `libro`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `books`
--

CREATE TABLE `books` (
  `id` int(11) NOT NULL,
  `title` varchar(500) NOT NULL,
  `author` varchar(255) NOT NULL,
  `isbn` varchar(50) NOT NULL,
  `section` varchar(100) NOT NULL,
  `category` varchar(100) NOT NULL,
  `library_branch` varchar(100) DEFAULT NULL,
  `shelf_location` varchar(100) DEFAULT NULL,
  `copy_id` varchar(50) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'available',
  `format` varchar(50) DEFAULT 'physical',
  `total_copies` int(11) DEFAULT 1,
  `available_copies` int(11) DEFAULT 1,
  `price` decimal(10,2) DEFAULT 0.00,
  `currency` varchar(10) DEFAULT 'USD',
  `description` text DEFAULT NULL,
  `language` varchar(50) DEFAULT 'English',
  `publication_year` int(11) DEFAULT NULL,
  `publisher` varchar(255) DEFAULT NULL,
  `keywords` text DEFAULT NULL,
  `cover_image` text DEFAULT NULL,
  `pdf_file_path` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `books`
--

INSERT INTO `books` (`id`, `title`, `author`, `isbn`, `section`, `category`, `library_branch`, `shelf_location`, `copy_id`, `status`, `format`, `total_copies`, `available_copies`, `price`, `currency`, `description`, `language`, `publication_year`, `publisher`, `keywords`, `cover_image`, `pdf_file_path`, `created_at`, `updated_at`) VALUES
(1, 'Debug Book 1766582696986', 'Debug Author', '978-DEBUG-72221', 'technology', 'programming', NULL, NULL, NULL, 'available', 'physical', 1, 1, 10.00, 'USD', NULL, 'English', 2025, NULL, '[]', NULL, NULL, '2025-12-24 13:24:57', '2025-12-24 13:24:57'),
(2, 'Suleiman Alnaham', 'Suleiman Alnaham', '12345678', 'academic', 'medicine', 'Main Library', 'b4', 'h6', 'available', 'digital', 1, 1, 30.00, 'USD', 'ddd', 'English', 2025, 'Unknown', '[\"ddd\"]', '/uploads/books/608d0870-9ad9-488c-aacf-a3356bb15cb9.jpg', '/uploads/books/28f54e49-ab0e-4e48-9810-484a5368fdce.pdf', '2025-12-24 13:26:50', '2025-12-24 13:26:51'),
(3, ' 22SA12A291 ', ' 22SA12A291 ', ' 22SA12A291 ', 'academic', 'engineering', 'Main Library', 'Pending', '', 'available', 'physical', 1, 1, 20.00, 'USD', 'the books time', 'English', 2025, 'Unknown', '[\"dave\"]', '/uploads/books/4dc1e248-1ad1-4951-95aa-9c41756a826e.png', '/uploads/books/cf6238a9-f181-4375-949d-7d79bd84d26e.pdf', '2025-12-24 13:58:21', '2025-12-24 13:58:22'),
(4, 'ddd', 'ddd', '4444555', 'academic', 'engineering', 'Main Library', 'b4', 'da', 'reserved', 'digital', 1, 1, 0.00, 'USD', '', 'English', 2025, 'Unknown', '[]', '/uploads/books/900bc0bb-2afb-4055-8358-eac16245df57.png', '/uploads/books/35acb74e-0b19-40c1-9a3a-321b93c9a9f0.pdf', '2025-12-24 14:08:04', '2025-12-24 14:08:05'),
(5, 'dabger zone', 'suli', '123453567', 'academic', 'business', 'Main Library', 'b4', '2', 'available', 'digital', 1, 1, 0.00, 'USD', '', 'English', 2025, 'Unknown', '[]', '/uploads/books/dcd847cc-dc00-49fc-83cc-d0df25675251.jpg', '/uploads/books/690b2a94-b697-4264-b5c8-0cd88d1e4ca9.pdf', '2025-12-24 14:22:34', '2025-12-24 14:22:35'),
(6, 'dafdfdf', 'ddfdf', '1234567809', 'novels', 'fiction', 'Main Library', 'b4', '2', 'available', 'physical', 1, 1, 0.00, 'USD', '', 'English', 2025, 'Unknown', '[]', '/uploads/books/38a2051f-0a60-4394-8908-cd3f234ab898.png', '/uploads/books/cea31157-6b44-4331-89ec-fecfdb7c47bf.pdf', '2025-12-24 14:42:53', '2025-12-24 14:42:54'),
(7, 'dafdfdf09', 'ddfdf', '123456780909', 'novels', 'fiction', 'Main Library', 'b4', '6', 'reserved', 'physical', 1, 1, 0.00, 'USD', '', 'English', 2025, 'Unknown', '[]', '/uploads/books/38a2051f-0a60-4394-8908-cd3f234ab898.png', NULL, '2025-12-24 14:44:23', '2025-12-24 18:03:27'),
(8, 'danger zone ', 'danger', '35q34465635', 'religious', 'islamic', 'Main Library', 'j7', 'l9', 'available', 'physical', 1, -1, 0.00, 'USD', 'this is the danger zone man', 'English', 2025, 'Unknown', '[\"danger\"]', '/uploads/books/9cda50c5-8bdf-47a0-97b2-5540ea2b3f56.jpg', '/uploads/books/86063602-82c5-4f77-b4e0-1f0d94b480fe.pdf', '2025-12-24 15:25:03', '2025-12-24 18:58:09');

-- --------------------------------------------------------

--
-- Table structure for table `borrow_requests`
--

CREATE TABLE `borrow_requests` (
  `id` int(11) NOT NULL,
  `request_id` varchar(50) NOT NULL,
  `user_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `request_type` enum('borrow','reservation','return','extension') NOT NULL,
  `request_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `due_date` date DEFAULT NULL,
  `return_date` date DEFAULT NULL,
  `status` enum('pending','approved','rejected','completed','cancelled') NOT NULL DEFAULT 'pending',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `borrow_requests`
--

INSERT INTO `borrow_requests` (`id`, `request_id`, `user_id`, `book_id`, `request_type`, `request_date`, `due_date`, `return_date`, `status`, `admin_notes`, `created_at`, `updated_at`) VALUES
(1, 'REQ17664899642071', 1, 1, 'borrow', '2025-12-23 11:39:24', '2026-01-06', '2025-12-24', 'completed', NULL, '2025-12-23 11:39:24', '2025-12-24 04:28:14'),
(2, 'REQ17664899642082', 1, 2, 'borrow', '2025-12-23 11:39:24', '2025-12-30', '2025-12-24', 'completed', NULL, '2025-12-23 11:39:24', '2025-12-24 04:28:00'),
(3, 'REQ-TEST-1766569402005', 1, 2, 'borrow', '2025-12-24 09:43:22', NULL, '2025-12-24', 'completed', NULL, '2025-12-24 09:43:22', '2025-12-24 10:55:27'),
(4, 'REQ-1766569431895-IND2FF', 1, 2, 'borrow', '2025-12-24 09:43:51', '2026-01-08', '2025-12-24', 'completed', NULL, '2025-12-24 09:43:51', '2025-12-24 10:55:25'),
(5, 'REQ-1766569482708-QMTFKV', 1, 5, 'borrow', '2025-12-24 09:44:42', '2026-01-07', '2025-12-24', 'completed', NULL, '2025-12-24 09:44:42', '2025-12-24 10:55:23'),
(6, 'REQ-1766570056952-IZP16', 1, 5, 'borrow', '2025-12-24 09:54:16', '2026-01-07', '2025-12-24', 'completed', NULL, '2025-12-24 09:54:16', '2025-12-24 10:55:22'),
(7, 'REQ-1766570284557-WXW5X8', 1, 5, 'borrow', '2025-12-24 09:58:04', '2026-01-07', '2025-12-24', 'completed', NULL, '2025-12-24 09:58:04', '2025-12-24 10:55:20'),
(8, 'REQ-1766570471195-QPG4NQ', 1, 3, 'borrow', '2025-12-24 10:01:11', '2026-01-07', '2025-12-24', 'completed', NULL, '2025-12-24 10:01:11', '2025-12-24 10:01:58'),
(9, 'REQ-1766570592715-NENCB', 1, 5, 'borrow', '2025-12-24 10:03:12', '2026-01-08', '2025-12-24', 'completed', NULL, '2025-12-24 10:03:12', '2025-12-24 10:55:19'),
(11, 'REQ-1766571303686-TD0J2', 1, 5, 'borrow', '2025-12-24 10:15:03', '2026-01-07', '2025-12-24', 'completed', NULL, '2025-12-24 10:15:03', '2025-12-24 10:36:18'),
(13, 'REQ-TEST-1766572416561', 1, 1, 'borrow', '2025-12-24 10:33:36', NULL, NULL, 'cancelled', NULL, '2025-12-24 10:33:36', '2025-12-24 10:33:36'),
(16, 'REQ-1766573384404-7J979J', 1, 3, 'borrow', '2025-12-24 10:49:44', '2026-01-07', '2025-12-24', 'completed', NULL, '2025-12-24 10:49:44', '2025-12-24 10:51:04'),
(17, 'REQ-1766573767519-JU237S', 1, 3, 'borrow', '2025-12-24 10:56:07', '2026-01-08', '2025-12-24', 'completed', NULL, '2025-12-24 10:56:07', '2025-12-24 10:57:06'),
(18, 'REQ-1766583210000-2PZXOZ', 1, 1, 'borrow', '2025-12-24 13:33:30', '2026-01-07', NULL, 'pending', NULL, '2025-12-24 13:33:30', '2025-12-24 13:33:30'),
(19, 'REQ-1766585360193-6OW97S', 1, 3, 'borrow', '2025-12-24 14:09:20', '2026-01-07', NULL, 'pending', NULL, '2025-12-24 14:09:20', '2025-12-24 14:09:20'),
(20, 'REQ-1766589971215-CQN5Y', 1, 8, 'borrow', '2025-12-24 15:26:11', '2026-01-08', NULL, 'approved', NULL, '2025-12-24 15:26:11', '2025-12-24 18:58:09'),
(21, 'REQ-1766602431041-2CTB8', 11, 8, 'borrow', '2025-12-24 18:53:51', '2026-01-24', NULL, 'approved', NULL, '2025-12-24 18:53:51', '2025-12-24 18:58:04');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `section_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `issues`
--

CREATE TABLE `issues` (
  `id` int(11) NOT NULL,
  `issue_type` enum('overdue','lost_book','suspended_member','sync_error') NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `book_id` int(11) DEFAULT NULL,
  `request_id` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `severity` enum('low','medium','high') DEFAULT 'medium',
  `status` enum('open','resolved') DEFAULT 'open',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `resolved_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `issues`
--

INSERT INTO `issues` (`id`, `issue_type`, `user_id`, `book_id`, `request_id`, `description`, `severity`, `status`, `created_at`, `resolved_at`) VALUES
(1, 'overdue', 1, 1, NULL, 'Book overdue by 5 days', 'medium', 'open', '2025-12-23 11:39:24', NULL),
(2, 'suspended_member', 1, NULL, NULL, 'Member account suspended due to policy violation', 'high', 'open', '2025-12-23 11:39:24', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `members`
--

CREATE TABLE `members` (
  `id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `username` varchar(100) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` enum('Admin','Librarian','Member','Guest') DEFAULT 'Member',
  `status` enum('Active','Suspended') DEFAULT 'Active',
  `member_id` varchar(50) DEFAULT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `member_id` int(11) DEFAULT NULL,
  `title` varchar(150) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `payment_id` varchar(50) NOT NULL,
  `user_id` int(11) NOT NULL,
  `book_id` int(11) DEFAULT NULL,
  `payment_type` enum('book_purchase','borrowing_fee','late_fee','membership_fee','reservation_fee') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) DEFAULT 'USD',
  `payment_method` enum('cash','credit_card','paypal','bank_transfer') NOT NULL,
  `payment_status` enum('paid','pending','failed','refunded') DEFAULT 'pending',
  `transaction_reference` varchar(255) DEFAULT NULL,
  `card_last_four` varchar(4) DEFAULT NULL,
  `billing_address` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`billing_address`)),
  `payment_description` text DEFAULT NULL,
  `admin_notes` text DEFAULT NULL,
  `is_offline` tinyint(1) DEFAULT 0,
  `sync_status` enum('synced','pending_sync','sync_failed') DEFAULT 'synced',
  `synced_at` timestamp NULL DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `refunded_at` timestamp NULL DEFAULT NULL,
  `refund_reason` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `payment_id`, `user_id`, `book_id`, `payment_type`, `amount`, `currency`, `payment_method`, `payment_status`, `transaction_reference`, `card_last_four`, `billing_address`, `payment_description`, `admin_notes`, `is_offline`, `sync_status`, `synced_at`, `created_by`, `created_at`, `updated_at`, `refunded_at`, `refund_reason`) VALUES
(1, 'PAY-20251224-7MKB1E', 1, 1, 'book_purchase', 12.99, 'USD', 'credit_card', 'paid', 'TXN-1766568900479-QSXTPD', '3456', '{\"street\":\"123 Main St\",\"city\":\"Test City\",\"zip\":\"12345\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 09:35:00', '2025-12-24 09:35:00', NULL, NULL),
(2, 'PAY-20251224-0LK8ZH', 1, 1, 'book_purchase', 12.99, 'USD', 'credit_card', 'paid', 'TXN-1766568955223-SP18FP', '6789', '{\"street\":\"asdaf\",\"city\":\"adasf\",\"zip\":\"1234567\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 09:35:55', '2025-12-24 09:35:55', NULL, NULL),
(3, 'PAY-20251224-7C7ESX', 1, 2, 'book_purchase', 30.00, 'USD', 'credit_card', 'paid', 'TXN-1766584025269-NJ48YH', '4444', '{\"street\":\"ddd\",\"city\":\"dd\",\"zip\":\"223444\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 13:47:05', '2025-12-24 13:47:05', NULL, NULL),
(4, 'PAY-20251224-CWP66Y', 1, 2, 'book_purchase', 30.00, 'USD', 'credit_card', 'paid', 'TXN-1766584302792-91UMR', '5678', '{\"street\":\"dooms\",\"city\":\"dd\",\"zip\":\"223444\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 13:51:42', '2025-12-24 13:51:42', NULL, NULL),
(5, 'PAY-20251224-2H65Z4', 1, 2, 'book_purchase', 30.00, 'USD', 'credit_card', 'paid', 'TXN-1766584522014-CW7FLF', '4567', '{\"street\":\"dooms\",\"city\":\"dd\",\"zip\":\"223444\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 13:55:22', '2025-12-24 13:55:22', NULL, NULL),
(6, 'PAY-20251224-V9H3AE', 1, 2, 'book_purchase', 30.00, 'USD', 'credit_card', 'paid', 'TXN-1766585437439-7GARJN', '5452', '{\"street\":\"dooms\",\"city\":\"dd\",\"zip\":\"223444\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 14:10:37', '2025-12-24 14:10:37', NULL, NULL),
(7, 'PAY-20251224-LQMTS7', 11, 2, 'book_purchase', 30.00, 'USD', 'credit_card', 'paid', 'TXN-1766602542163-DZV2PS', '9876', '{\"street\":\"agussetiawan@gmail.com\",\"city\":\"Purbalingga\",\"zip\":\"53352\"}', NULL, NULL, 0, 'synced', NULL, NULL, '2025-12-24 18:55:42', '2025-12-24 18:55:42', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `payment_audit_log`
--

CREATE TABLE `payment_audit_log` (
  `id` int(11) NOT NULL,
  `payment_id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL,
  `action` varchar(50) NOT NULL,
  `old_value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`old_value`)),
  `new_value` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`new_value`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `requests`
--

CREATE TABLE `requests` (
  `id` int(11) NOT NULL,
  `member_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `request_type` enum('Borrow','Reservation','Return','Extension') NOT NULL,
  `status` enum('Pending','Approved','Rejected','Completed') DEFAULT 'Pending',
  `request_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `due_date` date DEFAULT NULL,
  `admin_notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sections`
--

CREATE TABLE `sections` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `member_id` varchar(50) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `username` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `profile_image` text DEFAULT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `department` varchar(255) DEFAULT NULL,
  `membership_type` varchar(100) DEFAULT 'Standard',
  `account_status` enum('active','suspended') DEFAULT 'active',
  `borrowed_books_count` int(11) DEFAULT 0,
  `status` enum('active','suspended') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `last_login` timestamp NULL DEFAULT NULL,
  `last_action` varchar(255) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `member_id`, `name`, `full_name`, `email`, `username`, `phone`, `password`, `profile_image`, `role`, `department`, `membership_type`, `account_status`, `borrowed_books_count`, `status`, `created_at`, `last_login`, `last_action`, `updated_at`) VALUES
(1, 'MEM000001', 'Test User', '', 'verify_complete@example.com', NULL, NULL, '$2b$10$IFHxsOkOcmse9o5Ya2yLZOpUxlKjr6109n6TqSwPtmCYXLPOmYVc2', '/uploads/profiles/228c8bf0-8313-434b-84e2-170855165d6d.png', 'user', NULL, 'Standard', 'active', 0, 'active', '2025-12-23 11:24:25', NULL, NULL, '2025-12-24 18:58:09'),
(2, 'MEM000002', 'danger', '', 'danger@example.com', NULL, NULL, '$2b$10$wAQBXNH1hP/eLjU15u5/PubFrCyZzcfmq0EX2uVDHQU/OXvoiymBO', NULL, 'admin', NULL, 'Standard', 'active', 0, 'active', '2025-12-23 11:28:58', NULL, NULL, '2025-12-23 11:37:24'),
(3, NULL, 'Admin User', '', 'admin@example.com', NULL, NULL, '$2b$10$JRYmSM3q/LeAASV5DHenbOghuByW820VTy8bXQthsp/bvw1nwDWYe', NULL, 'admin', NULL, 'Standard', 'active', 0, 'active', '2025-12-23 12:54:37', NULL, NULL, '2025-12-23 12:54:37'),
(4, NULL, 'Admin', '', 'admin2@example.com', NULL, NULL, '$2b$10$1560xG6gvurjeBgu0DS1z.9encc3rBfJ3aejMEqAK8UnOFN0Cj3uy', NULL, 'admin', NULL, 'Standard', 'active', 0, 'active', '2025-12-23 13:33:18', NULL, NULL, '2025-12-23 13:33:18'),
(5, NULL, 'Test User', '', 'test@example.com', NULL, NULL, '$2y$10$8Pvq5zX1ooG5vtcXoMqc5ubzbCtE52pFYNJ2sEtKIEKx5O3YsHgvm', NULL, 'user', NULL, 'Standard', 'active', 0, 'active', '2025-12-24 04:53:01', NULL, NULL, '2025-12-24 18:39:31'),
(6, NULL, 'Test User', '', 'testuser@example.com', NULL, NULL, '$2b$10$RrDlxGalPn7J0clGjv9oIurUxAd8zNfootnTo.KVQ19BA9vU1Doza', NULL, 'user', NULL, 'Standard', 'active', 0, 'active', '2025-12-24 06:17:00', NULL, NULL, '2025-12-24 06:17:00'),
(7, NULL, 'Demo User', '', 'demo@example.com', NULL, NULL, '$2b$10$MzEZVc.lyJarGly3jOW.UOZrpb4i6TSElI7RN0qXJJjxLM9Nzt4bO', NULL, 'user', NULL, 'Standard', 'active', 0, 'active', '2025-12-24 06:27:32', NULL, NULL, '2025-12-24 06:27:32'),
(8, NULL, 'dooms', '', 'dooms@ofular.com', NULL, NULL, '$2b$10$hyibSYApGEezRZRT3bm8/emI27z.x7.WXALMAsrjJPWVJRw2tJ8i2', NULL, 'admin', NULL, 'Standard', 'active', 0, 'active', '2025-12-24 07:18:52', NULL, NULL, '2025-12-24 07:18:52'),
(9, NULL, 'ddom', '', 'jinage8907@roratu.com', NULL, NULL, '$2b$10$L4bMCBos/x0VCK0YGJWpJ.DuZ7RSN6HVFd1MwevQkS/HQwEJgZiuq', NULL, 'user', NULL, 'Standard', 'active', 0, 'active', '2025-12-24 07:19:33', NULL, NULL, '2025-12-24 07:19:33'),
(11, NULL, 'Agus Setiawan', '', 'agussetiawan@gmail.com', NULL, NULL, '$2b$10$Ysqf1nFlRYC5jjMFj4pkEePshJVMFLdXyleB0BlDOWd6NGw3VAMpi', NULL, 'user', NULL, 'Standard', 'active', 1, 'active', '2025-12-24 18:52:13', NULL, NULL, '2025-12-24 18:58:04'),
(12, NULL, 'Asep Udin', '', 'asep@gmail.com', NULL, NULL, '$2b$10$5g7YWWJC.hGA9ZXcW2fB/eXZExLiduAiX3iZlPH2arbcatTktNSzG', NULL, 'admin', NULL, 'Standard', 'active', 0, 'active', '2025-12-24 18:57:10', NULL, NULL, '2025-12-24 18:57:10');

-- --------------------------------------------------------

--
-- Table structure for table `user_loans`
--

CREATE TABLE `user_loans` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `book_id` int(11) NOT NULL,
  `pickup_date` date DEFAULT NULL,
  `duration_days` int(11) DEFAULT 14,
  `status` enum('requested','active','returned','overdue','lost','damaged','cancelled') NOT NULL DEFAULT 'requested',
  `request_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `approved_date` timestamp NULL DEFAULT NULL,
  `return_date` timestamp NULL DEFAULT NULL,
  `return_requested` tinyint(1) DEFAULT 0,
  `notes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_loans`
--

INSERT INTO `user_loans` (`id`, `user_id`, `book_id`, `pickup_date`, `duration_days`, `status`, `request_date`, `approved_date`, `return_date`, `return_requested`, `notes`) VALUES
(17, 1, 1, '2025-12-24', 14, '', '2025-12-24 10:54:19', NULL, NULL, 0, NULL),
(19, 1, 1, '2025-12-24', 14, 'active', '2025-12-24 10:54:19', NULL, NULL, 0, NULL),
(20, 1, 3, '2025-12-25', 14, 'returned', '2025-12-24 10:56:07', '2025-12-24 10:56:33', '2025-12-23 17:00:00', 0, NULL),
(21, 1, 1, '2025-12-24', 14, 'requested', '2025-12-24 13:33:29', NULL, NULL, 0, NULL),
(22, 1, 3, '2025-12-24', 14, 'requested', '2025-12-24 14:09:20', NULL, NULL, 0, NULL),
(23, 1, 8, '2025-12-25', 14, 'active', '2025-12-24 15:26:11', '2025-12-24 18:58:09', NULL, 0, NULL),
(24, 11, 8, '2025-12-25', 30, 'active', '2025-12-24 18:53:51', '2025-12-24 18:58:04', NULL, 0, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `books`
--
ALTER TABLE `books`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `isbn` (`isbn`);

--
-- Indexes for table `borrow_requests`
--
ALTER TABLE `borrow_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `request_id` (`request_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `book_id` (`book_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD KEY `section_id` (`section_id`);

--
-- Indexes for table `issues`
--
ALTER TABLE `issues`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `book_id` (`book_id`),
  ADD KEY `request_id` (`request_id`);

--
-- Indexes for table `members`
--
ALTER TABLE `members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `member_id` (`member_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `member_id` (`member_id`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `payment_id` (`payment_id`),
  ADD KEY `book_id` (`book_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_payment_status` (`payment_status`),
  ADD KEY `idx_payment_type` (`payment_type`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `idx_payment_method` (`payment_method`);

--
-- Indexes for table `payment_audit_log`
--
ALTER TABLE `payment_audit_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_payment_id` (`payment_id`),
  ADD KEY `idx_admin_id` (`admin_id`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `requests`
--
ALTER TABLE `requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `member_id` (`member_id`),
  ADD KEY `book_id` (`book_id`);

--
-- Indexes for table `sections`
--
ALTER TABLE `sections`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `member_id` (`member_id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `user_loans`
--
ALTER TABLE `user_loans`
  ADD PRIMARY KEY (`id`),
  ADD KEY `book_id` (`book_id`),
  ADD KEY `idx_user_loans` (`user_id`),
  ADD KEY `idx_status` (`status`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `activity_logs`
--
ALTER TABLE `activity_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `books`
--
ALTER TABLE `books`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `borrow_requests`
--
ALTER TABLE `borrow_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `issues`
--
ALTER TABLE `issues`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `members`
--
ALTER TABLE `members`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `payment_audit_log`
--
ALTER TABLE `payment_audit_log`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `requests`
--
ALTER TABLE `requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sections`
--
ALTER TABLE `sections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `user_loans`
--
ALTER TABLE `user_loans`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `members` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `borrow_requests`
--
ALTER TABLE `borrow_requests`
  ADD CONSTRAINT `borrow_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `borrow_requests_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `issues`
--
ALTER TABLE `issues`
  ADD CONSTRAINT `issues_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `issues_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `issues_ibfk_3` FOREIGN KEY (`request_id`) REFERENCES `borrow_requests` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payments_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `payments_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `payment_audit_log`
--
ALTER TABLE `payment_audit_log`
  ADD CONSTRAINT `payment_audit_log_ibfk_1` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payment_audit_log_ibfk_2` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `requests`
--
ALTER TABLE `requests`
  ADD CONSTRAINT `requests_ibfk_1` FOREIGN KEY (`member_id`) REFERENCES `members` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `requests_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `user_loans`
--
ALTER TABLE `user_loans`
  ADD CONSTRAINT `user_loans_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_loans_ibfk_2` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
