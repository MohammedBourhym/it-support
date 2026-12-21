# 🎯 IT Support Ticketing System - Complete Demo Guide

**Duration:** 7 minutes  
**Presenter:** Mohammed Bourhym  
**Date:** December 11, 2025  
**Project:** Full-Stack IT Support Ticketing System on AWS

---

## 🎬 Demo Script Overview

**[0:00-1:00]** Introduction & Architecture  
**[1:00-2:30]** AWS Infrastructure Walkthrough  
**[2:30-4:30]** Live Application Demo  
**[4:30-6:00]** Technical Implementation  
**[6:00-7:00]** Key Achievements & Q&A

---

## 1️⃣ Introduction & Architecture (1 minute)

### Opening Statement
"I've deployed a complete IT Support Ticketing System with a modern microservices architecture on AWS. The solution features an Angular frontend on CloudFront CDN, Spring Boot microservices on EKS, and PostgreSQL databases on RDS - all secured with SSL/TLS and managed through Infrastructure as Code."

### Architecture at a Glance
```
Users (HTTPS) → CloudFront CDN → S3 (Frontend)
                     ↓
Users (HTTPS) → Route53 → ALB → EKS Cluster → RDS
                                  ├─ config-server
                                  ├─ user-service
                                  ├─ ticket-service*
                                  └─ chat-service*
```

### Tech Stack
- **Frontend:** Angular 17+, TailwindCSS, TypeScript
- **Backend:** Spring Boot 3.3.5, Java 17, WebSocket
- **Cloud:** AWS EKS, RDS PostgreSQL, ECR, CloudFront, S3
- **IaC:** Terraform, Kubernetes manifests
- **Cost:** ~$5-10/month

---

## 2️⃣ AWS Infrastructure Walkthrough (1.5 minutes)

### Quick AWS Console Tour

**Open AWS Console in browser with these tabs pre-loaded:**
```
┌─────────────────────────────────────────────────────────────┐
│                         Internet                            │
└─────────────┬───────────────────────────┬───────────────────┘
              │                           │
              │ HTTPS (443)              │ HTTPS (443)
              │                           │
   ┌──────────▼────────────┐   ┌─────────▼──────────────┐
   │  example.com      │   │  api.example.com   │
   │  (CloudFront + S3)    │   │  (AWS ALB)            │
   │  Angular Frontend     │   │  SSL Certificate (ACM) │
   └───────────────────────┘   └─────────┬──────────────┘
                                         │
                                         │ Internal
                                         │
                          ┌──────────────▼────────────────┐
                          │     AWS EKS Cluster          │
                          │    (ticket-cluster)          │
                          │                              │
                          │  ┌────────────────────────┐  │
                          │  │   config-server:8888   │  │
                          │  └────────────────────────┘  │
                          │                              │
                          │  ┌────────────────────────┐  │
                          │  │   user-service:4000    │  │
                          │  │  - Auth & Users        │  │
                          │  │  - Companies           │  │
                          │  └────────────────────────┘  │
                          │                              │
                          │  ┌────────────────────────┐  │
                          │  │  ticket-service:4001   │  │
                          │  │  (Ready to deploy)     │  │
                          │  └────────────────────────┘  │
                          │                              │
                          │  ┌────────────────────────┐  │
                          │  │   chat-service:4003    │  │
                          │  │  (Ready to deploy)     │  │
                          │  └────────────────────────┘  │
                          └──────────────┬───────────────┘
                                         │
                          ┌──────────────▼───────────────┐
                          │      Amazon RDS              │
                          │   PostgreSQL Databases       │
                          │  - userdb                    │
                          │  - ticketdb                  │
                          │  - chatdb                    │
                          └──────────────────────────────┘
```

**Key Points to Mention:**
- Microservices architecture for scalability
- Centralized configuration management
- Separate databases for each service
- SSL/TLS encryption end-to-end
- Production-ready infrastructure

---

## 3. AWS Infrastructure Demo (3-4 minutes)

### AWS Console Navigation

#### A. EKS Cluster
```bash
# Open AWS Console: https://console.aws.amazon.com/eks/
```
**Show:**
1. Navigate to: **EKS → Clusters → ticket-cluster**
2. Point out:
   - Cluster version: 1.28+
   - Status: Active
   - VPC configuration
   - Node groups

