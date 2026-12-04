-- =====================================================================
--  NEIGHBOURHOOD COMMUNITY WEB APPLICATION – DATABASE SCHEMA (MySQL)
--  Group DevOps001
--
--  Import in phpMyAdmin (Import tab) or run:
--      mysql -u root < database/schema.sql
--  Then load the demo data with database/seed.sql.
--
--  Modules:
--    Member 1  users
--    Member 2  announcements, events, event_registrations
--    Member 3  complaints, security_incidents
--    Member 4  dashboard (reads all tables)
-- =====================================================================

DROP DATABASE IF EXISTS neighbourhood_community;
CREATE DATABASE neighbourhood_community
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE neighbourhood_community;

-- ---------------------------------------------------------------------
-- MEMBER 1 – Users & residents
-- Fields match frontend/auth/register.html
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  first_name       VARCHAR(60)   NOT NULL,
  last_name        VARCHAR(60)   NOT NULL,
  email            VARCHAR(120)  NOT NULL UNIQUE,
  phone            VARCHAR(20)   NULL,
  address          VARCHAR(200)  NULL,
  house_number     VARCHAR(20)   NULL,
  neighbourhood    VARCHAR(100)  NULL,
  password_hash    VARCHAR(255)  NOT NULL,          -- bcrypt hash, never the plain password
  role             ENUM('Admin','Community Leader','Resident') NOT NULL DEFAULT 'Resident',
  profile_picture  VARCHAR(255)  NULL,
  is_active        BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- MEMBER 2 – Announcements
-- ---------------------------------------------------------------------
CREATE TABLE announcements (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(120)  NOT NULL,
  content     TEXT          NOT NULL,
  category    ENUM('General','Urgent','Security','Events') NOT NULL DEFAULT 'General',
  is_pinned   BOOLEAN       NOT NULL DEFAULT FALSE,
  author_id   INT           NOT NULL,              -- Admin or Community Leader
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_announcement_author FOREIGN KEY (author_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- MEMBER 2 – Events and participation
-- ---------------------------------------------------------------------
CREATE TABLE events (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(120)  NOT NULL,
  description TEXT          NOT NULL,
  location    VARCHAR(150)  NOT NULL,
  event_date  DATE          NOT NULL,
  event_time  TIME          NOT NULL,
  capacity    INT           NULL,                  -- NULL = no limit
  created_by  INT           NOT NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_event_creator FOREIGN KEY (created_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE event_registrations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  event_id      INT       NOT NULL,
  user_id       INT       NOT NULL,
  registered_at DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_event_user (event_id, user_id),    -- one registration per resident per event
  CONSTRAINT fk_registration_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT fk_registration_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- MEMBER 3 – Complaints (neighbourhood problems)
-- ---------------------------------------------------------------------
CREATE TABLE complaints (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  resident_id     INT           NOT NULL,
  title           VARCHAR(120)  NOT NULL,
  description     TEXT          NOT NULL,
  category        ENUM('Roads','Water','Electricity','Waste','Noise','Other') NOT NULL DEFAULT 'Other',
  location        VARCHAR(150)  NULL,
  status          ENUM('Pending','In Progress','Resolved') NOT NULL DEFAULT 'Pending',
  admin_response  TEXT          NULL,
  responded_by    INT           NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaint_resident  FOREIGN KEY (resident_id)  REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_complaint_responder FOREIGN KEY (responded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- MEMBER 3 – Security incidents
-- ---------------------------------------------------------------------
CREATE TABLE security_incidents (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  reported_by     INT           NOT NULL,
  incident_type   ENUM('Theft','Break-in','Assault','Suspicious activity','Vandalism','Other') NOT NULL DEFAULT 'Other',
  description     TEXT          NOT NULL,
  location        VARCHAR(150)  NOT NULL,
  incident_date   DATETIME      NOT NULL,
  status          ENUM('Pending','In Progress','Resolved') NOT NULL DEFAULT 'Pending',
  admin_response  TEXT          NULL,
  responded_by    INT           NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_incident_reporter  FOREIGN KEY (reported_by)  REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_incident_responder FOREIGN KEY (responded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Indexes for the lists and the dashboard
CREATE INDEX idx_events_date         ON events (event_date);
CREATE INDEX idx_complaints_status   ON complaints (status);
CREATE INDEX idx_incidents_status    ON security_incidents (status);
