variable "domain_name" {
  description = "Domain name for SSL certificate"
  type        = string
}

variable "project_name" {
  description = "Project name for tagging"
  type        = string
}

variable "route53_zone_id" {
  description = "Route53 hosted zone ID for DNS validation"
  type        = string
}
