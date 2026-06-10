# AWS Deployment Guide

Deploy the real-time chat app to AWS using **Docker Compose on EC2** (recommended) or **ECS + ECR** (production-scale alternative).

---

## Architecture Overview

```
Internet
    │
    ▼
Route 53 (optional custom domain)
    │
    ▼
EC2 Instance  (t3.small, Ubuntu 24.04)
    │
    ├── Docker: chat-frontend  (nginx :80 → public)
    │       ├── Serves Vue 3 SPA (static files)
    │       └── Proxies /socket.io/* → chat-backend:3001
    │
    └── Docker: chat-backend   (Node.js :3001 → internal only)
            └── Socket.IO WebSocket server
```

All traffic enters on port **80** (or 443 with HTTPS). nginx handles both the SPA and WebSocket proxying. The backend is never exposed directly to the internet.

---

## Method 1 — EC2 + Docker Compose (Recommended)

This is the fastest path. You copy the project to EC2 and run the same `docker compose` command you use locally.

### Prerequisites

- AWS account with permissions to create EC2 instances and security groups
- AWS CLI installed and configured (`aws configure`)
- An EC2 key pair created (for SSH access)

---

### Step 1 — Launch an EC2 Instance

Use the AWS Console or CLI. **Ubuntu 24.04 LTS** on **t3.small** (1 vCPU, 2 GB RAM) is sufficient.

**Via AWS Console:**
1. Go to **EC2 → Launch Instance**
2. Choose **Ubuntu Server 24.04 LTS (HVM), SSD** (x86_64)
3. Instance type: **t3.small** (or t3.micro for low traffic)
4. Key pair: select or create one (download the `.pem` file)
5. Network settings → **Allow SSH (22)**, **HTTP (80)**, **HTTPS (443)** from `0.0.0.0/0`
6. Storage: **20 GB** gp3
7. Click **Launch Instance**

**Via CLI:**
```bash
# Replace placeholders with your own values
aws ec2 run-instances \
  --image-id ami-0c7217cdde317cfec \
  --instance-type t3.small \
  --key-name YOUR_KEY_PAIR_NAME \
  --security-group-ids YOUR_SG_ID \
  --subnet-id YOUR_SUBNET_ID \
  --block-device-mappings "DeviceName=/dev/sda1,Ebs={VolumeSize=20,VolumeType=gp3}" \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=chat-app}]" \
  --query "Instances[0].PublicIpAddress" \
  --output text
```

> Note the **Public IPv4 address** — you'll need it throughout.

---

### Step 2 — Security Group Rules

Make sure your instance's security group allows these inbound rules:

| Port | Protocol | Source      | Purpose              |
|------|----------|-------------|----------------------|
| 22   | TCP      | Your IP     | SSH access           |
| 80   | TCP      | 0.0.0.0/0   | HTTP (chat app)      |
| 443  | TCP      | 0.0.0.0/0   | HTTPS (if using TLS) |

```bash
# If you need to create the security group from scratch:
SG_ID=$(aws ec2 create-security-group \
  --group-name chat-app-sg \
  --description "Chat app security group" \
  --query "GroupId" --output text)

aws ec2 authorize-security-group-ingress --group-id $SG_ID \
  --protocol tcp --port 22 --cidr $(curl -s ifconfig.me)/32   # SSH - your IP only

aws ec2 authorize-security-group-ingress --group-id $SG_ID \
  --protocol tcp --port 80 --cidr 0.0.0.0/0                   # HTTP

aws ec2 authorize-security-group-ingress --group-id $SG_ID \
  --protocol tcp --port 443 --cidr 0.0.0.0/0                  # HTTPS
```

---

### Step 3 — Install Docker on EC2

SSH into your instance, then install Docker and Docker Compose:

```bash
ssh -i ~/YOUR_KEY.pem ubuntu@YOUR_EC2_PUBLIC_IP

# Install Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
newgrp docker               # apply group change without re-login

# Verify
docker --version            # Docker 27.x.x
docker compose version      # Docker Compose v2.x.x
```

---

### Step 4 — Copy the Project to EC2

