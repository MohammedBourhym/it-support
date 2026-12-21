# ALB Ingress Setup Guide - GitOps Practice

This guide walks you through setting up AWS Application Load Balancer (ALB) with Kubernetes Ingress for external access to your IT Support Ticketing System.

## Overview

**What you'll deploy:**
- AWS Load Balancer Controller (using Helm)
- Kubernetes Ingress resource
- Application Load Balancer (provisioned automatically by AWS)

**Architecture:**
```
Internet → ALB → Ingress → Services (user-service, ticket-service, chat-service) → Pods
```

---

## Prerequisites

✅ **Infrastructure (already provisioned):**
- EKS cluster: `ticket-cluster`
- VPC with public subnets: `vpc-0f3f5911cb62f3dc2`
- IAM role: `AmazonEKSLoadBalancerControllerRole`
- OIDC provider configured
- Subnets: `subnet-0b783958851a53d1a`, `subnet-065cd27584ab5dfb0`

✅ **Tools installed:**
- kubectl configured for your EKS cluster
- Helm 3.x
- aws CLI

✅ **Running services:**
- config-server (1/1 Running)
- user-service (1/1 Running)

---

## Step 1: Verify Terraform Infrastructure

The IAM role and policies for ALB Controller are already created via Terraform.

```bash
cd infra
terraform output alb_controller_role_arn
terraform output alb_controller_policy_arn
```

**Expected output:**
```
alb_controller_role_arn = "arn:aws:iam::<AWS_ACCOUNT_ID>:role/AmazonEKSLoadBalancerControllerRole"
alb_controller_policy_arn = "arn:aws:iam::<AWS_ACCOUNT_ID>:policy/AWSLoadBalancerControllerIAMPolicy"
```

---

## Step 2: Install cert-manager (Required Dependency)

The ALB Controller requires cert-manager for webhook certificates.

```bash
# Install cert-manager
kubectl apply -f https://github.com/jetstack/cert-manager/releases/download/v1.13.2/cert-manager.yaml

# Wait for cert-manager to be ready (takes ~2-3 minutes)
kubectl wait --for=condition=Available --timeout=300s \
  deployment/cert-manager -n cert-manager

kubectl wait --for=condition=Available --timeout=300s \
  deployment/cert-manager-webhook -n cert-manager

kubectl wait --for=condition=Available --timeout=300s \
  deployment/cert-manager-cainjector -n cert-manager
```

**Verify installation:**
```bash
kubectl get pods -n cert-manager
```

Expected: All 3 pods Running (cert-manager, cert-manager-webhook, cert-manager-cainjector)

---

## Step 3: Create Service Account with IRSA

Create a ServiceAccount that uses IAM Roles for Service Accounts (IRSA).

**File:** `manifests/alb-controller/serviceaccount.yaml`

```yaml
---
apiVersion: v1
kind: ServiceAccount
metadata:
  labels:
    app.kubernetes.io/component: controller
    app.kubernetes.io/name: aws-load-balancer-controller
  name: aws-load-balancer-controller
  namespace: kube-system
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::<AWS_ACCOUNT_ID>:role/AmazonEKSLoadBalancerControllerRole
```

**Apply:**
```bash
cd manifests/alb-controller
kubectl apply -f serviceaccount.yaml
```

---

## Step 4: Install AWS Load Balancer Controller

Using Helm for easier management and updates.

```bash
# Add EKS Helm repository
helm repo add eks https://aws.github.io/eks-charts
helm repo update

# Install the controller
helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=ticket-cluster \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller \
  --set region=us-east-1 \
  --set vpcId=vpc-0f3f5911cb62f3dc2
```

**Wait for deployment:**
```bash
kubectl wait --for=condition=Available --timeout=120s \
  deployment/aws-load-balancer-controller -n kube-system
```

**Verify installation:**
```bash
kubectl get deployment -n kube-system aws-load-balancer-controller
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller
```

Expected: Deployment shows 2/2 READY, both pods Running

**Check controller logs:**
```bash
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller --tail=50
```

Look for: `"successfully acquired lease"` and no error messages

---

## Step 5: Deploy Ingress Resource

The ingress manifest defines routing rules for your services.

**File:** `manifests/ingress.yaml` (already exists)

Key configurations:
```yaml
metadata:
  annotations:
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/healthcheck-interval-seconds: '30'
spec:
  ingressClassName: alb
  rules:
  - http:
      paths:
      - path: /api/auth
        pathType: Prefix
        backend:
          service:
            name: user-service
            port:
              number: 4000
      # ... other routes
```

**Apply the ingress:**
```bash
cd manifests
kubectl apply -f ingress.yaml
```

---

## Step 6: Monitor ALB Provisioning

ALB provisioning takes 3-5 minutes.

