#!/bin/bash

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Update Secrets from Terraform${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if terraform is installed
if ! command -v terraform &> /dev/null; then
    echo -e "${RED}Error: terraform is not installed${NC}"
    exit 1
fi

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    echo -e "${RED}Error: jq is not installed. Install it with: sudo apt install jq${NC}"
    exit 1
fi

# Navigate to infra directory
INFRA_DIR="${REPO_ROOT}/infra"
SECRETS_FILE="${SCRIPT_DIR}/secrets.yaml"

if [ ! -d "$INFRA_DIR" ]; then
    echo -e "${RED}Error: Infrastructure directory not found at $INFRA_DIR${NC}"
    exit 1
fi

cd "$INFRA_DIR"

# Check if terraform state exists
if [ ! -f "terraform.tfstate" ]; then
    echo -e "${RED}Error: No terraform state found. Please run 'terraform apply' first${NC}"
    exit 1
fi

echo -e "${YELLOW}Fetching values from Terraform outputs...${NC}"

# Get outputs from terraform
IAM_KEY=$(terraform output -raw iam_access_key_id 2>/dev/null || echo "")
IAM_SECRET=$(terraform output -raw iam_secret_access_key 2>/dev/null || echo "")
DB_USERNAME=$(terraform output -raw rds_username 2>/dev/null || echo "")
DB_PASSWORD=$(terraform output -raw rds_password 2>/dev/null || echo "")
RDS_ENDPOINTS=$(terraform output -json rds_endpoints 2>/dev/null || echo "{}")

# Extract individual database endpoints
USER_DB_HOST=$(echo "$RDS_ENDPOINTS" | jq -r '.userdb // empty' | sed 's/:5432//')
TICKET_DB_HOST=$(echo "$RDS_ENDPOINTS" | jq -r '.ticketdb // empty' | sed 's/:5432//')
CHAT_DB_HOST=$(echo "$RDS_ENDPOINTS" | jq -r '.chatdb // empty' | sed 's/:5432//')

echo ""
echo -e "${BLUE}Retrieved values:${NC}"
echo -e "  IAM Access Key: ${GREEN}${IAM_KEY:-NOT FOUND}${NC}"
echo -e "  IAM Secret Key: ${GREEN}$([ -n "$IAM_SECRET" ] && echo "***********" || echo "NOT FOUND")${NC}"
echo -e "  DB Username: ${GREEN}${DB_USERNAME:-NOT FOUND}${NC}"
echo -e "  DB Password: ${GREEN}$([ -n "$DB_PASSWORD" ] && echo "***********" || echo "NOT FOUND")${NC}"
echo -e "  User DB Host: ${GREEN}${USER_DB_HOST:-NOT FOUND}${NC}"
echo -e "  Ticket DB Host: ${GREEN}${TICKET_DB_HOST:-NOT FOUND}${NC}"
echo -e "  Chat DB Host: ${GREEN}${CHAT_DB_HOST:-NOT FOUND}${NC}"
echo ""

# Check if all required values are present
if [ -z "$IAM_KEY" ] || [ -z "$IAM_SECRET" ] || [ -z "$DB_USERNAME" ] || [ -z "$DB_PASSWORD" ]; then
    echo -e "${RED}Error: Some required values are missing from Terraform outputs${NC}"
    exit 1
fi

if [ -z "$USER_DB_HOST" ] || [ -z "$TICKET_DB_HOST" ] || [ -z "$CHAT_DB_HOST" ]; then
    echo -e "${YELLOW}Warning: Some database endpoints are missing. Using placeholder values.${NC}"
    USER_DB_HOST="${USER_DB_HOST:-userdb.example.rds.amazonaws.com}"
    TICKET_DB_HOST="${TICKET_DB_HOST:-ticketdb.example.rds.amazonaws.com}"
    CHAT_DB_HOST="${CHAT_DB_HOST:-chatdb.example.rds.amazonaws.com}"
fi

# Preserve the existing JWT secret across runs, or generate a new one
JWT_SECRET=$(awk '/name: jwt-secret/{f=1} f && /^  jwt-secret:/{sub(/^[^:]*: /,""); gsub(/"/,""); print; exit}' "$SECRETS_FILE" 2>/dev/null)
if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(openssl rand -base64 48 | tr -d '\n')
fi

# Create backup of existing secrets file
if [ -f "$SECRETS_FILE" ]; then
    echo -e "${YELLOW}Creating backup of existing secrets file...${NC}"
    cp "$SECRETS_FILE" "${SECRETS_FILE}.backup.$(date +%Y%m%d_%H%M%S)"
    echo -e "${GREEN}✓ Backup created${NC}"
fi

# Update secrets.yaml
echo -e "${YELLOW}Updating secrets.yaml...${NC}"

cat > "$SECRETS_FILE" << EOF
---
apiVersion: v1
kind: Secret
metadata:
  name: aws-credentials
  namespace: ticket-app
type: Opaque
stringData:
  # Auto-generated from Terraform outputs on $(date)
  AWS_ACCESS_KEY_ID: "$IAM_KEY"
  AWS_SECRET_ACCESS_KEY: "$IAM_SECRET"
---
apiVersion: v1
kind: Secret
metadata:
  name: db-credentials
  namespace: ticket-app
type: Opaque
stringData:
  # Auto-generated from Terraform outputs on $(date)
  db-username: "$DB_USERNAME"
  db-password: "$DB_PASSWORD"
  # Database endpoints from RDS
  user-db-host: "$USER_DB_HOST"
  ticket-db-host: "$TICKET_DB_HOST"
  chat-db-host: "$CHAT_DB_HOST"
---
apiVersion: v1
kind: Secret
metadata:
  name: jwt-secret
  namespace: ticket-app
type: Opaque
stringData:
  jwt-secret: "$JWT_SECRET"
---
EOF

echo -e "${GREEN}✓ Secrets file updated successfully${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo -e "  1. Review the secrets file: ${YELLOW}cat $SECRETS_FILE${NC}"
echo -e "  2. Apply to cluster: ${YELLOW}kubectl apply -f $SECRETS_FILE${NC}"
echo -e "  3. Or deploy everything: ${YELLOW}cd ${SCRIPT_DIR} && ./deploy-to-eks.sh${NC}"
echo ""
echo -e "${RED}⚠ IMPORTANT: Do not commit secrets.yaml to Git!${NC}"
echo ""
