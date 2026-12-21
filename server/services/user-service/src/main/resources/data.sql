-- Create tables if they don't exist
CREATE TABLE IF NOT EXISTS company (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    location VARCHAR(255),
    description TEXT,
    website VARCHAR(255),
    logo VARCHAR(512),
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    avatar VARCHAR(512),
    role VARCHAR(20),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY,
    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY,
    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY,
    company_id UUID,
    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE SET NULL
);

-- Insert sample companies
INSERT INTO company (id, name, email, phone, location, description, website, logo) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'TechCorp Solutions', 'contact@techcorp.com', '+1-555-0101', 'San Francisco, CA', 'Leading technology solutions provider', 'https://techcorp.com', 'https://logo.clearbit.com/microsoft.com'),
('550e8400-e29b-41d4-a716-446655440001', 'InnovateHub', 'info@innovatehub.com', '+1-555-0102', 'New York, NY', 'Digital innovation and consulting', 'https://innovatehub.com', 'https://logo.clearbit.com/ibm.com'),
('550e8400-e29b-41d4-a716-446655440002', 'DataFlow Systems', 'hello@dataflow.com', '+1-555-0103', 'Seattle, WA', 'Big data analytics and processing', 'https://dataflow.com', 'https://logo.clearbit.com/splunk.com'),
('550e8400-e29b-41d4-a716-446655440003', 'CloudWave Technologies', 'support@cloudwave.com', '+1-555-0104', 'Austin, TX', 'Cloud infrastructure and services', 'https://cloudwave.com', 'https://logo.clearbit.com/dropbox.com'),
('550e8400-e29b-41d4-a716-446655440004', 'NextGen Dynamics', 'team@nextgen.com', '+1-555-0105', 'Denver, CO', 'Future-forward AI and ML solutions', 'https://nextgen.com', 'https://logo.clearbit.com/nvidia.com'),
('550e8400-e29b-41d4-a716-446655440005', 'GreenByte Software', 'hi@greenbyte.com', '+1-555-0106', 'Portland, OR', 'Sustainable software development', 'https://greenbyte.com', 'https://logo.clearbit.com/spotify.com'),
('550e8400-e29b-41d4-a716-446655440006', 'SecureNet Inc.', 'contact@securenet.com', '+1-555-0107', 'Chicago, IL', 'Cybersecurity and compliance', 'https://securenet.com', 'https://logo.clearbit.com/cloudflare.com'),
('550e8400-e29b-41d4-a716-446655440007', 'Visionary Labs', 'info@visionarylabs.com', '+1-555-0108', 'Boston, MA', 'Cutting-edge research & development', 'https://visionarylabs.com', 'https://logo.clearbit.com/openai.com'),
('550e8400-e29b-41d4-a716-446655440008', 'OrbitSoft', 'orbit@orbitsoft.com', '+1-555-0109', 'Los Angeles, CA', 'SaaS productivity tools', 'https://orbitsoft.com', 'https://logo.clearbit.com/slack.com'),
('550e8400-e29b-41d4-a716-446655440009', 'QuantumEdge', 'hello@quantumedge.com', '+1-555-0110', 'Miami, FL', 'Quantum computing for enterprises', 'https://quantumedge.com', 'https://logo.clearbit.com/intel.com'),
-- Add missing companies for customer references
('550e8400-e29b-41d4-a716-446655440015', 'BlueOcean Corp', 'contact@blueocean.com', '+1-555-0115', 'Miami, FL', 'Ocean technology solutions', 'https://blueocean.com', 'https://logo.clearbit.com/oracle.com'),
('550e8400-e29b-41d4-a716-446655440016', 'HealthSync', 'info@healthsync.com', '+1-555-0116', 'Boston, MA', 'Healthcare technology', 'https://healthsync.com', 'https://logo.clearbit.com/salesforce.com'),
('550e8400-e29b-41d4-a716-446655440017', 'EcoBuild', 'hello@ecobuild.com', '+1-555-0117', 'Portland, OR', 'Sustainable construction', 'https://ecobuild.com', 'https://logo.clearbit.com/tesla.com'),
('550e8400-e29b-41d4-a716-446655440018', 'CyberMesh', 'support@cybermesh.com', '+1-555-0118', 'Austin, TX', 'Network security', 'https://cybermesh.com', 'https://logo.clearbit.com/cisco.com'),
('550e8400-e29b-41d4-a716-446655440019', 'NeuralForge', 'team@neuralforge.com', '+1-555-0119', 'Seattle, WA', 'AI solutions', 'https://neuralforge.com', 'https://logo.clearbit.com/google.com'),
('550e8400-e29b-41d4-a716-446655440020', 'UrbanTech', 'hi@urbantech.com', '+1-555-0120', 'Chicago, IL', 'Smart city solutions', 'https://urbantech.com', 'https://logo.clearbit.com/amazon.com'),
('550e8400-e29b-41d4-a716-446655440021', 'QuantumLeap', 'contact@quantumleap.com', '+1-555-0121', 'San Francisco, CA', 'Quantum research', 'https://quantumleap.com', 'https://logo.clearbit.com/apple.com'),
('550e8400-e29b-41d4-a716-446655440022', 'DataMiner Pro', 'info@dataminer.com', '+1-555-0122', 'New York, NY', 'Data analytics', 'https://dataminer.com', 'https://logo.clearbit.com/mongodb.com'),
('550e8400-e29b-41d4-a716-446655440023', 'CloudSync', 'hello@cloudsync.com', '+1-555-0123', 'Denver, CO', 'Cloud solutions', 'https://cloudsync.com', 'https://logo.clearbit.com/digitalocean.com');