**Watch ingress status:**
```bash
kubectl get ingress -n ticket-app ticket-system-ingress -w
```

Press `Ctrl+C` when you see an ADDRESS appear.

**Check provisioning progress:**
```bash
# View events
kubectl describe ingress -n ticket-app ticket-system-ingress

# Check controller logs
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller --tail=100
```

**Get ALB DNS when ready:**
```bash
kubectl get ingress -n ticket-app ticket-system-ingress \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```

Expected output format:
```
k8s-ticketap-ticketsy-XXXXXXXXXX-XXXXXXXXXX.us-east-1.elb.amazonaws.com
```

---

## Step 7: Test Your ALB

Once the ALB address appears, test the endpoints.

**1. Test from command line:**
```bash
# Set ALB address as variable
ALB_DNS=$(kubectl get ingress -n ticket-app ticket-system-ingress -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

echo "ALB DNS: $ALB_DNS"

# Test login endpoint
curl -X POST http://$ALB_DNS/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<admin-email>","password":"<password>"}'
```

**2. Test from browser:**
Open: `http://<ALB-DNS>/api/auth/login`

**3. Test all routes:**
```bash
# User service routes
curl http://$ALB_DNS/api/users
curl http://$ALB_DNS/api/companies
curl http://$ALB_DNS/api/agents
curl http://$ALB_DNS/api/admins
curl http://$ALB_DNS/api/customers

# Should return 503 (services not deployed yet)
curl http://$ALB_DNS/api/tickets
curl http://$ALB_DNS/api/chats
```

---

## GitOps Best Practices

### 1. Version Control All Manifests

Commit these files to your repository:
```bash
git add manifests/alb-controller/
git add manifests/ingress.yaml
git add infra/ALB-Controller/main.tf
git commit -m "Add ALB Controller and Ingress configuration"
git push origin main
```

### 2. Infrastructure as Code

The IAM role and policies are defined in Terraform:
```
infra/ALB-Controller/main.tf
```

**To update IAM permissions:**
```bash
cd infra
terraform plan
terraform apply
```

### 3. Declarative Configuration

All Kubernetes resources are defined in YAML manifests:
- `manifests/alb-controller/serviceaccount.yaml` - IRSA configuration
- `manifests/ingress.yaml` - ALB and routing rules
- `manifests/user-service.yaml` - Backend service
- `manifests/config-server.yaml` - Config service

### 4. Helm for Controller Management

Update controller version:
```bash
helm upgrade aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --reuse-values
```

Uninstall if needed:
```bash
helm uninstall aws-load-balancer-controller -n kube-system
```

---

## Troubleshooting

### Issue 1: ALB Not Creating

**Symptoms:**
```
Warning  FailedBuildModel  Failed build model due to couldn't auto-discover subnets
```

**Solution:** Check IAM permissions in Terraform
```bash
cd infra
terraform state show module.alb_controller.aws_iam_policy.alb_controller
```

Ensure policy includes:
- `ec2:DescribeRouteTables`
- `elasticloadbalancing:DescribeListenerAttributes`

**Fix and reapply:**
```bash
terraform apply
kubectl rollout restart deployment aws-load-balancer-controller -n kube-system
```

### Issue 2: Ingress Shows No Address

**Check controller status:**
```bash
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller
```

**Common causes:**
- Controller pods not running
- IAM permissions missing
- Subnet tags incorrect

**Verify subnet tags:**
```bash
aws ec2 describe-subnets --subnet-ids subnet-0b783958851a53d1a subnet-065cd27584ab5dfb0 \
  --query 'Subnets[*].[SubnetId,Tags]'
```

Required tags:
- `kubernetes.io/role/elb=1`
- `kubernetes.io/cluster/ticket-cluster=shared`

### Issue 3: 503 Service Unavailable

**Symptoms:** ALB returns 503 for all requests

**Check target health:**
```bash
# Get target group ARN from AWS console or:
aws elbv2 describe-target-groups \
  --names k8s-ticketap-userserv-* \
  --query 'TargetGroups[0].TargetGroupArn'

# Check health
aws elbv2 describe-target-health \
  --target-group-arn <ARN>
```

**Common causes:**
- Pods not running (check: `kubectl get pods -n ticket-app`)
- Service selector mismatch
- Security group blocking traffic

### Issue 4: Controller Keeps Restarting

**Check logs:**
```bash
kubectl logs -n kube-system deployment/aws-load-balancer-controller --previous
```

**Verify IRSA configuration:**
```bash
kubectl describe sa -n kube-system aws-load-balancer-controller
```

Should show annotation: `eks.amazonaws.com/role-arn`

---

## Advanced Configuration

### Adding SSL/TLS (HTTPS)

