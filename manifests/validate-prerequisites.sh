#!/bin/bash

# Colors
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Pre-Deployment Validation${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

FAILED=0

# Check kubectl
echo -n "Checking kubectl... "
if command -v kubectl &> /dev/null; then
    VERSION=$(kubectl version --client --short 2>/dev/null | grep -oP 'v\d+\.\d+\.\d+' | head -1)
    echo -e "${GREEN}✓ Found ($VERSION)${NC}"
else
    echo -e "${RED}✗ Not found${NC}"
    FAILED=1
fi

# Check AWS CLI
echo -n "Checking AWS CLI... "
if command -v aws &> /dev/null; then
    VERSION=$(aws --version 2>&1 | grep -oP 'aws-cli/\d+\.\d+\.\d+' | cut -d'/' -f2)
    echo -e "${GREEN}✓ Found (v$VERSION)${NC}"
else
    echo -e "${RED}✗ Not found${NC}"
    FAILED=1
fi

# Check AWS credentials
echo -n "Checking AWS credentials... "
if aws sts get-caller-identity &> /dev/null; then
    ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
    echo -e "${GREEN}✓ Configured (Account: $ACCOUNT)${NC}"
else
    echo -e "${RED}✗ Not configured${NC}"
    FAILED=1
fi

# Check Terraform
echo -n "Checking Terraform... "
if command -v terraform &> /dev/null; then
    VERSION=$(terraform version -json 2>/dev/null | grep -oP '"terraform_version":"\K[^"]+' | head -1)
    echo -e "${GREEN}✓ Found (v$VERSION)${NC}"
else
    echo -e "${YELLOW}⚠ Not found (optional)${NC}"
fi

# Check jq
echo -n "Checking jq... "
if command -v jq &> /dev/null; then
    VERSION=$(jq --version 2>&1 | grep -oP '\d+\.\d+')
    echo -e "${GREEN}✓ Found (v$VERSION)${NC}"
else
    echo -e "${YELLOW}⚠ Not found (needed for update-secrets.sh)${NC}"
fi

echo ""
echo -e "${BLUE}Checking Infrastructure...${NC}"

# Check EKS cluster
echo -n "Checking EKS cluster... "
if aws eks describe-cluster --name ticket-cluster --region us-east-1 &> /dev/null; then
    STATUS=$(aws eks describe-cluster --name ticket-cluster --region us-east-1 --query 'cluster.status' --output text)
    if [ "$STATUS" == "ACTIVE" ]; then
        echo -e "${GREEN}✓ Found (Status: $STATUS)${NC}"
    else
        echo -e "${YELLOW}⚠ Found but status is $STATUS${NC}"
    fi
else
    echo -e "${RED}✗ Not found or not accessible${NC}"
    FAILED=1
fi

# Check kubeconfig
echo -n "Checking kubeconfig... "
if kubectl cluster-info &> /dev/null; then
    CONTEXT=$(kubectl config current-context 2>/dev/null)
    echo -e "${GREEN}✓ Configured ($CONTEXT)${NC}"
else
    echo -e "${RED}✗ Not configured or cluster unreachable${NC}"
    echo -e "${YELLOW}  Run: aws eks update-kubeconfig --region us-east-1 --name ticket-cluster${NC}"
    FAILED=1
fi

# Check AWS Load Balancer Controller
echo -n "Checking AWS Load Balancer Controller... "
if kubectl get deployment -n kube-system aws-load-balancer-controller &> /dev/null; then
    READY=$(kubectl get deployment -n kube-system aws-load-balancer-controller -o jsonpath='{.status.readyReplicas}')
    DESIRED=$(kubectl get deployment -n kube-system aws-load-balancer-controller -o jsonpath='{.spec.replicas}')
    if [ "$READY" == "$DESIRED" ]; then
        echo -e "${GREEN}✓ Installed and ready ($READY/$DESIRED)${NC}"
    else
        echo -e "${YELLOW}⚠ Installed but not ready ($READY/$DESIRED)${NC}"
    fi
else
    echo -e "${RED}✗ Not installed${NC}"
    echo -e "${YELLOW}  See: https://docs.aws.amazon.com/eks/latest/userguide/aws-load-balancer-controller.html${NC}"
    FAILED=1
fi

echo ""
echo -e "${BLUE}Checking ECR Images...${NC}"

IMAGES=("config-server" "user-service" "ticket-service" "chat-service")
for IMAGE in "${IMAGES[@]}"; do
    echo -n "Checking ticket/$IMAGE... "
    if aws ecr describe-images --repository-name "ticket/$IMAGE" --region us-east-1 --query 'imageDetails[0].imageTags[0]' --output text &> /dev/null; then
        TAG=$(aws ecr describe-images --repository-name "ticket/$IMAGE" --region us-east-1 --query 'imageDetails[0].imageTags[0]' --output text)
        echo -e "${GREEN}✓ Found (Tag: $TAG)${NC}"
    else
        echo -e "${RED}✗ No images found${NC}"
        echo -e "${YELLOW}  Build and push the image first${NC}"
        FAILED=1
    fi
done

echo ""
echo -e "${BLUE}Checking RDS Databases...${NC}"

if [ -f "${REPO_ROOT}/infra/terraform.tfstate" ]; then
    cd "${REPO_ROOT}/infra"
    ENDPOINTS=$(terraform output -json rds_endpoints 2>/dev/null)
    
    if [ ! -z "$ENDPOINTS" ] && [ "$ENDPOINTS" != "{}" ]; then
        echo -e "${GREEN}✓ RDS endpoints found in Terraform state${NC}"
        echo "$ENDPOINTS" | jq -r 'to_entries[] | "  - \(.key): \(.value)"'
    else
        echo -e "${RED}✗ No RDS endpoints in Terraform state${NC}"
        FAILED=1
    fi
else
    echo -e "${YELLOW}⚠ Terraform state not found${NC}"
fi

echo ""
echo -e "${BLUE}Checking Secrets Configuration...${NC}"

SECRETS_FILE="${SCRIPT_DIR}/secrets.yaml"
if [ -f "$SECRETS_FILE" ]; then
    echo -n "Checking secrets.yaml... "
    
    # Check for placeholder values
    if grep -q "your-" "$SECRETS_FILE" || grep -q "example" "$SECRETS_FILE"; then
        echo -e "${YELLOW}⚠ Contains placeholder values${NC}"
        echo -e "${YELLOW}  Run: ./update-secrets.sh to auto-populate${NC}"
    else
        echo -e "${GREEN}✓ Appears to be configured${NC}"
    fi
else
    echo -e "${RED}✗ secrets.yaml not found${NC}"
    FAILED=1
fi

echo ""
echo -e "${BLUE}========================================${NC}"
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo -e "${GREEN}  You can proceed with deployment${NC}"
    echo ""
    echo -e "${BLUE}Next steps:${NC}"
    echo -e "  1. Review: ${YELLOW}cat STEP_BY_STEP_DEPLOYMENT.md${NC}"
    echo -e "  2. Deploy: ${YELLOW}./deploy-to-eks.sh${NC}"
else
    echo -e "${RED}✗ Some checks failed${NC}"
    echo -e "${RED}  Fix the issues above before deploying${NC}"
fi
echo -e "${BLUE}========================================${NC}"
echo ""

exit $FAILED
