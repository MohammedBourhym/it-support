# Step-by-Step Deployment and Validation Guide

This guide provides a methodical approach to deploy each service individually and validate it works before proceeding to the next one.

## 📋 Pre-Deployment Checklist

### 1. Verify Infrastructure is Ready

```bash
cd infra

# Check Terraform state
terraform state list

# Verify outputs
terraform output eks_cluster_name
terraform output rds_endpoints
terraform output ecr_repository_urls
```

Expected outputs:
- ✅ EKS cluster: `ticket-cluster`
- ✅ 3 RDS endpoints (userdb, ticketdb, chatdb)
- ✅ 4 ECR repositories (user-service, ticket-service, chat-service, config-server)

### 2. Verify Docker Images Exist

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com

# Check each image
aws ecr describe-images --repository-name ticket/config-server --region us-east-1
aws ecr describe-images --repository-name ticket/user-service --region us-east-1
aws ecr describe-images --repository-name ticket/ticket-service --region us-east-1
aws ecr describe-images --repository-name ticket/chat-service --region us-east-1
```

**If images don't exist**, build and push them:
```bash
cd server/services

# Build config-server
cd config-server
mvn clean package -DskipTests
docker build -t <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/config-server:v1.0.0 .
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/config-server:v1.0.0

# Build user-service
cd ../user-service
mvn clean package -DskipTests
docker build -t <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/user-service:v1.0.0 .
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/user-service:v1.0.0

# Build ticket-service
cd ../ticket-service
mvn clean package -DskipTests
docker build -t <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/ticket-service:v1.0.0 .
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/ticket-service:v1.0.0

# Build chat-service
cd ../chat-service
mvn clean package -DskipTests
docker build -t <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/chat-service:v1.0.0 .
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/ticket/chat-service:v1.0.0
```

### 3. Configure kubectl

```bash
# Update kubeconfig
aws eks update-kubeconfig --region us-east-1 --name ticket-cluster

# Test connection
kubectl cluster-info
kubectl get nodes
```

### 4. Verify AWS Load Balancer Controller

```bash
# Check if installed
kubectl get deployment -n kube-system aws-load-balancer-controller

# If not installed, follow AWS documentation:
# https://docs.aws.amazon.com/eks/latest/userguide/aws-load-balancer-controller.html
```

---

## 🚀 Phase 1: Deploy Base Infrastructure

### Step 1.1: Create Namespace

```bash
cd manifests

kubectl apply -f namespace.yaml
```

**Validation:**
```bash
kubectl get namespace ticket-app
```

Expected: STATUS = Active

### Step 1.2: Update and Apply Secrets

```bash
# Auto-update from Terraform (recommended)
./update-secrets.sh

# OR manually edit secrets.yaml and then apply
kubectl apply -f secrets.yaml
```

**Validation:**
```bash
kubectl get secrets -n ticket-app
kubectl describe secret aws-credentials -n ticket-app
kubectl describe secret db-credentials -n ticket-app
```

Expected: Both secrets should exist with correct number of keys

---

## 🚀 Phase 2: Deploy Config Server (Critical First!)

Config Server must be deployed first as all other services depend on it.

### Step 2.1: Deploy Config Server

```bash
kubectl apply -f config-server.yaml
```

### Step 2.2: Wait for Config Server to be Ready

```bash
# Watch the pod status (Ctrl+C to exit)
kubectl get pods -n ticket-app -w

# Wait for READY 1/1 and STATUS Running
```

### Step 2.3: Validate Config Server

```bash
# Check pod status
kubectl get pod -n ticket-app -l app=config-server

# Check logs
kubectl logs -n ticket-app -l app=config-server --tail=50

# Port-forward to test locally
kubectl port-forward -n ticket-app svc/config-server 8888:8888 &

# Test the endpoint (in another terminal)
curl http://localhost:8888/actuator/health

kubectl run curl-test --rm -it --image=curlimages/curl -n ticket-app -- curl http://config-server:8888/ticket-service/kubernetes

# Stop port-forward
pkill -f "port-forward.*config-server"
```

**Expected Response:**
```json
{"status":"UP"}
```

### Step 2.4: Test Config Server Can Serve Configs

```bash
# Port-forward again if stopped
kubectl port-forward -n ticket-app svc/config-server 8888:8888 &

# Test fetching user-service config
curl http://localhost:8888/user-service/kubernetes

# Test fetching ticket-service config
curl http://localhost:8888/ticket-service/kubernetes

# Test fetching chat-service config
curl http://localhost:8888/chat-service/kubernetes

