-- Member 2 – Announcements & Events: database requirements
-- To be merged into the shared schema coordinated by Member 4.
-- Depends on the `users` table owned by Member 1 (needs: id, full name, role).
-- Written for MySQL / MariaDB.

CREATE TABLE announcements (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(120)  NOT NULL,
  content     TEXT          NOT NULL,
  category    ENUM('General','Urgent','Security','Events') NOT NULL DEFAULT 'General',
  is_pinned   BOOLEAN       NOT NULL DEFAULT FALSE,
  author_id   INT           NOT NULL,              -- users.id (Admin or Community Leader)
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE events (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(120)  NOT NULL,
  description TEXT          NOT NULL,
  location    VARCHAR(150)  NOT NULL,
  event_date  DATE          NOT NULL,
  event_time  TIME          NOT NULL,
  capacity    INT           NULL,                  -- NULL = no limit
  created_by  INT           NOT NULL,              -- users.id
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE event_registrations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  event_id      INT      NOT NULL,
  user_id       INT      NOT NULL,                 -- users.id (resident)
  registered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_event_user (event_id, user_id),    -- one registration per resident per event
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE
);
