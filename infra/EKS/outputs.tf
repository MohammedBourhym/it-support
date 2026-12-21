output "cluster_id" {
  description = "EKS cluster ID"
  value       = aws_eks_cluster.ticket_cluster.id
}

output "cluster_name" {
  description = "EKS cluster name"
  value       = aws_eks_cluster.ticket_cluster.name
}

output "cluster_endpoint" {
  description = "EKS cluster endpoint"
  value       = aws_eks_cluster.ticket_cluster.endpoint
}

output "cluster_security_group_id" {
  description = "Security group ID attached to the EKS cluster"
  value       = aws_eks_cluster.ticket_cluster.vpc_config[0].cluster_security_group_id
}

output "cluster_certificate_authority_data" {
  description = "Base64 encoded certificate data"
  value       = aws_eks_cluster.ticket_cluster.certificate_authority[0].data
  sensitive   = true
}

output "cluster_oidc_issuer_url" {
  description = "OIDC issuer URL"
  value       = aws_eks_cluster.ticket_cluster.identity[0].oidc[0].issuer
}

output "node_group_id" {
  description = "EKS node group ID"
  value       = aws_eks_node_group.ticket_nodes.id
}

output "node_group_status" {
  description = "EKS node group status"
  value       = aws_eks_node_group.ticket_nodes.status
}
