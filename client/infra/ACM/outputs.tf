output "certificate_arn" {
  description = "ACM certificate ARN"
  value       = aws_acm_certificate.cert.arn
}

output "certificate_status" {
  description = "Certificate validation status"
  value       = aws_acm_certificate.cert.status
}

output "validated_certificate_arn" {
  description = "Validated certificate ARN"
  value       = aws_acm_certificate_validation.cert.certificate_arn
}
