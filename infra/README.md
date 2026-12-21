# IT Support Ticketing - AWS Infrastructure (Terraform)

This directory contains Terraform configurations to provision AWS infrastructure for the IT Support Ticketing system, specifically for storing user profile images and ticket attachments in S3.

## 📁 Structure

```
infra/terraform/
├── main.tf                      # Root module that orchestrates S3 and IAM modules
├── variables.tf                 # Root-level variables
├── outputs.tf                   # Root-level outputs
├── terraform.tfvars.example     # Example variables file (copy to terraform.tfvars)
├── .gitignore                   # Ignore sensitive files
├── S3/                          # S3 bucket module
│   ├── main.tf                  # S3 bucket, CORS, security configs
│   ├── variables.tf
│   └── outputs.tf
└── IAM/                         # IAM user and policy module
    ├── user.tf                  # IAM user and access keys
    ├── policy.tf                # S3 access policy
    ├── variables.tf
    └── outputs.tf
```

## 🎯 What Gets Created

1. **S3 Bucket** (`ticket-management-bucket`)
   - Block all public access (secure by default)
   - CORS enabled for web uploads
   - Force destroy enabled (be careful in production!)

2. **IAM User** (`ticket-bucket-user`)
   - Limited permissions (only S3 access)
   - Access key and secret for application use

3. **IAM Policy** (`ticket-management-bucket-policy`)
   - `s3:ListBucket` - List bucket contents
   - `s3:PutObject` - Upload files
   - `s3:GetObject` - Download files
   - `s3:DeleteObject` - Delete files

## 📋 Prerequisites

### 1. Install Terraform
```bash
# Check if installed
terraform version

# If not installed, download from: https://www.terraform.io/downloads
```

### 2. Install AWS CLI
```bash
# Check if installed
aws --version

# If not installed:
# macOS: brew install awscli
# Linux: sudo apt install awscli  (Ubuntu/Debian)
# Windows: Download from https://aws.amazon.com/cli/
```

### 3. Configure AWS Credentials

**Option A: AWS CLI Configuration (Recommended)**
```bash
aws configure
# Enter:
# - AWS Access Key ID
# - AWS Secret Access Key
# - Default region (e.g., us-east-1)
# - Output format (json)
```

**Option B: Environment Variables**
```bash
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"
export AWS_DEFAULT_REGION="us-east-1"
```

**Option C: AWS SSO/Profile**
```bash
aws configure sso
# Then use: export AWS_PROFILE=your-profile-name
```

### 4. Verify AWS Access
```bash
aws sts get-caller-identity
# Should return your AWS account info
```

## 🚀 Usage Guide

### Step 1: Configure Variables

```bash
cd infra/terraform

# Copy example file
cp terraform.tfvars.example terraform.tfvars

# Edit with your values
nano terraform.tfvars  # or use your favorite editor
```

**Important:** Change `bucket_name` to something unique!
```hcl
aws_region  = "us-east-1"
bucket_name = "your-company-ticket-bucket-12345"  # Must be globally unique!
```

### Step 2: Initialize Terraform

```bash
terraform init
```

This downloads required providers (AWS) and initializes modules.

### Step 3: Preview Changes

```bash
terraform plan
```

Review what will be created. You should see:
- 1 S3 bucket
- 1 S3 public access block
- 1 S3 CORS configuration
- 1 IAM user
- 1 IAM access key
- 1 IAM policy
- 1 IAM policy attachment

### Step 4: Apply Configuration

```bash
terraform apply
```

Type `yes` when prompted. This creates all resources.

### Step 5: Get Credentials

```bash
# View all outputs
terraform output

# Get specific sensitive values
terraform output iam_access_key_id
terraform output iam_secret_access_key
```

**⚠️ Important:** Save these credentials securely! You'll need them for your Spring Boot application.

## 🔧 Spring Boot Configuration

After running Terraform, add these to your `application.yml` or environment variables:

### Option 1: application.yml
```yaml
aws:
  s3:
    bucket-name: ${AWS_S3_BUCKET_NAME}
    region: ${AWS_REGION}
  credentials:
    access-key: ${AWS_ACCESS_KEY_ID}
    secret-key: ${AWS_SECRET_ACCESS_KEY}
```

### Option 2: Environment Variables
```bash
export AWS_S3_BUCKET_NAME="your-bucket-name"
export AWS_REGION="us-east-1"
export AWS_ACCESS_KEY_ID="<AWS_ACCESS_KEY_ID>"
export AWS_SECRET_ACCESS_KEY="<AWS_SECRET_ACCESS_KEY>"
```

### Option 3: .env File (Development Only)
```env
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<AWS_ACCESS_KEY_ID>
AWS_SECRET_ACCESS_KEY=<AWS_SECRET_ACCESS_KEY>
```

