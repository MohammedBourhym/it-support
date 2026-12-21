variable "repository_names" {
  description = "List of ECR repository names"
  type        = list(string)
  default     = [
    "ticket/config-server",
    "ticket/user-service",
    "ticket/ticket-service",
    "ticket/chat-service"
  ]
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "dev"
}