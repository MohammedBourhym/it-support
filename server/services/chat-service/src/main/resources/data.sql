-- Create tables if they don't exist
CREATE TABLE IF NOT EXISTS conversations (
    id BIGSERIAL PRIMARY KEY,
    ticket_id VARCHAR(255) NOT NULL,
    title VARCHAR(255),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS participants (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    conversation_id BIGINT,
    joined_at TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS messages (
    id BIGSERIAL PRIMARY KEY,
    sender_id VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    conversation_id BIGINT,
    status VARCHAR(20),
    created_at TIMESTAMP,
    edited_at TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attachments (
    id BIGSERIAL PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(512) NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    message_id BIGINT,
    uploaded_at TIMESTAMP,
    FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
);

-- Insert sample conversations
INSERT INTO conversations (active, created_at, ticket_id, title, updated_at)
VALUES (
           true,                           -- active conversation
           CURRENT_TIMESTAMP,              -- created_at
           '660e8400-e29b-41d4-a716-446655440001', -- ticket_id (FK reference)
           'Login Issues',                 -- conversation title
           CURRENT_TIMESTAMP               -- updated_at
       ),
-- Ticket: Email Configuration Problem
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440002', 'Email Configuration Problem', CURRENT_TIMESTAMP),

-- Ticket: Server Performance Issues
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440003', 'Server Performance Issues', CURRENT_TIMESTAMP),

-- Ticket: Database Connection Error
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440004', 'Database Connection Error', CURRENT_TIMESTAMP),

-- Ticket: API Rate Limiting
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440005', 'API Rate Limiting', CURRENT_TIMESTAMP),

-- Ticket: Mobile App Crash
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440006', 'Mobile App Crash', CURRENT_TIMESTAMP),

-- Ticket: Payment Processing Error
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440007', 'Payment Processing Error', CURRENT_TIMESTAMP),

-- Ticket: UI Layout Issues
(true, CURRENT_TIMESTAMP, '660e8400-e29b-41d4-a716-446655440008', 'UI Layout Issues', CURRENT_TIMESTAMP);



-- Attachments for Login Issues conversation (ID: 1)
INSERT INTO attachments (file_name, file_url, file_type, file_size, message_id, uploaded_at) VALUES
                                                                                                 ('error_screenshot.png', 'https://example.com/files/error_screenshot.png', 'image/png', 245760, NULL, '2025-09-11 16:35:00'),
                                                                                                 ('login_logs.txt', 'https://example.com/files/login_logs.txt', 'text/plain', 15360, NULL, '2025-09-11 16:36:15'),
                                                                                                 ('browser_console.png', 'https://example.com/files/browser_console.png', 'image/png', 189440, NULL, '2025-09-11 16:38:30');

-- Attachments for Email Configuration Problem conversation (ID: 2)
INSERT INTO attachments (file_name, file_url, file_type, file_size, message_id, uploaded_at) VALUES
                                                                                                 ('email_config.json', 'https://example.com/files/email_config.json', 'application/json', 2048, NULL, '2025-09-11 16:39:00'),
                                                                                                 ('smtp_test_results.pdf', 'https://example.com/files/smtp_test_results.pdf', 'application/pdf', 512000, NULL, '2025-09-11 16:40:45');



-- Messages for Conversation 1: Login Issues
INSERT INTO messages (sender_id, content, conversation_id, status, created_at, edited_at) VALUES
                                                                                              ('660e8400-e29b-41d4-a716-446655440020', 'Hi, I''m having trouble logging into my account. I keep getting an error message saying "Invalid credentials" even though I''m sure my password is correct.', 1, 'SENT', '2025-09-11 16:34:30', '2025-09-11 16:34:30'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440010', 'Hello Amanda! I''d be happy to help you with your login issue. Can you please provide more details about when this started happening?', 1, 'SENT', '2025-09-11 16:35:15', '2025-09-11 16:35:15'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440020', 'It started this morning around 9 AM. I''ve attached a screenshot of the error message I''m seeing.', 1, 'SENT', '2025-09-11 16:35:45', '2025-09-11 16:35:45'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440010', 'Thank you for the screenshot. I can see the error clearly. Let me check our server logs. Can you also try clearing your browser cache and cookies?', 1, 'SENT', '2025-09-11 16:36:30', '2025-09-11 16:36:30'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440020', 'I tried clearing the cache but still getting the same error. Here are the browser console logs that might help.', 1, 'SENT', '2025-09-11 16:38:45', '2025-09-11 16:38:45'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440010', 'Perfect! I can see from the console logs that there''s a session timeout issue. I''m going to reset your account session. Please try logging in again in about 5 minutes.', 1, 'SENT', '2025-09-11 16:40:00', '2025-09-11 16:40:00'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440020', 'Great! It''s working now. Thank you so much for your quick help!', 1, 'SENT', '2025-09-11 16:45:30', '2025-09-11 16:45:30');

-- Messages for Conversation 2: Email Configuration Problem
INSERT INTO messages (sender_id, content, conversation_id, status, created_at, edited_at) VALUES
                                                                                              ('660e8400-e29b-41d4-a716-446655440021', 'Our email notifications have stopped working since yesterday. We''re not receiving any automated emails from the system.', 2, 'SENT', '2025-09-11 16:38:00', '2025-09-11 16:38:00'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440011', 'Hi Kevin! I''ll help you resolve this email issue. When was the last time you received a notification email successfully?', 2, 'SENT', '2025-09-11 16:38:30', '2025-09-11 16:38:30'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440021', 'The last successful email was on September 10th around 6 PM. After that, nothing. I''ve attached our current email configuration file.', 2, 'SENT', '2025-09-11 16:39:15', '2025-09-11 16:39:15'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440011', 'Thanks for the config file. I notice the SMTP server settings look correct. Let me run some connectivity tests on our end.', 2, 'SENT', '2025-09-11 16:40:00', '2025-09-11 16:40:00'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440021', 'I also ran some tests from our side. Here''s the PDF report with the results. It seems like the connection is timing out.', 2, 'SENT', '2025-09-11 16:41:00', '2025-09-11 16:41:00'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440011', 'I see the issue! Your SMTP provider changed their port configuration yesterday. Please update your SMTP port from 587 to 465 and enable SSL. This should resolve the timeout issue.', 2, 'SENT', '2025-09-11 16:42:30', '2025-09-11 16:42:30'),
                                                                                              ('660e8400-e29b-41d4-a716-446655440021', 'That fixed it! Emails are flowing again. Thanks for the quick diagnosis and solution!', 2, 'SENT', '2025-09-11 16:45:00', '2025-09-11 16:45:00');


-- Link attachments to specific messages
UPDATE attachments SET message_id = (SELECT id FROM messages WHERE conversation_id = 1 AND sender_id = '660e8400-e29b-41d4-a716-446655440020' AND content LIKE '%screenshot%' LIMIT 1) WHERE file_name = 'error_screenshot.png';

UPDATE attachments SET message_id = (SELECT id FROM messages WHERE conversation_id = 1 AND sender_id = '660e8400-e29b-41d4-a716-446655440010' AND content LIKE '%server logs%' LIMIT 1) WHERE file_name = 'login_logs.txt';

UPDATE attachments SET message_id = (SELECT id FROM messages WHERE conversation_id = 1 AND sender_id = '660e8400-e29b-41d4-a716-446655440020' AND content LIKE '%console logs%' LIMIT 1) WHERE file_name = 'browser_console.png';

UPDATE attachments SET message_id = (SELECT id FROM messages WHERE conversation_id = 2 AND sender_id = '660e8400-e29b-41d4-a716-446655440021' AND content LIKE '%configuration file%' LIMIT 1) WHERE file_name = 'email_config.json';

UPDATE attachments SET message_id = (SELECT id FROM messages WHERE conversation_id = 2 AND sender_id = '660e8400-e29b-41d4-a716-446655440021' AND content LIKE '%PDF report%' LIMIT 1) WHERE file_name = 'smtp_test_results.pdf';