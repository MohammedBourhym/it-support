#!/bin/bash
# Phase 2: Apply Infrastructure and Setup EKS
# Run this script after Phase 1 is complete

set -e  # Exit on error

echo "=========================================="
echo "Phase 2: Infrastructure Deployment"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [ ! -f "infra/main.tf" ]; then
    echo "Error: Please run this script from the project root directory"
    exit 1
fi

# Check if AWS CLI is configured
if ! aws sts get-caller-identity &>/dev/null; then
    echo "Error: AWS CLI is not configured. Please run 'aws configure'"
    exit 1
fi

echo "✓ AWS CLI is configured"
echo ""

# Step 1: Terraform Init
echo "Step 1: Initializing Terraform..."
cd infra
terraform init
echo "✓ Terraform initialized"
echo ""

# Step 2: Terraform Plan
echo "Step 2: Creating Terraform plan..."
terraform plan -out=tfplan
echo "✓ Plan created"
echo ""

# Ask for confirmation
read -p "Do you want to apply this plan? (yes/no): " confirm
if [ "$confirm" != "yes" ]; then
    echo "Deployment cancelled"
    exit 0
fi

# Step 3: Terraform Apply
echo "Step 3: Applying Terraform infrastructure..."
terraform apply tfplan
echo "✓ Infrastructure created"
echo ""

# Step 4: Save outputs
echo "Step 4: Saving Terraform outputs..."
terraform output -json > ../outputs.json
echo "✓ Outputs saved to outputs.json"
echo ""

# Step 5: Get EKS details
CLUSTER_NAME=$(terraform output -raw eks_cluster_name)
AWS_REGION=$(terraform output -raw aws_region)

echo "Step 5: Configuring kubectl for EKS..."
aws eks update-kubeconfig --name "$CLUSTER_NAME" --region "$AWS_REGION"
echo "✓ kubectl configured"
echo ""

# Step 6: Verify cluster
echo "Step 6: Verifying EKS cluster..."
kubectl cluster-info
echo ""
kubectl get nodes -o wide
echo "✓ Cluster is accessible"
echo ""

# Step 7: Create namespace
echo "Step 7: Creating Kubernetes namespace..."
cd ../manifests
kubectl apply -f namespace.yaml
echo "✓ Namespace created"
echo ""

# Step 8: Display important information
echo "=========================================="
echo "Phase 2 Complete! Important Information:"
echo "=========================================="
echo ""
echo "EKS Cluster: $CLUSTER_NAME"
echo "Region: $AWS_REGION"
echo ""
echo "ECR Repositories:"
terraform -chdir=../infra output -json ecr_repositories | jq -r '.[]'
echo ""
echo "RDS Endpoints:"
terraform -chdir=../infra output -json rds_endpoints | jq -r 'to_entries[] | "\(.key): \(.value)"'
echo ""
echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo "1. Review the outputs.json file"
echo "2. Create secrets using: cp secrets.yaml.template secrets.yaml"
echo "3. Fill in the secrets with values from Terraform outputs"
echo "4. Apply secrets: kubectl apply -f secrets.yaml"
echo "5. Proceed to Phase 3: ArgoCD Setup"
echo ""
echo "For detailed instructions, see PHASE1_COMPLETE.md"
echo ""
 terraform -chdir=../infra output -json ecr_repositories | jq -r '.[]'
╷