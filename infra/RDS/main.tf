resource "aws_db_subnet_group" "ticket_db_subnet_group" {
  name       = "ticket-db-subnet-group"
  subnet_ids = var.subnet_ids

  tags = {
    Name = "Ticket DB Subnet Group"
  }
}

resource "aws_security_group" "rds_sg" {
  name        = "ticket-rds-security-group"
  description = "Security group for RDS PostgreSQL"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # Restrict this in production
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "Ticket RDS Security Group"
  }
}

resource "aws_db_instance" "ticket_databases" {
  for_each = toset(var.database_names)

  identifier           = "ticket-${each.key}-db"
  engine               = "postgres"
  engine_version       = "16.4"
  instance_class       = var.instance_class
  allocated_storage    = var.allocated_storage
  storage_type         = "gp3"
  storage_encrypted    = true
  
  db_name  = each.key
  username = var.db_username
  password = var.db_password
  
  db_subnet_group_name   = aws_db_subnet_group.ticket_db_subnet_group.name
  vpc_security_group_ids = [aws_security_group.rds_sg.id]
  
  
  skip_final_snapshot       = true # Set to false in production
  final_snapshot_identifier = "ticket-${each.key}-final-snapshot"
  
  publicly_accessible = true # Set to false in production with VPN/Bastion
  
  tags = {
    Name        = "ticket-${each.key}-database"
    Environment = var.environment
  }
}