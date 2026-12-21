terraform {
  required_version = ">= 1.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# VPC Module
module "vpc" {
  source   = "./VPC"
  vpc_cidr = var.vpc_cidr
}

# S3 Bucket Module
module "s3_bucket" {
  source      = "./S3"
  bucket_name = var.bucket_name
}

# IAM Module
module "iam" {
  source      = "./IAM"
  bucket_name = var.bucket_name
}

# RDS Module
module "rds" {
  source            = "./RDS"
  vpc_id            = module.vpc.vpc_id
  subnet_ids        = module.vpc.public_subnet_ids
  database_names    = var.database_names
  instance_class    = var.rds_instance_class
  allocated_storage = var.rds_allocated_storage
  db_username       = var.db_username
  db_password       = var.db_password
  environment       = var.environment
}

# ECR Module
module "ecr" {
  source      = "./ECR"
  environment = var.environment
}

# EKS Module
module "eks" {
  source       = "./EKS"
  cluster_name = "ticket-cluster"
  vpc_id       = module.vpc.vpc_id
  subnet_ids   = module.vpc.public_subnet_ids
  environment  = var.environment
  
  # Auto-scaling node group for incremental deployment
  instance_types   = ["t3.small"]
  desired_capacity = 2
  min_capacity     = 1
  max_capacity     = 5
}

# ALB Controller IAM Module
module "alb_controller" {
  source          = "./ALB-Controller"
  oidc_issuer_url = module.eks.cluster_oidc_issuer_url
  cluster_name    = module.eks.cluster_name
}