## 📝 Common Operations

### View Current State
```bash
terraform show
```

### List All Resources
```bash
terraform state list
```

### View Specific Output
```bash
terraform output bucket_name
terraform output -raw iam_secret_access_key  # Show without quotes
```

### Update Infrastructure
If you change variables or configuration:
```bash
terraform plan   # Preview changes
terraform apply  # Apply changes
```

### Destroy Everything
**⚠️ WARNING:** This deletes all resources and data!
```bash
terraform destroy
```

## 🔐 Security Best Practices

### 1. Never Commit Secrets
The `.gitignore` already excludes:
- `terraform.tfvars` (contains your bucket name)
- `*.tfstate` (contains credentials)
- `.terraform/` (provider downloads)

### 2. Use AWS Secrets Manager (Production)
Instead of environment variables, use AWS Secrets Manager:
```bash
aws secretsmanager create-secret \
  --name ticket-system/s3-credentials \
  --secret-string '{"accessKey":"<AWS_ACCESS_KEY_ID>","secretKey":"<AWS_SECRET_ACCESS_KEY>"}'
```

### 3. Rotate Access Keys Regularly
```bash
# In IAM module, you can rotate by:
terraform taint module.iam.aws_iam_access_key.app_key
terraform apply
```

### 4. Use IAM Roles (Recommended for Production)
If running on EC2/ECS/Lambda, use IAM roles instead of access keys:
- No credentials to manage
- Automatic rotation
- Better security

## 🐛 Troubleshooting

### Error: "BucketAlreadyExists"
**Problem:** Bucket names must be globally unique across ALL AWS accounts.

**Solution:** Change `bucket_name` in `terraform.tfvars` to something more unique:
```hcl
bucket_name = "mycompany-tickets-prod-2024-abc123"
```

### Error: "InvalidAccessKeyId"
**Problem:** AWS credentials not configured or expired.

**Solution:**
```bash
aws configure
# Or check: cat ~/.aws/credentials
```

### Error: "No valid credential sources found"
**Problem:** Terraform can't find AWS credentials.

**Solution:** Set environment variables:
```bash
export AWS_ACCESS_KEY_ID="..."
export AWS_SECRET_ACCESS_KEY="<AWS_SECRET_ACCESS_KEY>"
```

### Error: "region not specified"
**Problem:** No default region set.

**Solution:** Add to `terraform.tfvars`:
```hcl
aws_region = "us-east-1"
```

### Want to Start Fresh?
```bash
terraform destroy        # Delete all resources
rm -rf .terraform*       # Clean Terraform cache
rm terraform.tfstate*    # Remove state files (careful!)
terraform init           # Reinitialize
terraform apply          # Create again
```

## 📊 Cost Estimation

### S3 Costs (Approximate)
- **Storage:** $0.023 per GB/month (first 50 TB)
- **PUT requests:** $0.005 per 1,000 requests
- **GET requests:** $0.0004 per 1,000 requests
- **Data transfer:** Free inbound, $0.09/GB outbound (after 100 GB/month free)

### Example Monthly Cost
- 10 GB storage: ~$0.23
- 10,000 uploads: ~$0.05
- 100,000 downloads: ~$0.04
- **Total: ~$0.32/month** (very minimal!)

### IAM User
- **Free:** No cost for IAM users and policies

## 🔄 Updating This Infrastructure

### To Change Bucket Name
1. Update `terraform.tfvars`
2. Run `terraform apply`
3. **Note:** This will create a NEW bucket and destroy the old one (data loss!)

### To Change Region
1. Update `terraform.tfvars`
2. Run `terraform apply`
3. **Note:** Creates new resources in new region

### To Add Encryption
Edit `S3/main.tf` and add:
```hcl
resource "aws_s3_bucket_server_side_encryption_configuration" "bucket_encryption" {
  bucket = aws_s3_bucket.ticket_bucket.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}
```

## 📚 Additional Resources

- [Terraform AWS Provider Docs](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [AWS S3 Pricing](https://aws.amazon.com/s3/pricing/)
- [AWS IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [Spring Boot AWS SDK](https://docs.awspring.io/spring-cloud-aws/docs/current/reference/html/index.html)

## 🆘 Need Help?

1. **Validate Terraform files:**
   ```bash
   terraform validate
   terraform fmt  # Format code
   ```

2. **Enable debug logging:**
   ```bash
   export TF_LOG=DEBUG
   terraform apply
   ```

3. **Check AWS Console:**
   - S3: https://s3.console.aws.amazon.com/
   - IAM: https://console.aws.amazon.com/iam/

---

**Ready to deploy?** Follow the steps in the "Usage Guide" section above! 🚀
