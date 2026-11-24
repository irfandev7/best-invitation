import "server-only";
import { table } from "./sql";

/**
 * Database tables. `T` maps each table to the objects the app uses ([field, column?, type?];
 * the column defaults to the snake_case field name). `DDL` creates the tables on first run —
 * keep both in sync when adding a column.
 */
export const T = {
  settings: table("settings", [["name"], ["value", "", "json"]], "name"),
  categories: table("categories", [
    ["id"], ["slug"], ["name"], ["nameUr"], ["tagline"], ["taglineUr"], ["icon"], ["color"],
    ["active", "", "bool"], ["order", "sort_order", "num"], ["fields", "", "json"],
  ]),
  templates: table("templates", [
    ["id"], ["name"], ["style"], ["headingFont"], ["palette", "", "json"], ["price", "", "num"],
    ["featured", "", "bool"], ["active", "", "bool"], ["customerId", "", "opt"], ["requestId", "", "opt"],
    ["bgImage", "", "opt"], ["layout", "", "json"], ["position", "", "num"], ["createdAt", "", "date"],
  ]),
  customers: table("customers", [
    ["id"], ["name"], ["email", "", "optstr"], ["phone"], ["passwordHash"], ["googleId", "", "optstr"], ["avatar"],
    ["createdAt", "", "date"], ["lastLoginAt", "", "date"],
  ]),
  invitations: table("invitations", [
    ["id"], ["slug"], ["editToken"], ["templateId"], ["categoryId"], ["customerId", "", "opt"],
    ["ownerName"], ["ownerPhone"], ["data", "", "json"], ["price", "", "num"], ["paid", "", "bool"],
    ["status"], ["views", "", "num"], ["createdAt", "", "date"], ["updatedAt", "", "date"],
  ]),
  guests: table("invitation_guests", [
    ["id"], ["invitationId"], ["code"], ["name"], ["phone"], ["functionIds", "", "json"],
    ["maxPeople", "", "num"], ["openedAt", "", "date"], ["createdAt", "", "date"],
  ]),
  rsvps: table("invitation_rsvps", [
    ["id"], ["invitationId"], ["guestId", "", "opt"], ["name"], ["guests", "", "num"], ["attending", "", "bool"],
    ["message"], ["perFunction", "", "json"], ["at", "", "date"],
  ]),
  wishes: table("invitation_wishes", [["id"], ["invitationId"], ["name"], ["text"], ["approved", "", "bool"], ["at", "", "date"]]),
  requests: table("requests", [
    ["id"], ["customerId"], ["kind"], ["invitationSlug"], ["categoryId", "", "opt"], ["message"], ["status"],
    ["reply"], ["images", "", "json"], ["templateId", "", "opt"], ["createdAt", "", "date"], ["updatedAt", "", "date"],
  ]),
  reviews: table("reviews", [
    ["id"], ["name"], ["city"], ["event"], ["rating", "", "num"], ["text"], ["approved", "", "bool"],
    ["featured", "", "bool"], ["reply"], ["source"], ["customerId", "", "opt"], ["createdAt", "", "date"],
  ]),
  messages: table("messages", [
    ["id"], ["name"], ["email"], ["phone"], ["subject"], ["message"], ["status"], ["createdAt", "", "date"],
  ]),
  faqs: table("faqs", [
    ["id"], ["question"], ["questionUr"], ["answer"], ["answerUr"], ["active", "", "bool"],
    ["showOnHome", "", "bool"], ["order", "sort_order", "num"],
  ]),
  visitors: table("visitors", [
    ["id"], ["firstSeen", "", "date"], ["lastSeen", "", "date"], ["device"], ["browser"], ["os"], ["source"],
    ["landing"], ["name"], ["phone"], ["slugs", "", "json"], ["views", "", "num"], ["activeMs", "", "num"],
    ["sessions", "", "num"],
  ]),
  pageViews: table("page_views", [
    ["id"], ["vid", "visitor_id"], ["sid", "session_id"], ["path"], ["title"], ["at", "", "date"],
    ["lastPing", "", "date"], ["activeMs", "", "num"],
  ]),
};

const ID = "VARCHAR(64) COLLATE utf8mb4_bin";
const SLUG = "VARCHAR(100) COLLATE utf8mb4_bin";
const OPTIONS = "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