1. **Create ACM certificate:**
```bash
aws acm request-certificate \
  --domain-name ticketing.yourdomain.com \
  --validation-method DNS \
  --region us-east-1
```

2. **Update ingress annotations:**
```yaml
annotations:
  alb.ingress.kubernetes.io/scheme: internet-facing
  alb.ingress.kubernetes.io/target-type: ip
  alb.ingress.kubernetes.io/listen-ports: '[{"HTTP": 80}, {"HTTPS": 443}]'
  alb.ingress.kubernetes.io/ssl-redirect: '443'
  alb.ingress.kubernetes.io/certificate-arn: arn:aws:acm:<REGION>:<AWS_ACCOUNT_ID>:certificate/<CERT_ID>
```

### Adding Custom Domain (Route53)

1. **Get ALB DNS:**
```bash
ALB_DNS=$(kubectl get ingress -n ticket-app ticket-system-ingress \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
```

2. **Create Route53 record:**
```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id YOUR-ZONE-ID \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "ticketing.yourdomain.com",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [{"Value": "'$ALB_DNS'"}]
      }
    }]
  }'
```

### Adding WAF Protection

```yaml
annotations:
  alb.ingress.kubernetes.io/wafv2-acl-arn: arn:aws:wafv2:<REGION>:<AWS_ACCOUNT_ID>:regional/webacl/<WAF_ACL_ID>
```

---

## Verification Checklist

Before considering setup complete, verify:

- [ ] cert-manager pods are Running (3/3)
- [ ] ALB Controller deployment shows 2/2 READY
- [ ] ServiceAccount has correct IAM role annotation
- [ ] Ingress shows ADDRESS (ALB DNS)
- [ ] ALB appears in AWS Console (EC2 → Load Balancers)
- [ ] Target groups show healthy targets
- [ ] curl requests to ALB return expected responses
- [ ] All routes defined in ingress are accessible

---

## Quick Reference

**Important Commands:**
```bash
# Check ALB Controller status
kubectl get deployment -n kube-system aws-load-balancer-controller

# View controller logs
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller --tail=100

# Check ingress status
kubectl get ingress -n ticket-app

# Describe ingress (see events)
kubectl describe ingress -n ticket-app ticket-system-ingress

# Get ALB DNS
kubectl get ingress -n ticket-app ticket-system-ingress -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# Restart controller
kubectl rollout restart deployment aws-load-balancer-controller -n kube-system

# Check target groups in AWS
aws elbv2 describe-target-groups --region us-east-1 | grep k8s-ticketap
```

**Important Files:**
```
manifests/alb-controller/serviceaccount.yaml  - IRSA configuration
manifests/ingress.yaml                         - ALB routing rules
infra/ALB-Controller/main.tf                  - IAM roles and policies
```

**AWS Resources Created:**
- Application Load Balancer: `k8s-ticketap-ticketsy-*`
- Target Groups: `k8s-ticketap-userserv-*`, `k8s-ticketap-ticketse-*`, etc.
- Security Groups: `k8s-ticketap-ticketsy-*`
- Listener: Port 80 (HTTP)
- Listener Rules: Path-based routing

---

## Next Steps

After ALB is working:

1. **Deploy remaining services:**
   - ticket-service
   - chat-service

2. **Add SSL/TLS certificate** (recommended for production)

3. **Configure custom domain** with Route53

4. **Set up monitoring:**
   - CloudWatch alarms for ALB metrics
   - Target health monitoring
   - Request count and latency

5. **Enable access logs:**
```yaml
annotations:
  alb.ingress.kubernetes.io/load-balancer-attributes: access_logs.s3.enabled=true,access_logs.s3.bucket=your-bucket
```

6. **Add WAF protection** (optional)

7. **Deploy frontend** to S3 + CloudFront (already in `client/infra/`)

---

## Summary

You've successfully set up:

✅ AWS Load Balancer Controller using Helm (GitOps practice)
✅ IRSA (IAM Roles for Service Accounts) for secure AWS API access
✅ Kubernetes Ingress with automatic ALB provisioning
✅ Path-based routing for microservices
✅ External access to your IT Support Ticketing System

**Your ALB DNS:**
```
k8s-ticketapp-ticketsy-xxxxxxxxxx-xxxxxxxxxx.us-east-1.elb.amazonaws.com
```

**Accessible endpoints:**
- `http://<ALB-DNS>/api/auth/login` - Authentication
- `http://<ALB-DNS>/api/users` - User management
- `http://<ALB-DNS>/api/companies` - Company management
- `http://<ALB-DNS>/api/tickets` - Ticket management (when deployed)
- `http://<ALB-DNS>/api/chats` - Chat service (when deployed)

All infrastructure is defined as code and versioned in Git - true GitOps! 🚀