-- Insert admin user 
INSERT INTO users (id, avatar, full_name, email, password, phone, role, active, created_at, updated_at) VALUES
-- Demo admin account intentionally omitted. Create an admin user locally and do not commit credentials.
-- ('660e8400-e29b-41d4-a716-446655440000', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=admin', 'Demo Admin', 'admin@example.com', '<BCRYPT_HASH>', '+1-555-1001', 'ADMIN', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert admin record
-- INSERT INTO admins (id) VALUES
-- ('660e8400-e29b-41d4-a716-446655440000');

-- Insert agent users
INSERT INTO users (id, avatar, full_name, email, password, phone, role, active, created_at, updated_at) VALUES
('660e8400-e29b-41d4-a716-446655440010', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=emilyjohnson', 'Emily Johnson', 'emily.johnson@techcorp.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1010', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440011', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=davidwilson', 'David Wilson', 'david.wilson@innovatehub.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1011', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440012', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=rachelbrown', 'Rachel Brown', 'rachel.brown@dataflow.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1012', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440013', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=michaeldavis', 'Michael Davis', 'michael.davis@cloudwave.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1013', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440014', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=lisaanderson', 'Lisa Anderson', 'lisa.anderson@nextgen.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1014', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440015', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=jamestaylor', 'James Taylor', 'james.taylor@greenbyte.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1015', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440016', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=sophiamiller', 'Sophia Miller', 'sophia.miller@securenet.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1016', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440017', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=daniellee', 'Daniel Lee', 'daniel.lee@visionarylabs.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1017', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440018', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=oliviagarcia', 'Olivia Garcia', 'olivia.garcia@orbitsoft.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1018', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440019', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=ryanmartinez', 'Ryan Martinez', 'ryan.martinez@quantumedge.com', ' $2a$10$syI8BLTm0kAP0tmDhKwRoOq6RmUuKjGgKhUA8BZ8ZOMZ/vNg71/9K', '+1-555-1019', 'AGENT', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert agent records
INSERT INTO agents (id) VALUES
('660e8400-e29b-41d4-a716-446655440010'),
('660e8400-e29b-41d4-a716-446655440011'),
('660e8400-e29b-41d4-a716-446655440012'),
('660e8400-e29b-41d4-a716-446655440013'),
('660e8400-e29b-41d4-a716-446655440014'),
('660e8400-e29b-41d4-a716-446655440015'),
('660e8400-e29b-41d4-a716-446655440016'),
('660e8400-e29b-41d4-a716-446655440017'),
('660e8400-e29b-41d4-a716-446655440018'),
('660e8400-e29b-41d4-a716-446655440019');

-- Insert customer users
INSERT INTO users (id, avatar, full_name, email, password, phone, role, active, created_at, updated_at) VALUES
('660e8400-e29b-41d4-a716-446655440020', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=amandasmith', 'Amanda Smith', 'amanda.smith@blueocean.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1020', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440021', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=kevinwhite', 'Kevin White', 'kevin.white@securenet.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1021', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440022', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=jessicaclark', 'Jessica Clark', 'jessica.clark@visionarylabs.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1022', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440023', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=chrismartinez', 'Chris Martinez', 'chris.martinez@healthsync.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1023', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440024', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=nicolethomas', 'Nicole Thomas', 'nicole.thomas@ecobuild.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1024', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440025', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=brianlopez', 'Brian Lopez', 'brian.lopez@cybermesh.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1025', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440026', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=meganhill', 'Megan Hill', 'megan.hill@neuralforge.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1026', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440027', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=trevorking', 'Trevor King', 'trevor.king@urbantech.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1027', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440028', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=rachelgreen', 'Rachel Green', 'rachel.green@quantumleap.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1028', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440029', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=adamwright', 'Adam Wright', 'adam.wright@orbitsoft.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1029', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440030', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=markjones', 'Mark Jones', 'mark.jones@techcorp.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1030', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440031', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=lindamoore', 'Linda Moore', 'linda.moore@innovatehub.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1031', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440032', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=stevenharris', 'Steven Harris', 'steven.harris@dataflow.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1032', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440033', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=catherineyoung', 'Catherine Young', 'catherine.young@cloudwave.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1033', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440034', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=paulturner', 'Paul Turner', 'paul.turner@nextgen.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1034', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440035', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=helenalexander', 'Helen Alexander', 'helen.alexander@greenbyte.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1035', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440036', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=patrickroberts', 'Patrick Roberts', 'patrick.roberts@securenet.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1036', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440037', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=susanthompson', 'Susan Thompson', 'susan.thompson@visionarylabs.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1037', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440038', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=anthonyperez', 'Anthony Perez', 'anthony.perez@orbitsoft.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1038', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('660e8400-e29b-41d4-a716-446655440039', 'https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=mariagonzalez', 'Maria Gonzalez', 'maria.gonzalez@quantumedge.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1-555-1039', 'CUSTOMER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert customer records with company relationships
INSERT INTO customers (id, company_id) VALUES
('660e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440015'),
('660e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440006'),
('660e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440007'),
('660e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440016'),
('660e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440017'),
('660e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440018'),
('660e8400-e29b-41d4-a716-446655440026', '550e8400-e29b-41d4-a716-446655440019'),
('660e8400-e29b-41d4-a716-446655440027', '550e8400-e29b-41d4-a716-446655440020'),
('660e8400-e29b-41d4-a716-446655440028', '550e8400-e29b-41d4-a716-446655440021'),
('660e8400-e29b-41d4-a716-446655440029', '550e8400-e29b-41d4-a716-446655440008'),
('660e8400-e29b-41d4-a716-446655440030', '550e8400-e29b-41d4-a716-446655440000'),
('660e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440002'),
('660e8400-e29b-41d4-a716-446655440033', '550e8400-e29b-41d4-a716-446655440003'),
('660e8400-e29b-41d4-a716-446655440034', '550e8400-e29b-41d4-a716-446655440004'),
('660e8400-e29b-41d4-a716-446655440035', '550e8400-e29b-41d4-a716-446655440005'),
('660e8400-e29b-41d4-a716-446655440036', '550e8400-e29b-41d4-a716-446655440006'),
('660e8400-e29b-41d4-a716-446655440037', '550e8400-e29b-41d4-a716-446655440007'),
('660e8400-e29b-41d4-a716-446655440038', '550e8400-e29b-41d4-a716-446655440008'),
('660e8400-e29b-41d4-a716-446655440039', '550e8400-e29b-41d4-a716-446655440009');