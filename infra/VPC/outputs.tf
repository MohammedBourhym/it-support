output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.ticket_vpc.id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = aws_subnet.public_subnets[*].id
}