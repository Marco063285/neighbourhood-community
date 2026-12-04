-- =====================================================================
--  DEMO DATA – run after schema.sql
--      mysql -u root < database/seed.sql
--
--  Demo accounts (password for all: Password123)
--    admin@community.cm      Admin
--    leader@community.cm     Community Leader
--    resident@community.cm   Resident
--    resident2@community.cm  Resident
-- =====================================================================

USE neighbourhood_community;

INSERT INTO users (id, first_name, last_name, email, phone, address, house_number, neighbourhood, password_hash, role) VALUES
  (1, 'Demo', 'Admin',    'admin@community.cm',     '+237 600 000 001', 'Rue des Palmiers', '12', 'Bonamoussadi', '$2b$10$McSXNLeqEKWmLj4Zs.r/OedOTNetuQ.AIxOeK7wI7idRsc6iLprXK', 'Admin'),
  (2, 'Demo', 'Leader',   'leader@community.cm',    '+237 600 000 002', 'Rue des Palmiers', '18', 'Bonamoussadi', '$2b$10$McSXNLeqEKWmLj4Zs.r/OedOTNetuQ.AIxOeK7wI7idRsc6iLprXK', 'Community Leader'),
  (3, 'Demo', 'Resident', 'resident@community.cm',  '+237 600 000 003', 'Avenue de la Paix', '4', 'Bonamoussadi', '$2b$10$McSXNLeqEKWmLj4Zs.r/OedOTNetuQ.AIxOeK7wI7idRsc6iLprXK', 'Resident'),
  (4, 'Awa',  'Ngono',    'resident2@community.cm', '+237 600 000 004', 'Avenue de la Paix', '9', 'Bonamoussadi', '$2b$10$McSXNLeqEKWmLj4Zs.r/OedOTNetuQ.AIxOeK7wI7idRsc6iLprXK', 'Resident');

INSERT INTO announcements (title, content, category, is_pinned, author_id) VALUES
  ('Water cut on Saturday', 'Water will be cut from 8:00 to 14:00 for pipe repairs. Please store water on Friday.', 'Urgent', TRUE, 1),
  ('Neighbourhood clean-up results', 'Thank you to the 40 residents who joined last week''s clean-up.', 'General', FALSE, 2),
  ('Night patrol schedule', 'The neighbourhood watch patrols every night from 22:00 to 04:00. Call the leader in case of emergency.', 'Security', FALSE, 2);

INSERT INTO events (title, description, location, event_date, event_time, capacity, created_by) VALUES
  ('Community meeting', 'Monthly meeting to discuss security and road repairs.', 'Community hall', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '16:00', 60, 1),
  ('Youth football tournament', 'Teams of 7. Register to play or to volunteer.', 'School field', DATE_ADD(CURDATE(), INTERVAL 12 DAY), '09:00', 20, 2),
  ('Tree planting day', 'Bring gloves. Trees and tools are provided.', 'Main street', DATE_SUB(CURDATE(), INTERVAL 10 DAY), '08:00', NULL, 2);

INSERT INTO event_registrations (event_id, user_id) VALUES
  (1, 3), (1, 4), (2, 3);

INSERT INTO complaints (resident_id, title, description, category, location, status, admin_response, responded_by) VALUES
  (3, 'Street light broken', 'The street light in front of house 4 has been off for a week.', 'Electricity', 'Avenue de la Paix', 'In Progress', 'Reported to the electricity company.', 1),
  (4, 'Rubbish not collected', 'Bins have not been emptied since Monday.', 'Waste', 'Avenue de la Paix', 'Pending', NULL, NULL);

INSERT INTO security_incidents (reported_by, incident_type, description, location, incident_date, status) VALUES
  (3, 'Suspicious activity', 'Unknown people checking parked cars around 23:00.', 'Rue des Palmiers', DATE_SUB(NOW(), INTERVAL 2 DAY), 'Pending');
