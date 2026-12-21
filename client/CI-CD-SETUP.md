# 🚀 CI/CD Automated Deployment Setup Complete!

Your Angular client now has automated deployment to AWS using GitHub Actions.

---

## 📂 What Was Created

```
.github/
  workflows/
    ├── deploy.yml          # GitHub Actions workflow
    └── README.md           # Detailed setup guide
setup-github-secrets.sh     # Helper script to configure secrets
deploy.sh                   # Manual deployment script
```

---

## 🎯 Quick Start (3 Steps)

### Step 1: Set Up GitHub Secrets

**Option A: Using the helper script (Recommended)**

```bash
cd client

# Install GitHub CLI if not already installed
# sudo apt install gh   # Ubuntu/Debian
# brew install gh       # macOS

# Authenticate with GitHub
gh auth login

# Run the setup script
./setup-github-secrets.sh
```

**Option B: Manual setup via GitHub web UI**

1. Go to: https://github.com/MohammedBourhym/it-support-ticketing/settings/secrets/actions
2. Click **New repository secret** and add:

```
AWS_ACCESS_KEY_ID           = (Your AWS access key)
AWS_SECRET_ACCESS_KEY       = (Your AWS secret key)
S3_BUCKET                   = example.com
CLOUDFRONT_DISTRIBUTION_ID  = E10N3KP20949EC
DOMAIN_NAME                 = example.com
```

### Step 2: Create AWS IAM User

1. Go to AWS Console → IAM → Users → Create User
2. Username: `github-actions-deployer`
3. Attach policies:
   - `AmazonS3FullAccess`
   - `CloudFrontFullAccess`
4. Create Access Key → Download credentials
5. Add to GitHub Secrets (from Step 1)

### Step 3: Test the Deployment

```bash
cd client

# Make a test change
echo "<!-- CI/CD Test -->" >> src/index.html

# Commit and push to trigger deployment
git add .
git commit -m "ci: setup automated deployment"
git push origin main

# Watch the deployment
gh run watch
```

---

## 🔄 How It Works

### Automatic Deployment

Every time you push to `main` branch:

1. ✅ GitHub Actions detects the push
2. ✅ Checks out your code
3. ✅ Installs Node.js and dependencies
4. ✅ Builds Angular app (`npm run build`)
5. ✅ Uploads files to S3
6. ✅ Invalidates CloudFront cache
7. ✅ Your site is updated at https://example.com

**Time:** ~3-5 minutes per deployment

---

## 📊 Monitoring Deployments

### View Deployment Status

```bash
# List recent deployments
gh run list --workflow=deploy.yml

# Watch live deployment
gh run watch

# View specific deployment
gh run view <run-id> --log
```

### Check on GitHub

Go to: https://github.com/MohammedBourhym/it-support-ticketing/actions

---

## 🛠️ Manual Deployment (Alternative)

If you prefer to deploy manually:

```bash
cd client

# Run the deployment script
./deploy.sh
```

This does the same as GitHub Actions but runs locally.

---

## 🎨 Workflow Features

✅ **Automatic Trigger** - Deploys on push to main  
✅ **Manual Trigger** - Can trigger manually from GitHub UI  
✅ **Smart Caching** - Static files cached for 1 year  
✅ **No-Cache HTML** - index.html always fresh  
✅ **CloudFront Invalidation** - Cache cleared automatically  
✅ **Build Optimization** - Uses npm cache for faster builds  
✅ **Deployment Summary** - Shows URL and distribution ID  

---

## 🔐 Security Best Practices

✅ Use minimal IAM permissions (see custom policy in `.github/workflows/README.md`)  
✅ Rotate AWS keys every 90 days  
✅ Never commit credentials to code  
✅ Use GitHub branch protection on `main`  
✅ Enable 2FA on GitHub and AWS accounts  

---

## 🐛 Troubleshooting

### Deployment Fails

1. Check GitHub Actions logs
2. Verify secrets are set correctly
3. Ensure IAM user has correct permissions
4. Check AWS CLI works locally

### Build Fails

- Check Node.js version (should be 20)
- Verify `npm ci` works locally
- Check for missing dependencies

### Files Not Updating

- Wait 5-10 minutes for CloudFront invalidation
- Clear browser cache (Ctrl+Shift+R)
- Check CloudFront distribution status

---

## 📚 Additional Resources

- **Workflow Details**: `.github/workflows/README.md`
- **Deployment Guide**: `infra/DEPLOYMENT_GUIDE.md`
- **GitHub Actions Docs**: https://docs.github.com/en/actions
- **AWS S3 Docs**: https://docs.aws.amazon.com/s3/
- **CloudFront Docs**: https://docs.aws.amazon.com/cloudfront/

---

## 🎯 What's Next?

1. ✅ Configure GitHub Secrets
2. ✅ Create AWS IAM User  
3. ✅ Push code to trigger first deployment
4. 🔜 Set up staging environment
5. 🔜 Add automated tests
6. 🔜 Configure deployment notifications (Slack/Discord)
7. 🔜 Add blue-green deployment strategy

---

## 📈 Deployment Architecture

```
GitHub Push (main branch)
    ↓
GitHub Actions Runner
    ↓
Build Angular App
    ↓
Upload to S3 (example.com)
    ↓
Invalidate CloudFront Cache
    ↓
Website Updated (https://example.com)
```

---

## ✅ Current Configuration

```yaml
Domain:         example.com
S3 Bucket:      example.com
CloudFront ID:  E10N3KP20949EC
Region:         us-east-1
Node Version:   20
```

---

**Ready to deploy?** Follow Step 1 above to get started! 🚀