**Terminal Command:**
```bash
kubectl get nodes
# Shows: 3 worker nodes running
```

#### B. ECR (Container Registry)
```bash
# Open AWS Console: https://console.aws.amazon.com/ecr/
```
**Show:**
1. Navigate to: **ECR → Repositories**
2. Point out repositories:
   - `config-server`
   - `user-service`
   - `ticket-service`
   - `chat-service`
3. Show image tags: `latest`, `v1.0.1`, etc.

**Terminal Command:**
```bash
aws ecr describe-repositories --query 'repositories[].repositoryName' --output table
```

#### C. RDS Databases
```bash
# Open AWS Console: https://console.aws.amazon.com/rds/
```
**Show:**
1. Navigate to: **RDS → Databases**
2. Point out three databases:
   - `ticket-user-db` (userdb)
   - `ticket-ticket-db` (ticketdb)
   - `ticket-chat-db` (chatdb)
3. Show: PostgreSQL 16.x, Multi-AZ disabled (dev), Encrypted

**Terminal Command:**
```bash
aws rds describe-db-instances --query 'DBInstances[?contains(DBInstanceIdentifier, `ticket`)].{Name:DBInstanceIdentifier,Engine:Engine,Status:DBInstanceStatus}' --output table
```

#### D. Load Balancer (ALB)
```bash
# Open AWS Console: https://console.aws.amazon.com/ec2/
```
**Show:**
1. Navigate to: **EC2 → Load Balancers**
2. Find: `k8s-ticketap-ticketsy-*`
3. Point out:
   - Scheme: Internet-facing
   - Listeners: HTTP (80), HTTPS (443)
   - Target Groups: Healthy targets
   - SSL Certificate from ACM

**Terminal Command:**
```bash
kubectl get ingress -n ticket-app ticket-system-ingress
```

#### E. Route53 DNS
```bash
# Open AWS Console: https://console.aws.amazon.com/route53/
```
**Show:**
1. Navigate to: **Route53 → Hosted zones → example.com**
2. Show records:
   - `example.com` → CloudFront
   - `api.example.com` → ALB CNAME
3. Explain SSL certificate validation records

#### F. Certificate Manager (ACM)
```bash
# Open AWS Console: https://console.aws.amazon.com/acm/
```
**Show:**
1. Navigate to: **ACM → Certificates**
2. Show certificate for `*.example.com`
3. Status: Issued
4. Used by: ALB and CloudFront

---

## 4. Kubernetes Resources Demo (2-3 minutes)

### Terminal Commands to Execute

```bash
# Switch to correct context
export KUBECONFIG=~/.kube/config

# Show all namespaces
kubectl get namespaces
# Highlight: ticket-app, kube-system

# Show deployments in ticket-app namespace
kubectl get deployments -n ticket-app
# Expected output:
# NAME             READY   UP-TO-DATE   AVAILABLE   AGE
# config-server    1/1     1            1           Xh
# user-service     1/1     1            1           Xh

# Show pods status
kubectl get pods -n ticket-app
# All should be Running with 1/1 ready

# Show services
kubectl get services -n ticket-app
# Show ClusterIP services for internal communication

# Show ingress details
kubectl describe ingress ticket-system-ingress -n ticket-app
# Point out:
# - SSL certificate ARN
# - Routes: /api/auth, /api/v1, /api/users, /api/companies
# - ALB address

# Show AWS Load Balancer Controller
kubectl get pods -n kube-system | grep aws-load-balancer-controller
# Shows 2/2 replicas running

# Show secrets (without revealing values)
kubectl get secrets -n ticket-app
# Point out: db-credentials, aws-credentials
```

---

## 5. Application Demonstration (3-4 minutes)

### A. Frontend Application
**Open Browser:** https://example.com

**Show:**
1. Login page loads securely (SSL padlock icon)
2. Responsive design
3. Professional UI

**Login Credentials:**
```
Email: <admin-email>
Password: <password>
Role: ADMIN
```

### B. API Testing (Postman or cURL)

#### Test 1: Login API
```bash
curl -X POST https://api.example.com/api/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: https://example.com" \
  -d '{
    "email": "<admin-email>",
    "password": "<password>"
  }' | jq
```

