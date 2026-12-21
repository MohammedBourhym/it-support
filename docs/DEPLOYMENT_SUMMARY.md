# 🚀 IT Support Ticketing System - Deployment Summary

## Overview
Full-stack ticketing system deployed on AWS with Infrastructure as Code.

**Tech Stack:** Angular 17+ (Frontend) | Spring Boot 3.3.5 (Backend) | PostgreSQL (RDS) | Kubernetes (EKS)

---

## 📋 Prerequisites

```bash
# Required tools
- AWS CLI configured
- kubectl
- terraform
- docker
- Node.js & npm
```

---

## 🏗️ Infrastructure Deployment

### 1. Deploy Backend Infrastructure (EKS, RDS, VPC, ECR)

```bash
cd infra/

# Initialize Terraform
terraform init

# Review and apply
terraform apply

# Get outputs
terraform output
```

**Creates:**
- VPC with public/private subnets
- EKS cluster (ticket-cluster)
- 3 RDS PostgreSQL databases (userdb, ticketdb, chatdb)
- ECR repositories for Docker images
- IAM roles and security groups

---

### 2. Configure kubectl

```bash
# Update kubeconfig
aws eks update-kubeconfig --name ticket-cluster --region us-east-1

# Verify connection
kubectl get nodes
```

---

### 3. Deploy AWS Load Balancer Controller

```bash
cd manifests/alb-controller/

# Install ALB controller
./install.sh

# Verify deployment
kubectl get pods -n kube-system | grep aws-load-balancer-controller
```

---

### 4. Build & Push Docker Images

```bash
cd server/services/

# For each service (config-server, user-service, ticket-service, chat-service)
cd user-service/

# Build image
docker build -t user-service:v1.0.1 .

# Tag for ECR
docker tag user-service:v1.0.1 <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/user-service:v1.0.1

# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com

# Push to ECR
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/user-service:v1.0.1
```

---

### 5. Deploy Backend Services to Kubernetes

```bash
cd manifests/

# Create namespace and secrets
kubectl apply -f namespace.yaml
kubectl apply -f secrets.yaml

# Deploy services
kubectl apply -f config-server.yaml
kubectl apply -f user-service.yaml
kubectl apply -f ticket-service.yaml
kubectl apply -f chat-service.yaml

# Deploy ingress (creates ALB)
kubectl apply -f ingress.yaml

# Check deployment
kubectl get all -n ticket-app
kubectl get ingress -n ticket-app
```

---

### 6. Configure DNS

```bash
# Get ALB DNS name
kubectl get ingress -n ticket-app ticket-system-ingress -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# In Route53, create CNAME record:
# api.example.com -> k8s-ticketap-ticketsy-xxx.us-east-1.elb.amazonaws.com
```

---

### 7. Deploy Frontend (CloudFront + S3)

```bash
cd client/infra/

# Initialize Terraform
terraform init

# Deploy infrastructure
terraform apply

# Build Angular app
cd ..
npm install
npm run build

# Deploy to S3
./deploy.sh
```

**Creates:**
- S3 bucket for static hosting
- CloudFront distribution with SSL
- Route53 DNS records
- ACM SSL certificate

---

## ✅ Verify Deployment

### Backend API
```bash
curl https://api.example.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "<admin-email>", "password": "<password>"}' | jq
```

### Frontend
```bash
# Open browser
https://example.com

# Login credentials:
Email: <admin-email>
Password: <password>
```

### Kubernetes Status
```bash
kubectl get pods -n ticket-app
kubectl logs -f deployment/user-service -n ticket-app
```

---

## 🗑️ Teardown

### Delete Backend Infrastructure
```bash
cd infra/

# Delete Kubernetes resources first
kubectl delete -f manifests/

# Destroy infrastructure
terraform destroy
```

### Delete Frontend Infrastructure
```bash
cd client/infra/
terraform destroy
```

---

## 📦 Key Resources

**Backend:**
- EKS Cluster: `ticket-cluster`
- Namespace: `ticket-app`
- API Domain: `api.example.com`
- ECR: `<AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com`

**Frontend:**
- Domain: `example.com`
- CloudFront: Global CDN
- S3 Bucket: `example.com`

**Credentials:**
- Admin: use a demo account you created locally (do not publish real credentials)

---

## 💰 Estimated Cost

- **EKS:** ~$70/month (cluster) + EC2 nodes
- **RDS:** ~$15-30/month per database
- **CloudFront + S3:** ~$5-10/month
- **Other:** ~$10/month (ALB, Route53, ECR)

**Total: ~$150-200/month** (can be optimized with smaller instances)

---

## 🎯 Quick Commands Reference

```bash
# Check all pods
kubectl get all -n ticket-app

# View logs
kubectl logs -f deployment/user-service -n ticket-app

# Restart deployment
kubectl rollout restart deployment/user-service -n ticket-app

# Scale deployment
kubectl scale deployment/user-service -n ticket-app --replicas=3

# Get ingress details
kubectl describe ingress ticket-system-ingress -n ticket-app

# Update DNS
aws route53 list-hosted-zones
```

---

**Deployment Status:** ✅ Production Ready