# Stop port-forward
pkill -f "port-forward.*config-server"
```

**Expected:** Should return configuration properties for each service

**🚨 DO NOT PROCEED if Config Server is not working!**

---

## 🚀 Phase 3: Deploy User Service

### Step 3.1: Deploy User Service

```bash
kubectl apply -f user-service.yaml
```

### Step 3.2: Monitor Deployment

```bash
# Watch pod startup
kubectl get pods -n ticket-app -l app=user-service -w

# This may take 60-90 seconds due to initialDelaySeconds
```

### Step 3.3: Check Logs for Issues

```bash
# View logs
kubectl logs -n ticket-app -l app=user-service --tail=100 -f
```


cd manifests
./update-secrets.sh

# OR manually edit secrets.yaml and replace the placeholder values
# Then apply:
kubectl apply -f secrets.yaml

# Restart the user-service to pick up new secrets
kubectl rollout restart deployment/user-service -n ticket-app




**Look for:**
- ✅ "Started UserServiceApplication" message
- ✅ Database connection successful
- ✅ Config server connection successful
- ❌ Any exceptions or errors

### Step 3.4: Validate User Service Health

```bash
# Port-forward to test
kubectl port-forward -n ticket-app svc/user-service 4000:4000 &

# Test health endpoint
curl http://localhost:4000/actuator/health

# Stop port-forward
pkill -f "port-forward.*user-service"
```

```
kubectl run test-$(date +%s) --rm -it --image=curlimages/curl -n ticket-app -- curl -X POST http://user-service:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<user-email>","password":"<password>"}' \
  -v
```
```
psql -h password \
     -U boo \
     -d userdb \
     -p 5432

```

**Expected Response:**
```json
{"status":"UP"}
```

### Step 3.5: Test User Service Database Connection

```bash
# Port-forward
kubectl port-forward -n ticket-app svc/user-service 4000:4000 &

# Try to access an endpoint (should work even if returns empty)
curl http://localhost:4000/api/users

# Stop port-forward
pkill -f "port-forward.*user-service"
```

**Expected:** HTTP 200 or 401 (authentication required) - NOT 500 or connection errors

**🚨 If User Service fails:**

```bash
# Check detailed logs
kubectl logs -n ticket-app -l app=user-service --tail=200

# Check pod events
kubectl describe pod -n ticket-app -l app=user-service

# Common issues:
# 1. Database connection failed -> Check RDS security groups
# 2. Config server unreachable -> Verify config-server is running
# 3. ImagePullBackOff -> Check ECR authentication and image exists
# 4. AWS credentials invalid -> Verify secrets.yaml
```

---

## 🚀 Phase 4: Deploy Ticket Service

### Step 4.1: Deploy Ticket Service

```bash
kubectl apply -f ticket-service.yaml
```

### Step 4.2: Monitor and Validate

```bash
# Watch deployment
kubectl get pods -n ticket-app -l app=ticket-service -w

# Check logs
kubectl logs -n ticket-app -l app=ticket-service --tail=100 -f

# Test health
kubectl port-forward -n ticket-app svc/ticket-service 4001:4001 &
curl http://localhost:4001/actuator/health
pkill -f "port-forward.*ticket-service"
```

**Expected:**
- ✅ Pod running and ready
- ✅ Health endpoint returns {"status":"UP"}
- ✅ No database connection errors in logs

**🚨 Troubleshooting:**
```bash
# If fails, check logs and events
kubectl logs -n ticket-app -l app=ticket-service --tail=200
kubectl describe pod -n ticket-app -l app=ticket-service

# Verify ticketdb endpoint in secrets
kubectl get secret db-credentials -n ticket-app -o jsonpath='{.data.ticket-db-host}' | base64 -d
```

---

## 🚀 Phase 5: Deploy Chat Service

### Step 5.1: Deploy Chat Service

```bash
kubectl apply -f chat-service.yaml
```

### Step 5.2: Monitor and Validate

```bash
# Watch deployment
kubectl get pods -n ticket-app -l app=chat-service -w

# Check logs
kubectl logs -n ticket-app -l app=chat-service --tail=100 -f