**Expected Output:**
```json
{
  "accessToken": "eyJhbGci...",
  "user": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "name": "Demo Admin",
    "email": "<admin-email>",
    "role": "ADMIN"
  }
}
```

**Point out:**
- HTTPS encryption
- CORS headers properly configured
- JWT token generation

#### Test 2: Get User Details
```bash
# Save token from previous request
TOKEN="<paste-token-here>"

curl -X GET https://api.example.com/api/v1/users/660e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Origin: https://example.com" | jq
```

#### Test 3: Get Companies
```bash
curl -X GET https://api.example.com/api/v1/companies \
  -H "Authorization: Bearer $TOKEN" \
  -H "Origin: https://example.com" | jq '.data | length'
# Should return: 19 companies
```

#### Test 4: CORS Preflight
```bash
curl -X OPTIONS https://api.example.com/api/auth/login \
  -H "Origin: https://example.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type" -i
```

**Expected Headers:**
```
HTTP/2 200
access-control-allow-origin: https://example.com
access-control-allow-methods: GET,POST,PUT,DELETE,PATCH,OPTIONS
access-control-allow-credentials: true
access-control-max-age: 3600
```

---

## 6. Infrastructure as Code (1-2 minutes)

### Show Terraform Code Structure

```bash
cd ~/codeProjects/ticket

# Show main infrastructure directory
tree -L 2 infra/
```

**Point out:**
```
infra/
├── main.tf                 # Main infrastructure configuration
├── VPC/                    # Network infrastructure
├── EKS/                    # Kubernetes cluster
├── RDS/                    # Databases
├── ECR/                    # Container registry
├── IAM/                    # Identity and access management
├── ALB-Controller/         # Load balancer controller IAM
└── S3/                     # Storage for state files
```

**Show a Terraform file:**
```bash
cat infra/EKS/main.tf | head -30
```

### Show Kubernetes Manifests

```bash
ls -l manifests/
```

**Files to highlight:**
- `namespace.yaml` - Application namespace
- `config-server.yaml` - Centralized configuration
- `user-service.yaml` - User management service
- `ingress.yaml` - External access and SSL
- `secrets.yaml` - Secure credentials
- `alb-controller/` - ALB controller setup

---

## 7. Security & Best Practices (1-2 minutes)

### Security Features Implemented

**1. Network Security:**
```bash
# Show security groups (AWS Console or CLI)
aws ec2 describe-security-groups --filters "Name=group-name,Values=*ticket*" --query 'SecurityGroups[].{Name:GroupName,ID:GroupId}' --output table
```

**2. Secrets Management:**
```bash
# Secrets are stored in Kubernetes Secrets (base64 encoded)
kubectl get secrets -n ticket-app db-credentials -o yaml | grep -A 3 "data:"
# Values are redacted/encrypted
```

**3. SSL/TLS:**
- End-to-end encryption
- ACM-managed certificates
- Automatic renewal
- HTTPS-only communication

**4. CORS Configuration:**
- Origin validation
- Credentials support
- Preflight caching
- Exposed headers for JWT

**5. Database Security:**
- Private subnets
- Security group restrictions
- Encrypted at rest
- Separate databases per service

---

## 8. Monitoring & Logs (1 minute)

### Check Pod Logs

```bash
# Config Server logs
kubectl logs -n ticket-app deployment/config-server --tail=20

# User Service logs
kubectl logs -n ticket-app deployment/user-service --tail=20

# Watch live logs
kubectl logs -n ticket-app deployment/user-service -f
```

### Check Resource Usage

```bash
# Get resource usage
kubectl top nodes
kubectl top pods -n ticket-app
```

---

## 9. Deployment Process Overview (1-2 minutes)

### Show the Deployment Workflow

**1. Build Docker Image:**
```bash
cd ~/codeProjects/ticket/server/services/user-service

# Build
docker build -t user-service:v1.0.1 .

# Tag for ECR
docker tag user-service:v1.0.1 \
  <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/user-service:v1.0.1

# Push to ECR
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/user-service:v1.0.1
```

