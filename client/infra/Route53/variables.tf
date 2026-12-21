variable "domain_name" {
  description = "Domain name for Route53 hosted zone"
  type        = string
}

variable "project_name" {
  description = "Project name for tagging"
  type        = string
}

variable "route53_zone_id" {
  description = "Route53 hosted zone ID to create records in"
  type        = string
}

variable "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  type        = string
}

variable "cloudfront_hosted_zone_id" {
  description = "CloudFront hosted zone ID"
  type        = string
}
