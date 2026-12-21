# Kubernetes Manifests - Direct EKS Deployment

All Kubernetes manifests for the IT Support Ticketing System, configured for direct deployment to AWS EKS (without ArgoCD).

## 🚀 Quick Deploy

```bash
# Automated deployment script
./deploy-to-eks.sh
```

Or manually:

```bash
# Apply all manifests using kustomize
kubectl apply -k .

# Watch the deployment
kubectl get pods -n ticket-app -w
```

## 📂 Structure

```
manifests/
├── deploy-to-eks.sh          # Automated deployment script
├── DEPLOYMENT_GUIDE.md        # Comprehensive deployment guide
├── kustomization.yaml         # Kustomize configuration
├── namespace.yaml             # ticket-app namespace
├── secrets.yaml               # AWS & DB credentials
├── config-server.yaml         # Spring Cloud Config Server
├── user-service.yaml          # User management service
├── ticket-service.yaml        # Ticket management service
├── chat-service.yaml          # Chat service
└── ingress.yaml               # AWS ALB Ingress
```

## 📋 Prerequisites

1. **AWS Infrastructure deployed** (via Terraform in `/infra`)
   - EKS cluster running
   - RDS databases created
   - ECR repositories with images
   - S3 bucket configured

2. **Tools installed**:
   - `kubectl` (1.28+)
   - `aws-cli` (v2+)

3. **AWS Load Balancer Controller** installed on EKS

## 🔧 Before Deploying

### 1. Update kubeconfig

```bash
aws eks update-kubeconfig --region us-east-1 --name ticket-cluster
```

### 2. Update secrets.yaml

Get values from Terraform outputs:

```bash
cd ../infra
terraform output rds_endpoints
terraform output iam_access_key_id
terraform output iam_secret_access_key
```

Edit `secrets.yaml` with actual values.

## 🔄 CI/CD

The GitHub Actions workflow (`.github/workflows/build-and-deploy.yml`) automatically:

1. Detects changes in services
2. Builds and pushes Docker images to ECR
3. Updates manifest files with new image tags
4. Deploys to EKS (on main branch)

## 📊 Monitoring

```bash
# Check deployment status
kubectl get all -n ticket-app

# View logs
kubectl logs -f deployment/user-service -n ticket-app

# Get ALB endpoint
kubectl get ingress -n ticket-app
```

## 📖 Documentation

See [STEP_BY_STEP_DEPLOYMENT.md](./STEP_BY_STEP_DEPLOYMENT.md) for:
- Detailed setup instructions
- Troubleshooting guide
- Monitoring commands
- Scaling strategies
- Common issues and solutions

## 🎯 Service Endpoints

After deployment, services are accessible via the ALB:

- **User Service**: `/api/users`, `/api/auth`, `/api/companies`, `/api/agents`, `/api/customers`, `/api/admins`
- **Ticket Service**: `/api/tickets`
- **Chat Service**: `/api/chats`, `/api/messages`

Get the ALB URL:
```bash
kubectl get ingress ticket-system-ingress -n ticket-app -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```
