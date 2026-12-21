#!/bin/bash

# GitHub Actions Secrets Setup Helper
# This script helps you set up GitHub secrets for automated deployment

set -e

echo "🔧 GitHub Actions Secrets Setup"
echo "================================"
echo ""

# Get current Terraform outputs
cd infra

echo "📊 Fetching values from Terraform..."
S3_BUCKET=$(terraform output -raw s3_bucket_name 2>/dev/null || echo "")
CLOUDFRONT_ID=$(terraform output -raw cloudfront_distribution_id 2>/dev/null || echo "")
DOMAIN=$(terraform output -raw website_url 2>/dev/null | sed 's|https://||' || echo "")

cd ..

echo ""
echo "✅ Current Infrastructure Values:"
echo "   S3 Bucket: $S3_BUCKET"
echo "   CloudFront ID: $CLOUDFRONT_ID"
echo "   Domain: $DOMAIN"
echo ""

# Check if GitHub CLI is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI (gh) is not installed."
    echo ""
    echo "📦 Install it with:"
    echo "   Ubuntu/Debian: sudo apt install gh"
    echo "   macOS: brew install gh"
    echo "   Or visit: https://cli.github.com/"
    echo ""
    echo "After installation, run: gh auth login"
    exit 1
fi

# Check if authenticated
if ! gh auth status &> /dev/null; then
    echo "🔐 Please authenticate with GitHub first:"
    echo "   gh auth login"
    exit 1
fi

echo "🔐 Setting up GitHub Secrets..."
echo ""

# Set S3_BUCKET
if [ -n "$S3_BUCKET" ]; then
    echo "Setting S3_BUCKET..."
    echo "$S3_BUCKET" | gh secret set S3_BUCKET
    echo "✅ S3_BUCKET set"
else
    echo "⚠️  S3_BUCKET value not found"
fi

# Set CLOUDFRONT_DISTRIBUTION_ID
if [ -n "$CLOUDFRONT_ID" ]; then
    echo "Setting CLOUDFRONT_DISTRIBUTION_ID..."
    echo "$CLOUDFRONT_ID" | gh secret set CLOUDFRONT_DISTRIBUTION_ID
    echo "✅ CLOUDFRONT_DISTRIBUTION_ID set"
else
    echo "⚠️  CLOUDFRONT_DISTRIBUTION_ID value not found"
fi

# Set DOMAIN_NAME
if [ -n "$DOMAIN" ]; then
    echo "Setting DOMAIN_NAME..."
    echo "$DOMAIN" | gh secret set DOMAIN_NAME
    echo "✅ DOMAIN_NAME set"
else
    echo "⚠️  DOMAIN_NAME value not found"
fi

echo ""
echo "🔑 AWS Credentials Setup"
echo "========================"
echo ""
echo "⚠️  You need to manually set AWS credentials:"
echo ""
echo "1. Create IAM user in AWS Console:"
echo "   https://console.aws.amazon.com/iam/home#/users"
echo ""
echo "2. User name: github-actions-deployer"
echo ""
echo "3. Attach policies:"
echo "   - AmazonS3FullAccess (or custom policy)"
echo "   - CloudFrontFullAccess (or custom policy)"
echo ""
echo "4. Create access key and set secrets:"
echo ""
read -p "   Enter AWS_ACCESS_KEY_ID: " AWS_ACCESS_KEY
read -sp "   Enter AWS_SECRET_ACCESS_KEY: " AWS_SECRET_KEY
echo ""

if [ -n "$AWS_ACCESS_KEY" ] && [ -n "$AWS_SECRET_KEY" ]; then
    echo "$AWS_ACCESS_KEY" | gh secret set AWS_ACCESS_KEY_ID
    echo "$AWS_SECRET_KEY" | gh secret set AWS_SECRET_ACCESS_KEY
    echo "✅ AWS credentials set"
else
    echo "⚠️  AWS credentials not provided"
    echo ""
    echo "Set them manually with:"
    echo "   gh secret set AWS_ACCESS_KEY_ID"
    echo "   gh secret set AWS_SECRET_ACCESS_KEY"
fi

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📋 Verify secrets:"
echo "   gh secret list"
echo ""
echo "🚀 Test deployment:"
echo "   git add ."
echo "   git commit -m 'test: trigger deployment'"
echo "   git push origin main"
echo ""
echo "📊 Monitor deployment:"
echo "   gh run list --workflow=deploy.yml"
echo "   gh run watch"
echo ""
