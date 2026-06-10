# Chat Application Deployment Guide

## Architecture
- **Frontend**: Vite + Vue 3 SPA served from S3 via CloudFront
- **Backend**: WebSocket server running on EC2 or ECS
- **Deployment Type**: Static Hosting + EC2 WebSocket (Recommended)

## Prerequisites
- AWS CLI configured (`aws configure`)
- AWS account with permissions for S3, CloudFront, EC2
- Node.js 18+ installed locally

## Quick Start: Deploy Frontend to S3 + CloudFront

### 1. Create S3 Bucket and CloudFront Distribution
```bash
# Set variables
export BUCKET_NAME="my-chat-app-frontend"
export REGION="us-east-1"

# Create S3 bucket
aws s3 mb s3://$BUCKET_NAME --region $REGION
aws s3api put-bucket-versioning --bucket $BUCKET_NAME --versioning-configuration Status=Enabled

# Enable static hosting
aws s3api put-bucket-policy --bucket $BUCKET_NAME --policy file://s3-policy.json

# Create CloudFront distribution
CLOUDFRONT_ID=$(aws cloudfront create-distribution \
  --origin-domain-name $BUCKET_NAME.s3.amazonaws.com \
  --default-root-object index.html \
  --callers-ip-restriction 'Quantity=0' \
  --query 'Distribution.Id' --output text)
```

### 2. Build and Upload
```bash
npm run build
aws s3 sync dist/ s3://$BUCKET_NAME/ --delete
```

### 3. Invalidate CloudFront Cache
```bash
aws cloudfront create-invalidation \
  --distribution-id $CLOUDFRONT_ID \
  --paths "/*"
```

## Deploy Backend to EC2

### 1. Launch EC2 Instance
```bash
aws ec2 run-instances \
  --image-id ami-0c55b159cbfafe1f0 \
  --instance-type t3.micro \
  --key-name my-key \
  --security-group-ids sg-xxxxxx \
  --subnet-id subnet-xxxxxx \
  --block-device-mappings 'DeviceName=/dev/xvda,Ebs={VolumeSize=20}' \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=chat-server}]'
```

### 2. Set Up Backend on EC2
```bash
# SSH into EC2
ssh -i ~/my-key.pem ec2-user@<EC2-PUBLIC-IP>

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and deploy
git clone <repo-url>
cd chat-app
cd server
npm ci
npm run build

# Create systemd service
sudo tee /etc/systemd/system/chat-server.service << EOF
[Unit]
Description=Chat WebSocket Server
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/home/ec2-user/chat-app/server
ExecStart=/usr/bin/node dist/server.js
Restart=always
RestartSec=5
Environment=PORT=3001
Environment=CORS_ORIGIN=https://<cloudfront-domain>

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable chat-server
sudo systemctl start chat-server
```

## Deploy Backend to ECS (Alternative)

### 1. Create Docker Image
```bash
cd server
docker build -t chat-server .
```

### 2. Push to ECR
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag chat-server:latest <account>.dkr.ecr.us-east-1.amazonaws.com/chat-server:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/chat-server:latest
```

### 3. Create ECS Task and Service
```bash
aws ecs register-task-definition \
  --family chat-server \
  --network-mode awsvpc \
  --requires-compatibility EC2 \
  --cpu 256 \
  --memory 512 \
  --task-role-arn arn:aws:iam::<account>:role/ecs-task-role \
  --execution-role-arn arn:aws:iam::<account>:role/ecs-execution-role \
  --container-definitions '[{
    "name": "chat-server",
    "image": "<account>.dkr.ecr.us-east-1.amazonaws.com/chat-server:latest",
    "portMappings": [{"containerPort": 3001, "protocol": "tcp"}],
    "environment": [
      {"name": "PORT", "value": "3001"},
      {"name": "CORS_ORIGIN", "value": "https://<cloudfront-domain>"}
    ]
  }]'
```

## Security Notes
- In production, set `CORS_ORIGIN` to your CloudFront domain
- Use HTTPS for CloudFront with an SSL certificate
- Restrict EC2 security groups to allow only necessary ports
- Use AWS IAM roles instead of access keys
- Consider using AWS WAF for DDoS protection