**2. Deploy to Kubernetes:**
```bash
cd ~/codeProjects/ticket/manifests

# Apply configuration
kubectl apply -f namespace.yaml
kubectl apply -f secrets.yaml
kubectl apply -f config-server.yaml
kubectl apply -f user-service.yaml
kubectl apply -f ingress.yaml

# Verify deployment
kubectl rollout status deployment/user-service -n ticket-app
```

**3. Update DNS (if needed):**
```bash
# Get ALB address
kubectl get ingress -n ticket-app ticket-system-ingress \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'

# Update Route53 via AWS Console or CLI
```

---

## 10. Future Enhancements (1 minute)

### Planned Features

**1. Additional Microservices:**
- Ticket Service (ready to deploy)
- Chat Service with WebSocket (ready to deploy)
- Notification Service

**2. Observability:**
- Prometheus for metrics
- Grafana for visualization
- ELK stack for log aggregation

**3. CI/CD Pipeline:**
- GitHub Actions
- Automated testing
- Blue-green deployments

**4. Scalability:**
- Horizontal Pod Autoscaling (HPA)
- Cluster autoscaling
- Read replicas for databases

---

## 11. Troubleshooting & Maintenance

### Common Commands for Monitoring

```bash
# Check pod health
kubectl get pods -n ticket-app -w

# Describe pod for issues
kubectl describe pod <pod-name> -n ticket-app

# Check events
kubectl get events -n ticket-app --sort-by='.lastTimestamp'

# Restart deployment
kubectl rollout restart deployment/user-service -n ticket-app

# Scale deployment
kubectl scale deployment/user-service -n ticket-app --replicas=3

# Check ingress events
kubectl describe ingress ticket-system-ingress -n ticket-app

# Check ALB controller logs
kubectl logs -n kube-system deployment/aws-load-balancer-controller
```

---

## 12. Closing Statement

### Summary
"This demonstrates a production-ready microservices application deployed on AWS EKS with:
- **High availability** through Kubernetes orchestration
- **Security** with SSL/TLS encryption and proper CORS
- **Scalability** through containerization and load balancing
- **Maintainability** with Infrastructure as Code
- **Professional deployment** following industry best practices"

### Key Achievements
✅ Fully functional user authentication and management  
✅ Secure HTTPS communication with custom domain  
✅ Kubernetes orchestration with AWS EKS  
✅ Infrastructure managed as code with Terraform  
✅ Production-grade load balancing with AWS ALB  
✅ Separate RDS databases for each microservice  
✅ Ready for horizontal scaling and additional services  

---

## Quick Reference

### URLs
- **Frontend:** https://example.com
- **API Base:** https://api.example.com
- **AWS Console:** https://console.aws.amazon.com

### Test Credentials
- **Admin:** use a demo account you created locally (do not publish real credentials)

### AWS Resources
- **Region:** us-east-1
- **EKS Cluster:** ticket-cluster
- **Namespace:** ticket-app
- **ECR:** <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com

### Key Commands
```bash
# Cluster access
kubectl config use-context ticket-cluster
kubectl get all -n ticket-app

# Check deployment
kubectl get deployments -n ticket-app
kubectl get pods -n ticket-app
kubectl get ingress -n ticket-app

# View logs
kubectl logs -f deployment/user-service -n ticket-app

# AWS CLI
aws eks update-kubeconfig --name ticket-cluster --region us-east-1
aws ecr list-images --repository-name user-service
aws rds describe-db-instances --query 'DBInstances[?contains(DBInstanceIdentifier, `ticket`)]'
```

---

## Demo Tips

1. **Before Recording:**
   - Clear browser cache
   - Open all AWS console tabs in advance
   - Test all commands in a dry run
   - Ensure DNS has propagated (wait 10 minutes after any changes)
   - Have Postman collection ready with saved requests

2. **During Recording:**
   - Speak clearly and explain each step
   - Show the browser address bar to prove SSL
   - Zoom in on important terminal output
   - Pause briefly after each command for visual clarity
   - Highlight key metrics (pod counts, response times)

3. **Screen Layout:**
   - Use split screen: Browser on left, Terminal on right
   - Increase terminal font size for visibility
   - Use `clear` command between major sections

4. **Backup Plan:**
   - Have screenshots ready in case of connectivity issues
   - Pre-record complex terminal sequences
   - Keep the AWS console open in multiple tabs

---

Good luck with your demo! 🚀
