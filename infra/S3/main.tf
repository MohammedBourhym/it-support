terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

resource "aws_s3_bucket" "ticket_bucket" {
  bucket        = var.bucket_name
  force_destroy = true
}

resource "aws_s3_bucket_ownership_controls" "ownership" {
  bucket = aws_s3_bucket.ticket_bucket.id

  rule {
    object_ownership = "BucketOwnerPreferred"
  }
}

resource "aws_s3_bucket_public_access_block" "block_public" {
  bucket                  = aws_s3_bucket.ticket_bucket.id
  block_public_acls       = false  # Allow public ACLs
  block_public_policy     = false  # Allow public policies
  ignore_public_acls      = false  # Don't ignore public ACLs
  restrict_public_buckets = false  # Allow public bucket policies
}

resource "aws_s3_bucket_acl" "bucket_acl" {
  depends_on = [
    aws_s3_bucket_ownership_controls.ownership,
    aws_s3_bucket_public_access_block.block_public,
  ]

  bucket = aws_s3_bucket.ticket_bucket.id
  acl    = "private"  # Bucket itself is private, but objects can be public
}

resource "aws_s3_bucket_cors_configuration" "cors" {
  bucket = aws_s3_bucket.ticket_bucket.id

  cors_rule {
    allowed_methods = ["PUT", "GET", "POST"]
    allowed_origins = ["*"]
    allowed_headers = ["*"]
  }
}
