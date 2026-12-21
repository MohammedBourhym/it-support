# GitHub Actions CI/CD Setup

## 🚀 Automated Deployment Workflow

This repository uses GitHub Actions to automatically deploy the Angular client to AWS S3 and CloudFront.

---

## 📋 Prerequisites

Before the workflow can run, you need to configure the following GitHub Secrets:

### Required Secrets

Go to: **Repository Settings → Secrets and variables → Actions → New repository secret**

| Secret Name | Description | How to Get |
|------------|-------------|------------|
| `AWS_ACCESS_KEY_ID` | AWS Access Key ID | Create in AWS IAM Console |
| `AWS_SECRET_ACCESS_KEY` | AWS Secret Access Key | Create in AWS IAM Console |
| `S3_BUCKET` | S3 bucket name | `example.com` |
| `CLOUDFRONT_DISTRIBUTION_ID` | CloudFront distribution ID | `E10N3KP20949EC` |
| `DOMAIN_NAME` | Your domain name | `example.com` |

---

## 🔑 AWS IAM Setup

### Create IAM User for GitHub Actions

1. Go to **AWS Console → IAM → Users → Add User**
2. User name: `github-actions-deployer`
3. Select: **Access key - Programmatic access**
4. Click **Next: Permissions**

### Attach Policy (Option 1: Use Existing Policy)

Attach these managed policies:
- `AmazonS3FullAccess`
- `CloudFrontFullAccess`

### Attach Policy (Option 2: Create Custom Policy - Recommended)

Create a custom policy with minimal permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3BucketAccess",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket",
        "s3:GetBucketLocation"
      ],
      "Resource": "arn:aws:s3:::example.com"
    },
    {
      "Sid": "S3ObjectAccess",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:PutObjectAcl"
      ],
      "Resource": "arn:aws:s3:::example.com/*"
    },
    {
      "Sid": "CloudFrontInvalidation",
      "Effect": "Allow",
      "Action": [
        "cloudfront:CreateInvalidation",
        "cloudfront:GetInvalidation",
        "cloudfront:ListInvalidations"
      ],
      "Resource": "arn:aws:cloudfront::<AWS_ACCOUNT_ID>:distribution/<DISTRIBUTION_ID>"
    }
  ]
}
```

4. **Download the Access Key ID and Secret Access Key** (you won't see them again!)

---

## ⚙️ Add Secrets to GitHub

### Method 1: Via GitHub Web UI

1. Go to your repository on GitHub
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add each secret one by one:

```
Name: AWS_ACCESS_KEY_ID
Value: <AWS_ACCESS_KEY_ID>

Name: AWS_SECRET_ACCESS_KEY
Value: ................................ (your secret key)

Name: S3_BUCKET
Value: example.com

Name: CLOUDFRONT_DISTRIBUTION_ID
Value: E10N3KP20949EC

Name: DOMAIN_NAME
Value: example.com
```

### Method 2: Via GitHub CLI

```bash
# Install GitHub CLI if not already installed
# https://cli.github.com/

# Authenticate
gh auth login

