variable "domain_name" {
  description = "Domain name for CloudFront aliases"
  type        = string
}

variable "project_name" {
  description = "Project name for tagging"
  type        = string
}

variable "s3_website_endpoint" {
  description = "S3 website endpoint"
  type        = string
}

variable "acm_certificate_arn" {
  description = "ACM certificate ARN for HTTPS"
  type        = string
}
