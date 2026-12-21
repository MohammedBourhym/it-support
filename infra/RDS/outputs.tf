output "db_endpoints" {
  description = "Map of database endpoints"
  value = {
    for db_name, db_instance in aws_db_instance.ticket_databases :
    db_name => db_instance.endpoint
  }
}

output "db_names" {
  description = "Database names"
  value       = [for db in aws_db_instance.ticket_databases : db.db_name]
}

output "db_username" {
  description = "Database username"
  value       = var.db_username
  sensitive   = true
}

output "db_password" {
  description = "Database password"
  value       = var.db_password
  sensitive   = true
}

output "security_group_id" {
  description = "RDS security group ID"
  value       = aws_security_group.rds_sg.id
}