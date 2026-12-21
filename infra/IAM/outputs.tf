output "access_key_id" {
  value = aws_iam_access_key.app_key.id
}

output "secret_access_key" {
  value     = aws_iam_access_key.app_key.secret
  sensitive = true
}
