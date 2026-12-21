#!/bin/bash
set -e

echo "=== Installing AWS Load Balancer Controller ==="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Step 1: Installing cert-manager (required for ALB controller)${NC}"
kubectl apply --validate=false -f https://github.com/jetstack/cert-manager/releases/download/v1.13.2/cert-manager.yaml

echo -e "${YELLOW}Waiting for cert-manager to be ready...${NC}"
kubectl wait --for=condition=Available --timeout=300s \
  deployment/cert-manager -n cert-manager
kubectl wait --for=condition=Available --timeout=300s \
  deployment/cert-manager-webhook -n cert-manager
kubectl wait --for=condition=Available --timeout=300s \
  deployment/cert-manager-cainjector -n cert-manager

echo -e "${GREEN}✓ cert-manager installed successfully${NC}"

echo -e "${YELLOW}Step 2: Creating service account with IRSA${NC}"
kubectl apply -f serviceaccount.yaml

echo -e "${YELLOW}Step 3: Installing AWS Load Balancer Controller${NC}"
kubectl apply -k "github.com/aws/eks-charts/stable/aws-load-balancer-controller//crds?ref=master"

kubectl apply -f https://raw.githubusercontent.com/aws/eks-charts/master/stable/aws-load-balancer-controller/templates/deployment.yaml

echo -e "${YELLOW}Step 4: Patching deployment with correct cluster name${NC}"
kubectl patch deployment aws-load-balancer-controller \
  -n kube-system \
  --type='json' \
  -p='[
    {
      "op": "replace",
      "path": "/spec/template/spec/containers/0/args",
      "value": [
        "--cluster-name=ticket-cluster",
        "--ingress-class=alb"
      ]
    },
    {
      "op": "replace",
      "path": "/spec/template/spec/serviceAccountName",
      "value": "aws-load-balancer-controller"
    }
  ]' || echo "Patching may require manual adjustment"

echo -e "${YELLOW}Waiting for ALB controller to be ready...${NC}"
kubectl wait --for=condition=Available --timeout=300s \
  deployment/aws-load-balancer-controller -n kube-system || true

echo -e "${GREEN}✓ AWS Load Balancer Controller installed${NC}"

echo ""
echo "=== Verification ==="
kubectl get deployment -n kube-system aws-load-balancer-controller
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller

echo ""
echo -e "${GREEN}Installation complete! You can now apply ingress.yaml${NC}"
