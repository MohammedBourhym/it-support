#!/bin/bash

# Manual Deployment Script
# Use this to deploy manually without GitHub Actions

set -e

echo "🚀 Manual Deployment to AWS"
echo "==========================="
echo ""

# Navigate to project root
cd "$(dirname "$0")"

# Get infrastructure values
cd infra
S3_BUCKET=$(terraform output -raw s3_bucket_name)
CLOUDFRONT_ID=$(terraform output -raw cloudfront_distribution_id)
WEBSITE_URL=$(terraform output -raw website_url)
cd ..

echo "📊 Deployment Configuration:"
echo "   S3 Bucket: $S3_BUCKET"
echo "   CloudFront ID: $CLOUDFRONT_ID"
echo "   Website URL: $WEBSITE_URL"
echo ""

# Build
echo "🏗️  Building Angular application..."
npm run build

if [ ! -d "dist/client/browser" ]; then
    echo "❌ Build failed - dist/client/browser not found"
    exit 1
fi

echo "✅ Build complete"
echo ""

# Upload to S3
echo "📤 Uploading files to S3..."
echo "   Uploading static assets (with long cache)..."
aws s3 sync dist/client/browser/ s3://$S3_BUCKET/ \
    --delete \
    --cache-control "public, max-age=31536000, immutable" \
    --exclude "index.html"

echo "   Uploading index.html (no cache)..."
aws s3 cp dist/client/browser/index.html s3://$S3_BUCKET/index.html \
    --cache-control "no-cache, no-store, must-revalidate" \
    --content-type "text/html"

echo "✅ Files uploaded"
echo ""

# Invalidate CloudFront
echo "🔄 Invalidating CloudFront cache..."
INVALIDATION_ID=$(aws cloudfront create-invalidation \
    --distribution-id $CLOUDFRONT_ID \
    --paths "/*" \
    --query 'Invalidation.Id' \
    --output text)

echo "   Invalidation ID: $INVALIDATION_ID"
echo "   Status: In Progress (will complete in 5-10 minutes)"
echo ""

echo "✅ Deployment Complete!"
echo ""
echo "🌐 Your website: $WEBSITE_URL"
echo ""
echo "⏱️  Note: CloudFront cache invalidation takes 5-10 minutes"
echo "   Check status with:"
echo "   aws cloudfront get-invalidation --distribution-id $CLOUDFRONT_ID --id $INVALIDATION_ID"
echo ""
