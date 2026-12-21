#!/bin/bash

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Direct EKS Deployment Script${NC}"
echo -e "${BLUE}========================================${NC}"

# Check if kubectl is installed
if ! command -v kubectl &> /dev/null; then
    echo -e "${RED}Error: kubectl is not installed${NC}"
    exit 1
fi

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}Error: AWS CLI is not installed${NC}"
    exit 1
fi

# Configuration
AWS_REGION="${AWS_REGION:-us-east-1}"
CLUSTER_NAME="${CLUSTER_NAME:-ticket-cluster}"
NAMESPACE="ticket-app"

echo -e "${YELLOW}Configuration:${NC}"
echo -e "  AWS Region: ${AWS_REGION}"
echo -e "  EKS Cluster: ${CLUSTER_NAME}"
echo -e "  Namespace: ${NAMESPACE}"
echo ""

# Step 1: Update kubeconfig
echo -e "${BLUE}Step 1: Updating kubeconfig for EKS cluster...${NC}"
aws eks update-kubeconfig --region ${AWS_REGION} --name ${CLUSTER_NAME}
if [ $? -ne 0 ]; then
    echo -e "${RED}Failed to update kubeconfig${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Kubeconfig updated${NC}"
echo ""

# Step 2: Verify cluster connection
echo -e "${BLUE}Step 2: Verifying cluster connection...${NC}"
kubectl cluster-info
if [ $? -ne 0 ]; then
    echo -e "${RED}Failed to connect to cluster${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Connected to cluster${NC}"
echo ""

# Step 3: Check if AWS Load Balancer Controller is installed
echo -e "${BLUE}Step 3: Checking AWS Load Balancer Controller...${NC}"
if kubectl get deployment -n kube-system aws-load-balancer-controller &> /dev/null; then
    echo -e "${GREEN}✓ AWS Load Balancer Controller is installed${NC}"
else
    echo -e "${YELLOW}⚠ AWS Load Balancer Controller is not installed${NC}"
    echo -e "${YELLOW}  You may need to install it for the Ingress to work${NC}"
    echo -e "${YELLOW}  See: https://docs.aws.amazon.com/eks/latest/userguide/aws-load-balancer-controller.html${NC}"
fi
echo ""

# Step 4: Apply manifests using kubectl with kustomization
echo -e "${BLUE}Step 4: Applying Kubernetes manifests...${NC}"

# Create namespace if it doesn't exist
kubectl create namespace ${NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -

# Apply all resources using kustomize
kubectl apply -k "${SCRIPT_DIR}/"

if [ $? -ne 0 ]; then
    echo -e "${RED}Failed to apply manifests${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Manifests applied successfully${NC}"
echo ""

# Step 5: Wait for deployments to be ready
echo -e "${BLUE}Step 5: Waiting for deployments to be ready...${NC}"
echo -e "${YELLOW}This may take a few minutes...${NC}"

deployments=("config-server" "user-service" "ticket-service" "chat-service")

for deployment in "${deployments[@]}"; do
    echo -e "  Waiting for ${deployment}..."
    kubectl rollout status deployment/${deployment} -n ${NAMESPACE} --timeout=5m
    if [ $? -ne 0 ]; then
        echo -e "${RED}  ✗ ${deployment} failed to become ready${NC}"
    else
        echo -e "${GREEN}  ✓ ${deployment} is ready${NC}"
    fi
done
echo ""

# Step 6: Display status
echo -e "${BLUE}Step 6: Deployment Status${NC}"
echo ""
echo -e "${YELLOW}Pods:${NC}"
kubectl get pods -n ${NAMESPACE} -o wide

echo ""
echo -e "${YELLOW}Services:${NC}"
kubectl get svc -n ${NAMESPACE}

echo ""
echo -e "${YELLOW}Ingress:${NC}"
kubectl get ingress -n ${NAMESPACE}

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"

# Get the ALB endpoint
echo ""
echo -e "${BLUE}Getting Application Load Balancer endpoint...${NC}"
ALB_ENDPOINT=$(kubectl get ingress ticket-system-ingress -n ${NAMESPACE} -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null)

if [ -z "$ALB_ENDPOINT" ]; then
    echo -e "${YELLOW}⚠ ALB endpoint not yet available. It may take a few minutes to provision.${NC}"
    echo -e "${YELLOW}  Run: kubectl get ingress -n ${NAMESPACE} -w${NC}"
else
    echo -e "${GREEN}✓ Your application is available at: http://${ALB_ENDPOINT}${NC}"
fi

echo ""
echo -e "${BLUE}Useful commands:${NC}"
echo -e "  View logs: ${YELLOW}kubectl logs -f deployment/<service-name> -n ${NAMESPACE}${NC}"
echo -e "  Shell into pod: ${YELLOW}kubectl exec -it deployment/<service-name> -n ${NAMESPACE} -- /bin/sh${NC}"
echo -e "  Check pod status: ${YELLOW}kubectl get pods -n ${NAMESPACE}${NC}"
echo -e "  Delete deployment: ${YELLOW}kubectl delete namespace ${NAMESPACE}${NC}"
echo ""
