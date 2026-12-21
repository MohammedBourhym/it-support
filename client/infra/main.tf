# Main Terraform Configuration for Angular Client Deployment
# This orchestrates all modules: S3, CloudFront, Route53, and ACM

# Route53 Hosted Zone - Must be created FIRST for ACM validation
resource "aws_route53_zone" "main" {
  name = var.domain_name

  tags = {
    Name        = "${var.project_name}-zone"
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# S3 Module - Static Website Hosting
module "s3" {
  source = "./S3"

  bucket_name  = var.domain_name
  project_name = var.project_name
}

# ACM Module - SSL Certificate (uses Route53 zone for validation)
module "acm" {
  source = "./ACM"

  providers = {
    aws.us-east-1 = aws.us-east-1
  }

  domain_name     = var.domain_name
  project_name    = var.project_name
  route53_zone_id = aws_route53_zone.main.zone_id
}

# CloudFront Module - CDN + HTTPS
module "cloudfront" {
  source = "./CloudFront"

  domain_name           = var.domain_name
  project_name          = var.project_name
  s3_website_endpoint   = module.s3.website_endpoint
  acm_certificate_arn   = module.acm.validated_certificate_arn

  depends_on = [module.s3, module.acm]
}

# Route53 DNS Records - Point domain to CloudFront
module "route53" {
  source = "./Route53"

  domain_name               = var.domain_name
  project_name              = var.project_name
  route53_zone_id           = aws_route53_zone.main.zone_id
  cloudfront_domain_name    = module.cloudfront.domain_name
  cloudfront_hosted_zone_id = module.cloudfront.hosted_zone_id

  depends_on = [module.cloudfront]
}
