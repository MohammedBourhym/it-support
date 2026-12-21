# S3 Outputs
output "bucket_name" {
  description = "S3 bucket name"
  value       = module.s3_bucket.bucket_name
}

output "bucket_arn" {
  description = "S3 bucket ARN"
  value       = module.s3_bucket.bucket_arn
}

output "bucket_domain_name" {
  description = "S3 bucket domain name"
  value       = module.s3_bucket.bucket_domain_name
}

# IAM Outputs
output "iam_access_key_id" {
  description = "IAM access key ID"
  value       = module.iam.access_key_id
  sensitive   = true
}

output "iam_secret_access_key" {
  description = "IAM secret access key"
  value       = module.iam.secret_access_key
  sensitive   = true
}

# RDS Outputs
output "rds_endpoints" {
  description = "RDS database endpoints"
  value       = module.rds.db_endpoints
}

output "rds_username" {
  description = "RDS master username"
  value       = module.rds.db_username
  sensitive   = true
}

output "rds_password" {
  description = "RDS master password"
  value       = module.rds.db_password
  sensitive   = true
}

# VPC Outputs
output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "subnet_ids" {
  description = "Subnet IDs"
  value       = module.vpc.public_subnet_ids
}

# ECR Outputs
output "ecr_repository_urls" {
  description = "ECR repository URLs"
  value       = module.ecr.repository_urls
}

output "ecr_repository_arns" {
  description = "ECR repository ARNs"
  value       = module.ecr.repository_arns
}

# EKS Outputs
output "eks_cluster_name" {
  description = "EKS cluster name"
  value       = module.eks.cluster_name
}

output "eks_cluster_endpoint" {
  description = "EKS cluster endpoint"
  value       = module.eks.cluster_endpoint
}

output "eks_cluster_id" {
  description = "EKS cluster ID"
  value       = module.eks.cluster_id
}

output "eks_cluster_certificate_authority_data" {
  description = "EKS cluster certificate authority data"
  value       = module.eks.cluster_certificate_authority_data
  sensitive   = true
}

output "eks_cluster_oidc_issuer_url" {
  description = "EKS OIDC issuer URL for IRSA"
  value       = module.eks.cluster_oidc_issuer_url
}

output "eks_node_group_id" {
  description = "EKS node group ID"
  value       = module.eks.node_group_id
}

output "eks_node_group_status" {
  description = "EKS node group status"
  value       = module.eks.node_group_status
}

# AWS Region
output "aws_region" {
  description = "AWS region"
  value       = var.aws_region
}

# Environment
output "environment" {
  description = "Environment name"
  value       = var.environment
}

# ALB Controller Outputs
output "alb_controller_role_arn" {
  description = "IAM role ARN for AWS Load Balancer Controller"
  value       = module.alb_controller.iam_role_arn
}

output "alb_controller_policy_arn" {
  description = "IAM policy ARN for AWS Load Balancer Controller"
  value       = module.alb_controller.iam_policy_arn
}
