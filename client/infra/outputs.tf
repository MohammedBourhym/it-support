output "s3_bucket_name" {
  description = "Name of the S3 bucket hosting the website"
  value       = module.s3.bucket_name
}

output "s3_bucket_website_endpoint" {
  description = "S3 website endpoint"
  value       = module.s3.website_endpoint
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID"
  value       = module.cloudfront.distribution_id
}

output "cloudfront_domain_name" {
  description = "CloudFront domain name"
  value       = module.cloudfront.domain_name
}

output "website_url" {
  description = "Website URL with HTTPS"
  value       = "https://${var.domain_name}"
}

output "route53_nameservers" {
  description = "Route53 nameservers - Update these in your domain registrar"
  value       = aws_route53_zone.main.name_servers
}

output "acm_certificate_arn" {
  description = "ACM certificate ARN"
  value       = module.acm.certificate_arn
}

output "deployment_instructions" {
  description = "Next steps after infrastructure is created"
  value       = <<-EOT
    ✅ Infrastructure Created Successfully!
    
    📋 Next Steps:
    
    1. Update Domain Nameservers:
       Go to your domain registrar and update nameservers to:
       ${join("\n       ", aws_route53_zone.main.name_servers)}
    
    2. Wait for DNS propagation (15-48 hours)
       Check status: dig ${var.domain_name}
    
    3. Build and deploy your Angular app:
       cd ../
       npm run build
       aws s3 sync dist/client/browser/ s3://${module.s3.bucket_name}/ --delete
    
    4. Invalidate CloudFront cache:
       aws cloudfront create-invalidation --distribution-id ${module.cloudfront.distribution_id} --paths "/*"
    
    5. Access your website:
       https://${var.domain_name}
  EOT
}
