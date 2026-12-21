# 🚀 Angular Client Deployment Guide to AWS

Complete step-by-step guide to deploy your Angular client using Terraform.

---

## 📋 Prerequisites

Before starting, ensure you have:

- ✅ **AWS Account** with appropriate permissions
- ✅ **AWS CLI** installed and configured (`aws configure`)
- ✅ **Terraform** installed (v1.0+)
- ✅ **Node.js** and npm installed
- ✅ **Domain name** purchased (from any registrar like Namecheap, GoDaddy, Route53, etc.)

---

## 🔧 Step 1: Configure AWS Credentials

```bash
# Configure AWS CLI with your credentials
aws configure

# Verify configuration
aws sts get-caller-identity
```

**Required IAM Permissions:**
- S3 (Full)
- CloudFront (Full)
- Route53 (Full)
- ACM (Full)

---

## ⚙️ Step 2: Configure Terraform Variables

```bash
# Navigate to infrastructure directory
cd infra

# Copy example variables file
cp terraform.tfvars.example terraform.tfvars

# Edit with your domain name
nano terraform.tfvars
```

**Update `terraform.tfvars`:**
```hcl
domain_name  = "yourdomain.com"  # Replace with your actual domain
environment  = "prod"
aws_region   = "us-east-1"
project_name = "ticket-support"
```

---

## 🏗️ Step 3: Initialize Terraform

```bash
# Initialize Terraform (downloads providers)
terraform init

# Validate configuration
terraform validate

# Format Terraform files
terraform fmt -recursive
```

**Expected output:**
```
Terraform has been successfully initialized!
```

---

## 📊 Step 4: Review Infrastructure Plan

```bash
# Generate execution plan
terraform plan

# Save plan to file (optional)
terraform plan -out=tfplan
```

**Review the resources that will be created:**
- 1 S3 bucket
- 1 S3 bucket policy
- 1 S3 website configuration
- 1 S3 public access block
- 1 CloudFront distribution
- 1 ACM certificate
- 2-3 ACM validation records (CNAME)
- 2 Route53 A records (root and www)
- 1 Route53 hosted zone

**Estimated cost:** ~$3-10/month

---

## 🚀 Step 5: Deploy Infrastructure

```bash
# IMPORTANT: Do NOT run terraform apply yet!
# First, update your domain nameservers (see Step 6)
# Otherwise, ACM certificate validation will fail

# When ready (after nameservers are updated):
terraform apply

# Type 'yes' when prompted to confirm
```

**⚠️ STOP HERE!** Before running `terraform apply`, you **MUST** update your domain nameservers first (Step 6). Otherwise, ACM certificate validation will be stuck pending for hours.

**This process takes ~30-40 minutes** due to:
- ACM certificate DNS validation (~10-15 min after nameservers updated)
- CloudFront distribution deployment (~20-30 min)
- Final DNS propagation (~5-10 min)

**☕ Grab a coffee while it deploys!**

---

## 📝 Step 6: Get Route53 Nameservers (Before Applying)

**Do this BEFORE running `terraform apply`:**

```bash
# Get the nameservers that will be created
terraform plan | grep -A 10 "route53_nameservers"

# Or run a targeted plan to see the Route53 zone
terraform plan -target=aws_route53_zone.main
```

Alternatively, you can run a limited apply to create just the Route53 zone:

```bash
# Create only the Route53 zone first
terraform apply -target=aws_route53_zone.main

# Then get the nameservers
terraform output route53_nameservers
```

**Save these nameservers - you'll need them in the next step!**

---

## 🌐 Step 7: Update Domain Nameservers (CRITICAL)

**IMPORTANT:** Update nameservers at your domain registrar **BEFORE** running full `terraform apply`.

**Get the nameservers from the previous step.**

**Example output:**
```
route53_nameservers = [
  "ns-123.awsdns-12.com",
  "ns-456.awsdns-45.net",
  "ns-789.awsdns-78.org",
  "ns-012.awsdns-01.co.uk",
]
```

### For Namecheap:
1. Go to Dashboard → Domain List
2. Click **Manage** next to your domain
3. Select **Custom DNS** under Nameservers
4. Add all 4 nameservers from terraform output
5. Save changes

### For GoDaddy:
1. Go to My Products → Domains
2. Click DNS next to your domain
3. Change Nameservers to **Custom**
4. Add all 4 nameservers
5. Save

### For Other Registrars:
Look for "DNS Management" or "Nameservers" section and update accordingly.

**⏱️ DNS propagation takes 15 minutes to 48 hours** (usually 2-4 hours)

