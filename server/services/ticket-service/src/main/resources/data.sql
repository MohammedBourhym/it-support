-- Tickets Database Initialization Script
-- Create tables for Ticket Service

-- Main tickets table
CREATE TABLE IF NOT EXISTS tickets (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    priority VARCHAR(20) NOT NULL DEFAULT 'LOW',
    impact VARCHAR(20) NOT NULL DEFAULT 'INDIVIDUAL',
    customer_id UUID NOT NULL,
    last_updated_by UUID,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    closed_at TIMESTAMP
);

-- Ticket agents junction table (for multiple agent assignment)
CREATE TABLE IF NOT EXISTS ticket_agents (
    ticket_id UUID NOT NULL,
    agent_uuid UUID NOT NULL,
    PRIMARY KEY (ticket_id, agent_uuid),
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);

-- Ticket attachments table
CREATE TABLE IF NOT EXISTS ticket_attachments (
    ticket_id UUID NOT NULL,
    attachment_url VARCHAR(500) NOT NULL,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tickets_customer_id ON tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority ON tickets(priority);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets(created_at);
CREATE INDEX IF NOT EXISTS idx_ticket_agents_agent_id ON ticket_agents(agent_uuid);

-- Insert sample data (optional)
INSERT INTO tickets (id, title, description, status, priority, impact, customer_id, created_at, updated_at) VALUES
-- Customer 660e8400-e29b-41d4-a716-446655440020 tickets
('660e8400-e29b-41d4-a716-446655440001', 'Login Issues', 'User cannot login to the system', 'OPEN', 'HIGH', 'INDIVIDUAL', '660e8400-e29b-41d4-a716-446655440020', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440002', 'Email Configuration Problem', 'Email settings are not working properly', 'IN_PROGRESS', 'MEDIUM', 'TEAM', '660e8400-e29b-41d4-a716-446655440020', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Customer 660e8400-e29b-41d4-a716-446655440021 tickets
('660e8400-e29b-41d4-a716-446655440003', 'Server Performance Issues', 'Application is running slowly during peak hours', 'OPEN', 'HIGH', 'ORGANIZATION', '660e8400-e29b-41d4-a716-446655440021', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440004', 'Database Connection Error', 'Cannot connect to the database', 'RESOLVED', 'HIGH', 'ORGANIZATION', '660e8400-e29b-41d4-a716-446655440021', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440005', 'API Rate Limiting', 'API calls are being rate limited', 'IN_PROGRESS', 'MEDIUM', 'TEAM', '660e8400-e29b-41d4-a716-446655440021', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

-- Customer 660e8400-e29b-41d4-a716-446655440022 tickets
('660e8400-e29b-41d4-a716-446655440006', 'Mobile App Crash', 'Mobile application crashes on startup', 'OPEN', 'HIGH', 'INDIVIDUAL', '660e8400-e29b-41d4-a716-446655440022', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440007', 'Payment Processing Error', 'Payment transactions are failing', 'OPEN', 'HIGH', 'ORGANIZATION', '660e8400-e29b-41d4-a716-446655440022', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440008', 'UI Layout Issues', 'User interface elements are misaligned', 'RESOLVED', 'LOW', 'INDIVIDUAL', '660e8400-e29b-41d4-a716-446655440022', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert ticket agent assignments
INSERT INTO ticket_agents (ticket_id, agent_uuid) VALUES
-- Ticket 1: 1 agent
('660e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440010'),

-- Ticket 2: 2 agents
('660e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440011'),
('660e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440012'),

-- Ticket 3: 3 agents
('660e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440013'),
('660e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440014'),
('660e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440015'),

-- Ticket 4: 2 agents
('660e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440016'),
('660e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440017'),

-- Ticket 5: 1 agent
('660e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440018'),

-- Ticket 6: 3 agents
('660e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440019'),
('660e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440010'),
('660e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440011'),

-- Ticket 7: 2 agents
('660e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440012'),
('660e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440013'),

-- Ticket 8: 1 agent
('660e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440014');