**Option A — rsync (if the project is on your machine):**
```bash
# Run this from your local machine (outside the EC2 SSH session)
rsync -avz --exclude node_modules --exclude dist --exclude .git \
  -e "ssh -i ~/YOUR_KEY.pem" \
  ./chat-app/ ubuntu@YOUR_EC2_PUBLIC_IP:~/chat-app/
```

**Option B — git clone (if the project is on GitHub):**
```bash
# Run inside the EC2 SSH session
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO/chat-app
```

---

### Step 5 — Build and Start

```bash
# Inside EC2, in the chat-app directory
cd ~/chat-app

docker compose up --build -d
```

First build takes about 2–3 minutes. After that:

```bash
docker compose ps       # both containers should show "running"
docker compose logs -f  # stream logs (Ctrl+C to exit)
```

Access the app at: **http://YOUR_EC2_PUBLIC_IP**

---

### Step 6 — Test WebSocket

Open the URL in **two browser windows**, enter different usernames, and send messages. You should see them appear in real time in both windows.

To verify the WebSocket handshake from the server:
```bash
curl -s "http://localhost:80/socket.io/?EIO=4&transport=polling" | head -c 200
```
Should return a Socket.IO handshake response (starts with `0{`).

---

### Step 7 — Keep the App Running (auto-restart)

The `docker-compose.yml` already sets `restart: unless-stopped`, so containers restart automatically after a reboot or crash. To also start Docker on system boot:

```bash
sudo systemctl enable docker
```

---

### Updating the App

After making code changes:

```bash
# On your local machine — push updated files to EC2
rsync -avz --exclude node_modules --exclude dist --exclude .git \
  -e "ssh -i ~/YOUR_KEY.pem" \
  ./chat-app/ ubuntu@YOUR_EC2_PUBLIC_IP:~/chat-app/

# On EC2 — rebuild and restart
ssh -i ~/YOUR_KEY.pem ubuntu@YOUR_EC2_PUBLIC_IP \
  "cd ~/chat-app && docker compose up --build -d"
```

Zero-downtime tip: Docker Compose will rebuild only changed layers and restart only affected containers.

---

### Optional — Add a Custom Domain + HTTPS

1. **Route 53** (or any DNS provider): Create an **A record** pointing `chat.yourdomain.com` → your EC2 public IP.

2. **Install Certbot** on EC2 for a free Let's Encrypt certificate:
```bash
sudo apt install -y certbot

# Obtain certificate (stops nginx temporarily)
sudo certbot certonly --standalone -d chat.yourdomain.com

# Certificates will be at:
# /etc/letsencrypt/live/chat.yourdomain.com/fullchain.pem
# /etc/letsencrypt/live/chat.yourdomain.com/privkey.pem
```

3. **Update `nginx.conf`** to add HTTPS and redirect HTTP:
```nginx
server {
    listen 80;
    server_name chat.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name chat.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/chat.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/chat.yourdomain.com/privkey.pem;

    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /socket.io/ {
        proxy_pass http://chat-backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }
}
```

4. Mount the certificate into the Docker container by updating `docker-compose.yml`:
```yaml
  chat-frontend:
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt:ro
    ports:
      - "80:80"
      - "443:443"
```

5. Rebuild: `docker compose up --build -d`

---

## Method 2 — ECS + ECR (Production Scale)

Use this if you need auto-scaling, managed container orchestration, or CI/CD pipelines.

### Prerequisites

- AWS CLI configured
- Docker installed locally
- AWS account ID (run `aws sts get-caller-identity --query Account --output text`)

---

### Step 1 — Create ECR Repositories

```bash
REGION="us-east-1"
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# Create repos
aws ecr create-repository --repository-name chat-frontend --region $REGION
aws ecr create-repository --repository-name chat-backend  --region $REGION

echo "Frontend: $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/chat-frontend"
echo "Backend:  $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/chat-backend"
```

### Step 2 — Build and Push Images

