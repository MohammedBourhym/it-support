# Secure Configuration Guide for User Service

## Environment Variables Setup

### Option 1: Using .env file (Recommended for Development)

1. Create `.env` file in the service root:
```bash
cd services/user-service
cp .env.example .env
```

2. Edit `.env` with your actual credentials:
```env
AWS_ACCESS_KEY_ID=your-actual-access-key
AWS_SECRET_ACCESS_KEY=your-actual-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name
```

3. Load environment variables before running:
```bash
export $(cat .env | xargs)
java -jar target/user-service-0.0.1-SNAPSHOT.jar
```

### Option 2: Docker Environment Variables

Update `docker-compose.yml`:

```yaml
services:
  user-service:
    image: user-service:latest
    environment:
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
      - AWS_REGION=${AWS_REGION:-us-east-1}
      - AWS_S3_BUCKET_NAME=${AWS_S3_BUCKET_NAME}
    env_file:
      - ./services/user-service/.env
```

### Option 3: Kubernetes Secrets (Production)

1. Create Kubernetes secret:
```bash
kubectl create secret generic aws-credentials \
  --from-literal=AWS_ACCESS_KEY_ID=your-key \
  --from-literal=AWS_SECRET_ACCESS_KEY=your-secret \
  --from-literal=AWS_REGION=us-east-1 \
  --from-literal=AWS_S3_BUCKET_NAME=your-bucket
```

2. Reference in deployment:
```yaml
apiVersion: v1
kind: Deployment
spec:
  template:
    spec:
      containers:
      - name: user-service
        envFrom:
        - secretRef:
            name: aws-credentials
```

### Option 4: AWS IAM Roles (Best for Production on AWS)

When running on EC2/ECS/EKS, use IAM roles instead of access keys:

1. Create IAM role with S3 policy
2. Attach role to EC2 instance/ECS task/EKS service account
3. Remove AWS credentials from config - SDK will use IAM role automatically

```java
// S3Config.java will automatically use IAM role if no credentials provided
@Bean
public S3Client s3Client() {
    return S3Client.builder()
            .region(Region.of(region))
            // No credentials provider - uses IAM role
            .build();
}
```

### Option 5: AWS Secrets Manager (Enterprise)

```java
@Configuration
public class S3Config {
    
    @Bean
    public S3Client s3Client(
            @Value("${aws.secretsmanager.secret-name}") String secretName,
            @Value("${aws.s3.region}") String region) {
        
        SecretsManagerClient secretsClient = SecretsManagerClient.builder()
                .region(Region.of(region))
                .build();
        
        GetSecretValueResponse secret = secretsClient.getSecretValue(
            GetSecretValueRequest.builder()
                .secretId(secretName)
                .build()
        );
        
        // Parse secret JSON and create S3Client
        // ...
    }
}
```

## Security Best Practices

### ✅ DO:
- Use environment variables for all sensitive data
- Use IAM roles when running on AWS
- Rotate credentials regularly
- Use AWS Secrets Manager for production
- Keep `.env` files in `.gitignore`
- Use different credentials for dev/staging/prod

### ❌ DON'T:
- Commit credentials to git
- Hardcode secrets in config files
- Share credentials in plain text
- Use root AWS credentials
- Give excessive permissions to IAM users

## Testing Configuration

Verify your configuration:

```bash
# Test environment variables are set
echo $AWS_ACCESS_KEY_ID | head -c 10
echo $AWS_SECRET_ACCESS_KEY | head -c 10

# Test S3 access
aws s3 ls s3://$AWS_S3_BUCKET_NAME

# Test Spring Boot can load config
cd services/user-service
export $(cat .env | xargs)
mvn spring-boot:run
```

## Docker Compose Setup

Create `.env` in root directory:

```env
# AWS Credentials
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket
```

Then reference in `docker-compose.yml`:

```yaml
version: '3.8'
services:
  user-service:
    build: ./services/user-service
    env_file:
      - .env
    environment:
      - SPRING_PROFILES_ACTIVE=docker
```

## CI/CD Setup

### GitHub Actions

Add secrets in repository settings, then use:

```yaml
- name: Deploy User Service
  env:
    AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
    AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
  run: |
    docker-compose up -d user-service
```

### GitLab CI

```yaml
deploy:
  script:
    - export AWS_ACCESS_KEY_ID=$AWS_ACCESS_KEY_ID
    - export AWS_SECRET_ACCESS_KEY=$AWS_SECRET_ACCESS_KEY
    - docker-compose up -d
  only:
    - main
```

## Troubleshooting

### Credentials not found error:
```
Unable to load credentials from any provider
```

**Solution**: Ensure environment variables are exported before starting the service

### Access denied error:
```
Access Denied (Service: S3, Status Code: 403)
```

**Solution**: Check IAM user has correct S3 permissions in Terraform policy

### Bucket not found:
```
NoSuchBucket: The specified bucket does not exist
```

**Solution**: Run `terraform apply` to create the bucket first