export const DDL = [
  `CREATE TABLE IF NOT EXISTS settings (
    name VARCHAR(40) NOT NULL PRIMARY KEY,
    value LONGTEXT NULL
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS categories (
    id ${SLUG} NOT NULL PRIMARY KEY,
    slug ${SLUG} NOT NULL,
    name VARCHAR(255) NOT NULL DEFAULT '',
    name_ur VARCHAR(255) NOT NULL DEFAULT '',
    tagline VARCHAR(1000) NOT NULL DEFAULT '',
    tagline_ur VARCHAR(1000) NOT NULL DEFAULT '',
    icon VARCHAR(32) NOT NULL DEFAULT '',
    color VARCHAR(16) NOT NULL DEFAULT '',
    active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 99,
    fields LONGTEXT NULL,
    UNIQUE KEY uq_categories_slug (slug)
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS customers (
    id ${ID} NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL DEFAULT '',
    email VARCHAR(190) NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    password_hash VARCHAR(255) NOT NULL DEFAULT '',
    google_id VARCHAR(64) COLLATE utf8mb4_bin NULL,
    avatar TEXT NULL,
    created_at DATETIME(3) NOT NULL,
    last_login_at DATETIME(3) NOT NULL,
    UNIQUE KEY uq_customers_email (email),
    UNIQUE KEY uq_customers_google (google_id)
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS templates (
    id ${ID} NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL DEFAULT '',
    style VARCHAR(40) NOT NULL DEFAULT '',
    heading_font VARCHAR(40) NOT NULL DEFAULT '',
    palette LONGTEXT NULL,
    price INT NOT NULL DEFAULT 0,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1,
    customer_id ${ID} NULL COMMENT 'private custom design: only this customer sees it',
    request_id ${ID} NULL,
    bg_image LONGTEXT NULL,
    layout LONGTEXT NULL,
    position INT NOT NULL DEFAULT 0 COMMENT 'listing order (new designs first)',
    created_at DATETIME(3) NOT NULL,
    KEY idx_templates_customer (customer_id),
    KEY idx_templates_position (position)
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS template_categories (
    template_id ${ID} NOT NULL,
    category_id ${SLUG} NOT NULL,
    position SMALLINT NOT NULL DEFAULT 0,
    PRIMARY KEY (template_id, category_id),
    KEY idx_template_categories_category (category_id),
    CONSTRAINT fk_template_categories_template FOREIGN KEY (template_id) REFERENCES templates (id) ON DELETE CASCADE,
    CONSTRAINT fk_template_categories_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS invitations (
    id ${ID} NOT NULL PRIMARY KEY,
    slug ${SLUG} NOT NULL,
    edit_token VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
    template_id ${ID} NOT NULL,
    category_id ${SLUG} NOT NULL,
    customer_id ${ID} NULL,
    owner_name VARCHAR(255) NOT NULL DEFAULT '',
    owner_phone VARCHAR(40) NOT NULL DEFAULT '',
    data LONGTEXT NULL COMMENT 'card details (JSON)',
    price INT NOT NULL DEFAULT 0,
    paid TINYINT(1) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    views INT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL,
    UNIQUE KEY uq_invitations_slug (slug),
    KEY idx_invitations_customer (customer_id),
    KEY idx_invitations_template (template_id),
    KEY idx_invitations_category (category_id),
    KEY idx_invitations_created (created_at),
    CONSTRAINT fk_invitations_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE SET NULL
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS invitation_guests (
    id ${ID} NOT NULL PRIMARY KEY,
    seq BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    invitation_id ${ID} NOT NULL,
    code VARCHAR(20) COLLATE utf8mb4_bin NOT NULL,
    name VARCHAR(255) NOT NULL DEFAULT '',
    phone VARCHAR(40) NOT NULL DEFAULT '',
    function_ids LONGTEXT NULL,
    max_people SMALLINT NOT NULL DEFAULT 0,
    opened_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL,
    UNIQUE KEY uq_invitation_guests_code (invitation_id, code),
    CONSTRAINT fk_invitation_guests_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS invitation_rsvps (
    id ${ID} NOT NULL PRIMARY KEY,
    seq BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    invitation_id ${ID} NOT NULL,
    guest_id ${ID} NULL,
    name VARCHAR(255) NOT NULL DEFAULT '',
    guests SMALLINT NOT NULL DEFAULT 0,
    attending TINYINT(1) NOT NULL DEFAULT 0,
    message VARCHAR(1000) NOT NULL DEFAULT '',
    per_function LONGTEXT NULL,
    at DATETIME(3) NOT NULL,
    KEY idx_invitation_rsvps_invitation (invitation_id),
    CONSTRAINT fk_invitation_rsvps_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS invitation_wishes (
    id ${ID} NOT NULL PRIMARY KEY,
    seq BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
    invitation_id ${ID} NOT NULL,
    name VARCHAR(255) NOT NULL DEFAULT '',
    text VARCHAR(2000) NOT NULL DEFAULT '',
    approved TINYINT(1) NOT NULL DEFAULT 0,
    at DATETIME(3) NOT NULL,
    KEY idx_invitation_wishes_invitation (invitation_id),
    CONSTRAINT fk_invitation_wishes_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id) ON DELETE CASCADE
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS requests (
    id ${ID} NOT NULL PRIMARY KEY,
    customer_id ${ID} NOT NULL,
    kind VARCHAR(20) NOT NULL DEFAULT 'change' COMMENT 'change | design',
    invitation_slug ${SLUG} NOT NULL DEFAULT '',
    category_id ${SLUG} NULL,
    message TEXT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open',
    reply TEXT NULL,
    images LONGTEXT NULL COMMENT 'reference images for a custom design (JSON)',
    template_id ${ID} NULL COMMENT 'custom design made for this request',
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL,
    KEY idx_requests_customer (customer_id),
    KEY idx_requests_status (status),
    CONSTRAINT fk_requests_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS reviews (
    id ${ID} NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL DEFAULT '',
    city VARCHAR(255) NOT NULL DEFAULT '',
    event VARCHAR(255) NOT NULL DEFAULT '',
    rating TINYINT NOT NULL DEFAULT 5,
    text TEXT NULL,
    approved TINYINT(1) NOT NULL DEFAULT 0,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    reply TEXT NULL,
    source VARCHAR(20) NOT NULL DEFAULT 'customer',
    customer_id ${ID} NULL,
    created_at DATETIME(3) NOT NULL,
    KEY idx_reviews_approved (approved, created_at)
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS messages (
    id ${ID} NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL DEFAULT '',
    email VARCHAR(255) NOT NULL DEFAULT '',
    phone VARCHAR(40) NOT NULL DEFAULT '',
    subject VARCHAR(255) NOT NULL DEFAULT '',
    message TEXT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'new',
    created_at DATETIME(3) NOT NULL,
    KEY idx_messages_status (status)
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS faqs (
    id ${ID} NOT NULL PRIMARY KEY,
    question VARCHAR(500) NOT NULL DEFAULT '',
    question_ur VARCHAR(500) NOT NULL DEFAULT '',
    answer TEXT NULL,
    answer_ur TEXT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    show_on_home TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 99
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS visitors (
    id ${ID} NOT NULL PRIMARY KEY,
    first_seen DATETIME(3) NOT NULL,
    last_seen DATETIME(3) NOT NULL,
    device VARCHAR(20) NOT NULL DEFAULT '',
    browser VARCHAR(40) NOT NULL DEFAULT '',
    os VARCHAR(20) NOT NULL DEFAULT '',
    source VARCHAR(255) NOT NULL DEFAULT '',
    landing VARCHAR(500) NOT NULL DEFAULT '',
    name VARCHAR(255) NOT NULL DEFAULT '',
    phone VARCHAR(40) NOT NULL DEFAULT '',
    slugs LONGTEXT NULL COMMENT 'invitations linked to this visitor (JSON)',
    views INT UNSIGNED NOT NULL DEFAULT 0,
    active_ms BIGINT UNSIGNED NOT NULL DEFAULT 0,
    sessions INT UNSIGNED NOT NULL DEFAULT 0,
    KEY idx_visitors_last_seen (last_seen)
  ) ${OPTIONS}`,

  `CREATE TABLE IF NOT EXISTS page_views (
    id ${ID} NOT NULL PRIMARY KEY,
    visitor_id ${ID} NOT NULL,
    session_id ${ID} NOT NULL,
    path VARCHAR(500) NOT NULL DEFAULT '/',
    title VARCHAR(255) NOT NULL DEFAULT '',
    at DATETIME(3) NOT NULL,
    last_ping DATETIME(3) NOT NULL,
    active_ms INT UNSIGNED NOT NULL DEFAULT 0,
    KEY idx_page_views_visitor (visitor_id, at),
    KEY idx_page_views_at (at),
    CONSTRAINT fk_page_views_visitor FOREIGN KEY (visitor_id) REFERENCES visitors (id) ON DELETE CASCADE
  ) ${OPTIONS}`,
];