# Test health
kubectl port-forward -n ticket-app svc/chat-service 4003:4003 &
curl http://localhost:4003/actuator/health
pkill -f "port-forward.*chat-service"
```

**Expected:**
- ✅ Pod running and ready
- ✅ Health endpoint returns {"status":"UP"}
- ✅ No errors in logs

---

## 🚀 Phase 6: Deploy Ingress (ALB)

### Step 6.1: Deploy Ingress

```bash
kubectl apply -f ingress.yaml
```

### Step 6.2: Wait for ALB Provisioning

```bash
# This can take 2-5 minutes
kubectl get ingress -n ticket-app -w
```

**Wait for ADDRESS field to show ALB DNS name**

### Step 6.3: Get ALB Endpoint

```bash
ALB_ENDPOINT=$(kubectl get ingress ticket-system-ingress -n ticket-app -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
echo "Your application is available at: http://$ALB_ENDPOINT"
```

### Step 6.4: Test Ingress Routes

```bash
# Test user service through ALB
curl http://$ALB_ENDPOINT/api/users

# Test ticket service through ALB
curl http://$ALB_ENDPOINT/api/tickets

# Test chat service through ALB
curl http://$ALB_ENDPOINT/api/chats
```

**Expected:** HTTP 200, 401, or valid JSON responses (NOT 503 Service Unavailable)

**🚨 If you get 503 errors:**

```bash
# Check target group health in AWS Console or:
kubectl describe ingress ticket-system-ingress -n ticket-app

# Verify services are running
kubectl get pods -n ticket-app
kubectl get svc -n ticket-app

# Check ALB target groups in AWS Console
# Ensure security groups allow traffic between ALB and EKS nodes
```

---

## ✅ Phase 7: Final Validation

### Step 7.1: Check All Resources

```bash
# Get overview of all resources
kubectl get all -n ticket-app

# Should show:
# - 4 deployments (all READY 1/1)
# - 4 replicasets (all READY 1)
# - 4 pods (all Running and READY 1/1)
# - 4 services (all ClusterIP)
# - 1 ingress (with ADDRESS)
```

### Step 7.2: Verify All Pods are Healthy

```bash
kubectl get pods -n ticket-app

# All pods should show:
# STATUS: Running
# READY: 1/1
# RESTARTS: 0 (or low number)
```

### Step 7.3: Test End-to-End Workflow

```bash
ALB_ENDPOINT=$(kubectl get ingress ticket-system-ingress -n ticket-app -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

# 1. Test user registration (should work or return validation error)
curl -X POST http://$ALB_ENDPOINT/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"<user-email>","password":"<password>"}'

# 2. Test ticket creation (may require authentication)
curl -X GET http://$ALB_ENDPOINT/api/tickets

# 3. Test chat endpoint
curl -X GET http://$ALB_ENDPOINT/api/chats
```

### Step 7.4: Monitor Logs for Errors

```bash
# Check each service for errors
kubectl logs -n ticket-app -l app=config-server --tail=50
kubectl logs -n ticket-app -l app=user-service --tail=50
kubectl logs -n ticket-app -l app=ticket-service --tail=50
kubectl logs -n ticket-app -l app=chat-service --tail=50
```

---

## 📊 Monitoring Commands

### View Real-Time Logs

```bash
# All services
kubectl logs -n ticket-app -l app.kubernetes.io/part-of=ticket-system -f --max-log-requests=10

# Specific service
kubectl logs -n ticket-app -l app=user-service -f
```

### Check Resource Usage

```bash
# Pod resource usage
kubectl top pods -n ticket-app

# Node resource usage
kubectl top nodes
```

### Check Events

```bash
# All events in namespace
kubectl get events -n ticket-app --sort-by='.lastTimestamp'

# Specific pod events
kubectl describe pod <pod-name> -n ticket-app | grep -A 10 Events
```

---

## 🔧 Common Issues and Solutions

### Issue 1: Pod Stuck in ImagePullBackOff

**Symptoms:**
```
NAME                             READY   STATUS             RESTARTS   AGE
user-service-xxx                 0/1     ImagePullBackOff   0          2m
```

**Solution:**
```bash
# Re-authenticate to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com

# Verify image exists
aws ecr describe-images --repository-name ticket/user-service --region us-east-1

# If image missing, build and push it (see Pre-Deployment Checklist)

# Delete and recreate the pod
kubectl delete pod -n ticket-app -l app=user-service
```

### Issue 2: CrashLoopBackOff - Database Connection Failed

**Symptoms:**
```
Connection refused: connect to database
```

**Solution:**
```bash
# 1. Verify RDS endpoints in secrets
kubectl get secret db-credentials -n ticket-app -o yaml

# 2. Check RDS security group allows EKS node security group
# Go to AWS Console -> RDS -> Security Groups

# 3. Verify database is accessible from a pod
kubectl run test-db --rm -it --image=postgres:15 -n ticket-app -- bash
# Inside pod: psql -h <rds-endpoint> -U <username> -d userdb
```

### Issue 3: Config Server Not Reachable

**Symptoms:**
```
Could not resolve placeholder in config
Config server connection failed
```

**Solution:**
```bash
# 1. Verify config-server is running
kubectl get pod -n ticket-app -l app=config-server

# 2. Check config-server logs
kubectl logs -n ticket-app -l app=config-server

# 3. Verify service exists
kubectl get svc config-server -n ticket-app

# 4. Test connectivity from within cluster
kubectl run test-config --rm -it --image=curlimages/curl -n ticket-app -- sh
# Inside pod: curl http://config-server:8888/actuator/health
```

### Issue 4: Ingress Returns 503

**Symptoms:**
```
curl http://<alb-endpoint>/api/users
<html><body><h1>503 Service Temporarily Unavailable</h1></body></html>
```

**Solution:**
```bash
# 1. Check if services are running
kubectl get pods -n ticket-app
kubectl get svc -n ticket-app

# 2. Verify ALB target group health
kubectl describe ingress ticket-system-ingress -n ticket-app

# 3. Check security groups in AWS Console
# ALB security group must allow inbound from internet
# EKS node security group must allow inbound from ALB security group

# 4. Verify health checks are passing
kubectl get pods -n ticket-app
# All should be READY 1/1
```

### Issue 5: AWS S3 Access Denied

**Symptoms:**
```
Access Denied uploading to S3
```

**Solution:**
```bash
# 1. Verify AWS credentials in secret
kubectl get secret aws-credentials -n ticket-app -o yaml

# 2. Test credentials
aws sts get-caller-identity --access-key-id <key> --secret-access-key <secret>

# 3. Check IAM policy allows S3 access
# AWS Console -> IAM -> Users -> ticket-bucket-user -> Permissions

# 4. Update secrets if needed
./update-secrets.sh
kubectl apply -f secrets.yaml

# 5. Restart pods to pick up new secrets
kubectl rollout restart deployment/user-service -n ticket-app
kubectl rollout restart deployment/ticket-service -n ticket-app
kubectl rollout restart deployment/chat-service -n ticket-app
```

---

## 🔄 Rollback Procedures

### Rollback Single Service

```bash
# View deployment history
kubectl rollout history deployment/user-service -n ticket-app

# Rollback to previous version
kubectl rollout undo deployment/user-service -n ticket-app

# Rollback to specific revision
kubectl rollout undo deployment/user-service -n ticket-app --to-revision=2
```

### Complete Rollback

```bash
# Delete all resources
kubectl delete -k manifests/

# Wait for cleanup
kubectl get all -n ticket-app

# Re-deploy from known good state
kubectl apply -k manifests/
```

---

## 📝 Deployment Checklist

Use this checklist for each deployment:

- [ ] Infrastructure verified (EKS, RDS, ECR, S3)
- [ ] Docker images built and pushed
- [ ] kubectl configured and connected
- [ ] AWS Load Balancer Controller installed
- [ ] Namespace created
- [ ] Secrets updated and applied
- [ ] Config Server deployed and validated
- [ ] User Service deployed and validated
- [ ] Ticket Service deployed and validated
- [ ] Chat Service deployed and validated
- [ ] Ingress deployed and ALB provisioned
- [ ] End-to-end tests passed
- [ ] No errors in logs
- [ ] All health checks passing
- [ ] Application accessible via ALB

---

## 🎯 Success Criteria

Your deployment is successful when:

1. ✅ All 4 pods are in Running state with READY 1/1
2. ✅ All health endpoints return {"status":"UP"}
3. ✅ No errors in any service logs
4. ✅ Ingress has an ALB address
5. ✅ All API endpoints are accessible via ALB
6. ✅ Database connections working
7. ✅ S3 file operations working (if tested)

---

## 📞 Getting Help

If you encounter issues:

1. **Check logs first:**
   ```bash
   kubectl logs -n ticket-app -l app=<service-name> --tail=200
   ```

2. **Check pod events:**
   ```bash
   kubectl describe pod -n ticket-app -l app=<service-name>
   ```

3. **Verify configuration:**
   ```bash
   kubectl get secret -n ticket-app -o yaml
   kubectl describe deployment <service-name> -n ticket-app
   ```

4. **Check AWS resources:**
   - RDS security groups
   - ALB target groups
   - ECR repositories
   - IAM permissions

---

## 🔐 Security Reminders

- ⚠️ Never commit `secrets.yaml` with real values to Git
- ⚠️ Use AWS Secrets Manager for production
- ⚠️ Rotate IAM credentials regularly
- ⚠️ Review security group rules
- ⚠️ Enable encryption at rest for RDS
- ⚠️ Use HTTPS/TLS for production (configure ALB)
