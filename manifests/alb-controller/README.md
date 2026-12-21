# AWS Load Balancer Controller Deployment

This directory contains manifests for deploying the AWS Load Balancer Controller to enable ALB Ingress in your EKS cluster.

## Prerequisites

✅ EKS cluster running (ticket-cluster)
✅ IAM role created via Terraform (AmazonEKSLoadBalancerControllerRole)
✅ OIDC provider configured for the cluster
✅ VPC with proper subnet tags

## Installation Steps

### Option 1: Automated Installation (Recommended)

```bash
cd manifests/alb-controller
chmod +x install.sh
./install.sh
```

This script will:
1. Install cert-manager (required dependency)
2. Create ServiceAccount with IRSA annotation
3. Install ALB Controller CRDs
4. Deploy ALB Controller
5. Configure for your cluster

### Option 2: Manual Installation

1. **Install cert-manager:**
```bash
kubectl apply -f https://github.com/jetstack/cert-manager/releases/download/v1.13.2/cert-manager.yaml

# Wait for cert-manager to be ready
kubectl wait --for=condition=Available --timeout=300s deployment/cert-manager -n cert-manager
kubectl wait --for=condition=Available --timeout=300s deployment/cert-manager-webhook -n cert-manager
```

2. **Create Service Account:**
```bash
kubectl apply -f serviceaccount.yaml
```

3. **Install using Helm (Alternative):**
```bash
helm repo add eks https://aws.github.io/eks-charts
helm repo update

helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=ticket-cluster \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller \
  --set region=us-east-1 \
  --set vpcId=vpc-0f3f5911cb62f3dc2
```

## Verify Installation

```bash
# Check controller deployment
kubectl get deployment -n kube-system aws-load-balancer-controller

# Check controller pods
kubectl get pods -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller

# Check controller logs
kubectl logs -n kube-system deployment/aws-load-balancer-controller
```

Expected output:
```
NAME                           READY   STATUS    RESTARTS   AGE
aws-load-balancer-controller   2/2     Running   0          2m
```

## Deploy Ingress

Once the controller is running, deploy the ingress:

```bash
cd manifests
kubectl apply -f ingress.yaml
```

## Check ALB Creation

```bash
# Watch ingress status
kubectl get ingress -n ticket-app ticket-system-ingress -w

# Get ALB address
kubectl get ingress -n ticket-app ticket-system-ingress \
  -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```

The ALB DNS will look like: `k8s-ticketapp-ticketsy-xxxxx-xxxxxxxxx.us-east-1.elb.amazonaws.com`

## Troubleshooting

### Controller not starting
```bash
# Check events
kubectl describe deployment -n kube-system aws-load-balancer-controller

# Check IRSA configuration
kubectl describe sa -n kube-system aws-load-balancer-controller
```

### Ingress not creating ALB
```bash
# Check ingress events
kubectl describe ingress -n ticket-app ticket-system-ingress

# Check controller logs
kubectl logs -n kube-system -l app.kubernetes.io/name=aws-load-balancer-controller --tail=100
```

### Common Issues

1. **Subnet tags missing**: Ensure subnets are tagged:
   - `kubernetes.io/role/elb=1` (public subnets)
   - `kubernetes.io/cluster/ticket-cluster=shared`

2. **Security group issues**: Controller creates SG automatically, check:
```bash
aws ec2 describe-security-groups \
  --filters "Name=tag:elbv2.k8s.aws/cluster,Values=ticket-cluster"
```

3. **IAM permissions**: Verify role has correct policy:
```bash
aws iam get-role --role-name AmazonEKSLoadBalancerControllerRole
```

## GitOps Integration

For GitOps with ArgoCD or Flux:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: aws-load-balancer-controller
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/MohammedBourhym/it-support-ticketing
    path: manifests/alb-controller
    targetRevision: HEAD
  destination:
    server: https://kubernetes.default.svc
    namespace: kube-system
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

## Uninstall

```bash
# Delete ingress first
kubectl delete -f ../ingress.yaml

# Uninstall controller
helm uninstall aws-load-balancer-controller -n kube-system
# OR
kubectl delete -f serviceaccount.yaml
kubectl delete deployment aws-load-balancer-controller -n kube-system

# Uninstall cert-manager
kubectl delete -f https://github.com/jetstack/cert-manager/releases/download/v1.13.2/cert-manager.yaml
```

## Next Steps

After ALB is provisioned:
1. Test endpoints through ALB DNS
2. Configure custom domain (Route53)
3. Add SSL/TLS certificate (ACM)
4. Configure WAF rules (optional)
5. Set up monitoring and alarms
