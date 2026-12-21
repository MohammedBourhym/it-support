terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

resource "aws_iam_user" "app_user" {
  name = "ticket-bucket-user"
}

resource "aws_iam_access_key" "app_key" {
  user = aws_iam_user.app_user.name
}