```bash
REGION="us-east-1"
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_HOST="$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com"

# Authenticate Docker to ECR
aws ecr get-login-password --region $REGION | \
  docker login --username AWS --password-stdin $ECR_HOST

# Build
cd chat-app
docker build -f Dockerfile.frontend -t $ECR_HOST/chat-frontend:latest .
docker build -f server/Dockerfile   -t $ECR_HOST/chat-backend:latest  ./server

# Push
docker push $ECR_HOST/chat-frontend:latest
docker push $ECR_HOST/chat-backend:latest
```

### Step 3 — Create ECS Cluster

```bash
aws ecs create-cluster --cluster-name chat-app --region $REGION
```

### Step 4 — Register Task Definitions

Save this as `task-definition.json` (replace `ACCOUNT_ID` and `REGION`):

```json
{
  "family": "chat-app",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::ACCOUNT_ID:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "chat-backend",
      "image": "ACCOUNT_ID.dkr.ecr.REGION.amazonaws.com/chat-backend:latest",
      "portMappings": [{ "containerPort": 3001 }],
      "environment": [
        { "name": "PORT",     "value": "3001" },
        { "name": "NODE_ENV", "value": "production" }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group":         "/ecs/chat-app",
          "awslogs-region":        "REGION",
          "awslogs-stream-prefix": "backend"
        }
      }
    },
    {
      "name": "chat-frontend",
      "image": "ACCOUNT_ID.dkr.ecr.REGION.amazonaws.com/chat-frontend:latest",
      "portMappings": [{ "containerPort": 80 }],
      "dependsOn": [{ "containerName": "chat-backend", "condition": "START" }],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group":         "/ecs/chat-app",
          "awslogs-region":        "REGION",
          "awslogs-stream-prefix": "frontend"
        }
      }
    }
  ]
}
```

```bash
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json \
  --region $REGION
```

### Step 5 — Create a Service

```bash
aws ecs create-service \
  --cluster chat-app \
  --service-name chat-app-service \
  --task-definition chat-app \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[YOUR_SUBNET_ID],securityGroups=[YOUR_SG_ID],assignPublicIp=ENABLED}" \
  --region $REGION
```

### Step 6 — Deploy Updates

```bash
# Rebuild and push new images (same commands as Step 2)
# Then force a new deployment:
aws ecs update-service \
  --cluster chat-app \
  --service chat-app-service \
  --force-new-deployment \
  --region $REGION
```

---

## Troubleshooting

### Containers not starting
```bash
docker compose logs chat-backend    # check server errors
docker compose logs chat-frontend   # check nginx errors
```

### WebSocket connection refused
```bash
# Verify nginx is proxying socket.io correctly
curl "http://YOUR_IP/socket.io/?EIO=4&transport=polling"
# Expected: starts with  0{"sid":"...
```

### Port 80 already in use on EC2
```bash
sudo lsof -i :80          # find what's using it
sudo systemctl stop nginx  # stop system nginx if installed
docker compose up -d
```

### After EC2 reboot, containers are stopped
```bash
sudo systemctl enable docker   # make Docker start on boot
docker compose up -d           # restart containers
```

### Check EC2 security group
```bash
# From your local machine — should return the HTML of the chat app
curl -I http://YOUR_EC2_PUBLIC_IP
```

---

## Cost Estimate (EC2 Method)

| Resource | Type | Approx. Monthly Cost |
|---|---|---|
| EC2 instance | t3.small | ~$15 |
| EBS storage | 20 GB gp3 | ~$1.60 |
| Data transfer | first 100 GB/mo free | $0 |
| Elastic IP (if used) | static IP | ~$3.60 |
| **Total** | | **~$20/month** |

Use a **t3.micro** (~$8/month) for a demo/assessment environment.

---

## Quick Reference

```bash
# SSH into EC2
ssh -i ~/YOUR_KEY.pem ubuntu@YOUR_EC2_PUBLIC_IP

# Start / stop
docker compose up -d
docker compose down

# View logs
docker compose logs -f

# Rebuild after code changes
docker compose up --build -d

# Check running containers
docker compose ps

# Check socket.io endpoint
curl "http://localhost/socket.io/?EIO=4&transport=polling"
```