---

## 🔄 Step 8: Complete Terraform Deployment

Now that nameservers are updated, run the full deployment:

```bash
cd infra

# Apply remaining infrastructure
terraform apply

# Type 'yes' when prompted
```

This will create:
- ACM certificate (validates via DNS)
- CloudFront distribution
- S3 bucket
- Route53 DNS records

**Wait for this to complete (~30-40 minutes total)**

---

## 🔍 Step 9: Verify DNS Propagation

Wait for DNS to propagate, then verify:

```bash
# Check nameservers
dig NS yourdomain.com

# Check A record
dig yourdomain.com

# Check SSL certificate (after propagation)
curl -I https://yourdomain.com
```

**Alternative:** Use online tools:
- https://www.whatsmydns.net/
- https://dnschecker.org/

---

## 🎨 Step 10: Build Angular Application

**Now that infrastructure is ready, build and upload your app:**

```bash
# Navigate to client directory
cd ..  # Go back to /client

# Install dependencies (if not already done)
npm install

# Build for production
npm run build

# Verify build output
ls -la dist/client/browser/
```

**Expected output:**
```
dist/client/browser/
├── index.html
├── main-[hash].js
├── polyfills-[hash].js
├── styles-[hash].css
└── media/
```

---

## 📦 Step 11: Deploy to S3

```bash
# Get S3 bucket name
cd infra
S3_BUCKET=$(terraform output -raw s3_bucket_name)

# Sync build files to S3 (from browser subdirectory to bucket root)
cd ..
aws s3 sync dist/client/browser/ s3://$S3_BUCKET/ \
  --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "index.html"

# Upload index.html separately with no-cache
aws s3 cp dist/client/browser/index.html s3://$S3_BUCKET/index.html \
  --cache-control "no-cache, no-store, must-revalidate"
```

**Options explained:**
- `--delete`: Remove files in S3 that don't exist locally
- `--cache-control`: Browser caching strategy
- `--exclude`: Don't apply cache to index.html (for Angular routing)

---

## 🔄 Step 12: Invalidate CloudFront Cache

After deploying new files, clear CloudFront cache:

```bash
cd infra

# Get CloudFront distribution ID
DISTRIBUTION_ID=$(terraform output -raw cloudfront_distribution_id)

# Create invalidation
aws cloudfront create-invalidation \
  --distribution-id $DISTRIBUTION_ID \
  --paths "/*"

# Check invalidation status
aws cloudfront list-invalidations \
  --distribution-id $DISTRIBUTION_ID
```

**Note:** CloudFront invalidation takes 5-10 minutes.

---

## ✅ Step 13: Test Your Deployment

```bash
# Get your website URL
cd infra
terraform output website_url
```

**Open in browser:**
```
https://yourdomain.com
```

**Test checklist:**
- ✅ HTTPS works (secure padlock icon)
- ✅ Home page loads
- ✅ Angular routing works (navigate between pages)
- ✅ API calls work (if backend is configured)
- ✅ www subdomain redirects to root domain

---

## 🔄 Future Updates: Deployment Workflow

For subsequent deployments:

```bash
# 1. Navigate to client directory
cd /path/to/client

# 2. Build Angular app
npm run build

# 3. Get S3 bucket name
cd infra
S3_BUCKET=$(terraform output -raw s3_bucket_name)

# 4. Sync to S3
cd ..
aws s3 sync dist/client/browser/ s3://$S3_BUCKET/ --delete

# 5. Invalidate CloudFront
cd infra
DISTRIBUTION_ID=$(terraform output -raw cloudfront_distribution_id)
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

# Done! Wait 5-10 minutes for CloudFront cache invalidation
```

**💡 Pro Tip:** Create a deployment script `deploy.sh`:

```bash
#!/bin/bash
set -e

echo "🏗️  Building Angular app..."
npm run build

echo "📦 Syncing to S3..."
cd infra
S3_BUCKET=$(terraform output -raw s3_bucket_name)
cd ..
aws s3 sync dist/client/browser/ s3://$S3_BUCKET/ --delete

echo "🔄 Invalidating CloudFront cache..."
cd infra
DISTRIBUTION_ID=$(terraform output -raw cloudfront_distribution_id)
aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"

echo "✅ Deployment complete! Visit: $(terraform output -raw website_url)"
```

Make it executable:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## 🔧 Troubleshooting

### Issue: ACM Certificate Stuck "Pending Validation"