# Add secrets
gh secret set AWS_ACCESS_KEY_ID
gh secret set AWS_SECRET_ACCESS_KEY
gh secret set S3_BUCKET -b "example.com"
gh secret set CLOUDFRONT_DISTRIBUTION_ID -b "E10N3KP20949EC"
gh secret set DOMAIN_NAME -b "example.com"
```

---

## 🔄 How the Workflow Works

### Trigger Conditions

The workflow runs automatically when:
- ✅ Code is pushed to `main` branch
- ✅ Changes are made to source files (`src/**`, `package.json`, etc.)
- ✅ Manually triggered via GitHub Actions UI

### Deployment Steps

1. **Checkout Code** - Downloads repository code
2. **Setup Node.js** - Installs Node.js 20 with npm caching
3. **Install Dependencies** - Runs `npm ci` for clean install
4. **Build Angular App** - Runs `npm run build` for production
5. **Configure AWS** - Sets up AWS credentials
6. **Sync to S3** - Uploads all files except `index.html` with long cache
7. **Upload index.html** - Uploads `index.html` with no-cache headers
8. **Invalidate CloudFront** - Clears CloudFront cache to serve new files
9. **Summary** - Displays deployment information

---

## 🧪 Testing the Workflow

### Test Deployment

1. Make a small change to your code:
```bash
cd client
echo "<!-- Test deployment -->" >> src/app/app.component.html
```

2. Commit and push:
```bash
git add .
git commit -m "test: trigger deployment workflow"
git push origin main
```

3. Watch the deployment:
- Go to GitHub repository
- Click **Actions** tab
- Watch the workflow run

### Manual Trigger

1. Go to **Actions** tab in GitHub
2. Select **Deploy Angular Client to AWS** workflow
3. Click **Run workflow** button
4. Select `main` branch
5. Click **Run workflow**

---

## 📊 Workflow Status Badge

Add this to your README.md to show deployment status:

```markdown
[![Deploy Status](https://github.com/MohammedBourhym/it-support-ticketing/workflows/Deploy%20Angular%20Client%20to%20AWS/badge.svg)](https://github.com/MohammedBourhym/it-support-ticketing/actions)
```

---

## 🐛 Troubleshooting

### Build Fails with Tailwind Errors

The workflow will continue despite Tailwind warnings. If build fails:

1. Check Node.js version matches local environment
2. Clear npm cache: Add step before build:
   ```yaml
   - name: Clear npm cache
     run: npm cache clean --force
   ```

### AWS Authentication Fails

- Verify secrets are correctly set in GitHub
- Check IAM user has correct permissions
- Ensure access keys are not expired

### S3 Upload Fails

- Verify S3 bucket name is correct
- Check bucket policy allows PutObject
- Ensure bucket exists in correct region

### CloudFront Invalidation Fails

- Verify distribution ID is correct
- Check IAM user has CloudFront invalidation permissions
- Wait a few minutes if distribution is still deploying

---

## 🔒 Security Best Practices

### ✅ DO:
- Use IAM user with minimal required permissions
- Rotate AWS access keys regularly (every 90 days)
- Use GitHub Secrets for sensitive data
- Enable branch protection on `main` branch

### ❌ DON'T:
- Never commit AWS credentials to code
- Don't use root AWS account credentials
- Don't give overly broad IAM permissions
- Don't share access keys in plain text

---

## 🚀 Advanced: OIDC Authentication (Recommended)

For enhanced security, use OpenID Connect instead of access keys:

1. Create IAM OIDC provider for GitHub
2. Create IAM role with trust policy
3. Update workflow to use `id-token: write`
4. Remove AWS access key secrets

[AWS OIDC Setup Guide](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services)

---

## 📈 Monitoring Deployments

### View Deployment History

```bash
# List recent deployments
gh run list --workflow=deploy.yml --limit 10

# View specific deployment details
gh run view <run-id>

# View deployment logs
gh run view <run-id> --log
```

### CloudFront Invalidation Status

```bash
# List recent invalidations
aws cloudfront list-invalidations \
  --distribution-id E10N3KP20949EC \
  --max-items 5
```

---

## 📝 Customization

### Deploy to Different Environments

Add environment-specific workflows:

```yaml
# .github/workflows/deploy-staging.yml
on:
  push:
    branches: [develop]

env:
  S3_BUCKET: staging.example.com
  CLOUDFRONT_DISTRIBUTION_ID: ${{ secrets.STAGING_CLOUDFRONT_ID }}
```

### Add Notifications

Add Slack/Discord notifications:

```yaml
- name: Notify on success
  if: success()
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK }}
    payload: |
      {
        "text": "✅ Deployment successful: https://example.com"
      }
```

---

## 🎯 Next Steps

1. ✅ Configure GitHub Secrets
2. ✅ Push code to trigger first deployment
3. ✅ Monitor workflow in Actions tab
4. ✅ Verify website updates at https://example.com
5. 🔜 Set up staging environment
6. 🔜 Add automated tests before deployment
7. 🔜 Configure deployment notifications

---

**Need help?** Check the [GitHub Actions documentation](https://docs.github.com/en/actions) or open an issue.
