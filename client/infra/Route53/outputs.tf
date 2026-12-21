output "root_record_fqdn" {
  description = "FQDN of root domain A record"
  value       = aws_route53_record.root.fqdn
}

output "www_record_fqdn" {
  description = "FQDN of www subdomain A record"
  value       = aws_route53_record.www.fqdn
}