**Solution:**
```bash
# Check DNS records are created
cd infra
terraform state list | grep acm
# Then inspect the validation records:
terraform state show 'module.acm.aws_route53_record.cert_validation[0]'

# Manually verify in AWS Console:
# ACM → Certificates → View validation records
```

### Issue: 403 Forbidden Error

**Solution:**
```bash
# Check S3 bucket policy
aws s3api get-bucket-policy --bucket $(terraform output -raw s3_bucket_name)

# Verify public access settings
aws s3api get-public-access-block --bucket $(terraform output -raw s3_bucket_name)
```

### Issue: CloudFront Shows Old Content

**Solution:**
```bash
# Create invalidation
cd infra
aws cloudfront create-invalidation \
  --distribution-id $(terraform output -raw cloudfront_distribution_id) \
  --paths "/*"
```

### Issue: Angular Routes Return 404

**Solution:**
- CloudFront custom error responses should redirect 404 → 200 (index.html)
- Check CloudFront distribution settings in AWS Console
- Verify error_document in S3 bucket website configuration

### Issue: DNS Not Resolving

**Solution:**
```bash
# Check nameservers at registrar match Route53
dig NS yourdomain.com

# Compare with:
cd infra
terraform output route53_nameservers
```

---

## 🗑️ Cleanup (Destroy Infrastructure)

**⚠️ WARNING:** This will delete all resources and your website!

```bash
# 1. IMPORTANT: Empty S3 bucket first (Terraform cannot destroy non-empty buckets)
cd infra
S3_BUCKET=$(terraform output -raw s3_bucket_name)
aws s3 rm s3://$S3_BUCKET/ --recursive

# 2. Destroy infrastructure
terraform destroy

# Type 'yes' when prompted
```

**This will remove:**
- S3 bucket and all files
- CloudFront distribution
- Route53 hosted zone
- ACM certificate
- All DNS records

**Note:** You may be charged for Route53 hosted zone until destroyed.

---

## 💰 Cost Breakdown

**Monthly costs (estimated for moderate traffic):**

| Service | Cost |
|---------|------|
| S3 Storage (~20GB) | $0.50 |
| S3 Requests | $0.10 |
| CloudFront (10GB transfer) | $2-5 |
| Route53 Hosted Zone | $0.50 |
| ACM Certificate | **FREE** |
| **Total** | **~$3-10/month** |

**Cost optimization tips:**
- Use CloudFront compression (already enabled)
- Set proper cache headers (already configured)
- Monitor usage in AWS Cost Explorer
- Consider CloudFront price class based on regions you need

---

## 📚 Additional Resources

**AWS Documentation:**
- [S3 Static Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- [CloudFront Documentation](https://docs.aws.amazon.com/cloudfront/)
- [Route53 Documentation](https://docs.aws.amazon.com/route53/)
- [ACM Documentation](https://docs.aws.amazon.com/acm/)

**Terraform Providers:**
- [AWS Provider Documentation](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)

**Useful Commands:**
```bash
# Check AWS CLI configuration
aws configure list

# List S3 buckets
aws s3 ls

# List CloudFront distributions
aws cloudfront list-distributions

# List Route53 hosted zones
aws route53 list-hosted-zones
```

---

## 🎉 Success!

Your Angular application is now deployed to AWS with:
- ✅ Global CDN via CloudFront
- ✅ HTTPS with free SSL certificate
- ✅ Custom domain with Route53
- ✅ Static hosting on S3
- ✅ Infrastructure as Code with Terraform

**Next Steps:**
- Set up CI/CD with GitHub Actions
- Configure environment-specific builds
- Add monitoring with CloudWatch
- Implement Blue/Green deployments

---

## 💬 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review Terraform plan output
3. Check AWS Console for error messages
4. Verify DNS propagation status
5. Review CloudFront distribution status

---

**Last Updated:** December 11, 2025
**Version:** 1.1.0

---

## 📌 Quick Reference: Correct Deployment Order

1. ✅ Configure Terraform variables
2. ✅ Run `terraform init`
3. ✅ Run `terraform apply -target=aws_route53_zone.main` (Route53 zone only)
4. ✅ Get nameservers: `terraform output route53_nameservers`
5. ✅ Update nameservers at domain registrar
6. ✅ Wait 2-4 hours for DNS propagation
7. ✅ Run full `terraform apply` (creates ACM, CloudFront, S3)
8. ✅ Build Angular app: `npm run build`
9. ✅ Upload to S3: `aws s3 sync dist/client/ s3://yourdomain.com/`
10. ✅ Invalidate CloudFront: `aws cloudfront create-invalidation`
11. ✅ Test website at https://yourdomain.com
