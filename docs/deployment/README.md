# Deployment Guide - Enterprise Architecture Visualization

This comprehensive deployment guide covers production deployment, environment setup, monitoring, and maintenance procedures for the Enterprise Architecture Visualization platform.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Production Deployment](#production-deployment)
4. [Docker Deployment](#docker-deployment)
5. [Cloud Deployment](#cloud-deployment)
6. [Monitoring & Logging](#monitoring--logging)
7. [Security Hardening](#security-hardening)
8. [Performance Optimization](#performance-optimization)
9. [Backup & Recovery](#backup--recovery)
10. [Maintenance Procedures](#maintenance-procedures)
11. [Troubleshooting](#troubleshooting)

## 🚀 Prerequisites

### System Requirements

**Minimum Production Requirements:**
- **CPU**: 4 cores (2.4 GHz or higher)
- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 50GB SSD (100GB recommended)
- **Network**: 100 Mbps minimum, 1 Gbps recommended
- **OS**: Ubuntu 20.04+, CentOS 8+, or Windows Server 2019+

**Recommended Production Requirements:**
- **CPU**: 8 cores (3.0 GHz or higher)
- **RAM**: 32GB
- **Storage**: 200GB NVMe SSD
- **Network**: 10 Gbps
- **OS**: Ubuntu 22.04 LTS

### Software Requirements

**Required Software:**
- **Node.js**: 18.x LTS or higher
- **npm**: 8.x or higher
- **Docker**: 20.x or higher (for containerized deployment)
- **Docker Compose**: 2.x or higher
- **Nginx**: 1.18+ (for reverse proxy)
- **PostgreSQL**: 13+ (for database)
- **Redis**: 6+ (for caching)

**Optional Software:**
- **Prometheus**: For metrics collection
- **Grafana**: For monitoring dashboards
- **ELK Stack**: For log aggregation
- **Certbot**: For SSL certificate management

### Network Requirements

**Port Requirements:**
- **80**: HTTP (redirected to HTTPS)
- **443**: HTTPS (main application)
- **3000**: Development server (optional)
- **5432**: PostgreSQL (if external)
- **6379**: Redis (if external)
- **9090**: Prometheus (optional)
- **3001**: Grafana (optional)

**Firewall Configuration:**
```bash
# Allow required ports
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp  # SSH
sudo ufw enable
```

## 🛠️ Environment Setup

### Development Environment

**1. Clone Repository:**
```bash
git clone https://github.com/your-org/enterprise-architecture-viz.git
cd enterprise-architecture-viz
```

**2. Install Dependencies:**
```bash
npm install
```

**3. Environment Configuration:**
```bash
# Copy environment template
cp .env.example .env.local

# Edit environment variables
nano .env.local
```

**4. Database Setup:**
```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql
CREATE DATABASE enterprise_arch_viz;
CREATE USER ea_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE enterprise_arch_viz TO ea_user;
\q
```

**5. Redis Setup:**
```bash
# Install Redis
sudo apt install redis-server

# Configure Redis
sudo nano /etc/redis/redis.conf
# Set password and other security settings

# Start Redis
sudo systemctl start redis
sudo systemctl enable redis
```

### Production Environment

**1. Server Preparation:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y curl wget git unzip software-properties-common

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

**2. Application Directory:**
```bash
# Create application directory
sudo mkdir -p /opt/enterprise-arch-viz
sudo chown $USER:$USER /opt/enterprise-arch-viz
cd /opt/enterprise-arch-viz

# Clone application
git clone https://github.com/your-org/enterprise-architecture-viz.git .
```

**3. Environment Configuration:**
```bash
# Create production environment file
cat > .env.production << EOF
NODE_ENV=production
VITE_NODE_ENV=production
VITE_API_URL=https://api.enterprise-arch-viz.com
VITE_CDN_URL=https://cdn.enterprise-arch-viz.com
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
VITE_ANALYTICS_ID=GA-XXXXXXXXX
VITE_ENABLE_PWA=true
VITE_ENABLE_ANALYTICS=true
VITE_ERROR_TRACKING=true
VITE_PERFORMANCE_MONITORING=true
EOF
```

## 🚀 Production Deployment

### Method 1: Traditional Deployment

**1. Build Application:**
```bash
# Install dependencies
npm ci --only=production

# Build for production
npm run build

# Test build
npm run preview
```

**2. Configure Nginx:**
```bash
# Install Nginx
sudo apt install nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/enterprise-arch-viz
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name enterprise-arch-viz.com www.enterprise-arch-viz.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name enterprise-arch-viz.com www.enterprise-arch-viz.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/enterprise-arch-viz.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/enterprise-arch-viz.com/privkey.pem;
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers off;

    # Security Headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    # Root directory
    root /opt/enterprise-arch-viz/dist;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Static file caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header Vary Accept-Encoding;
    }

    # API proxy
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**3. Enable Site:**
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/enterprise-arch-viz /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

**4. SSL Certificate:**
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d enterprise-arch-viz.com -d www.enterprise-arch-viz.com

# Set up auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Method 2: Docker Deployment

**1. Docker Compose Setup:**
```bash
# Create docker-compose.yml
cat > docker-compose.yml << EOF
version: '3.8'

services:
  app:
    build: .
    ports:
      - "80:80"
      - "443:443"
    environment:
      - NODE_ENV=production
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - api
    restart: unless-stopped

  api:
    build: ./api
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://ea_user:secure_password@postgres:5432/enterprise_arch_viz
      - REDIS_URL=redis://redis:6379
    volumes:
      - api_logs:/app/logs
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=enterprise_arch_viz
      - POSTGRES_USER=ea_user
      - POSTGRES_PASSWORD=secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass secure_redis_password
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  api_logs:
EOF
```

**2. Build and Deploy:**
```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### Method 3: Cloud Deployment

#### AWS Deployment

**1. EC2 Setup:**
```bash
# Launch EC2 instance
aws ec2 run-instances \
  --image-id ami-0c02fb55956c7d316 \
  --instance-type t3.medium \
  --key-name your-key-pair \
  --security-group-ids sg-xxxxxxxxx \
  --subnet-id subnet-xxxxxxxxx \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=enterprise-arch-viz}]'
```

**2. RDS Database:**
```bash
# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier enterprise-arch-viz-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username ea_user \
  --master-user-password secure_password \
  --allocated-storage 20
```

**3. Application Load Balancer:**
```bash
# Create ALB
aws elbv2 create-load-balancer \
  --name enterprise-arch-viz-alb \
  --subnets subnet-xxxxxxxxx subnet-yyyyyyyyy \
  --security-groups sg-xxxxxxxxx
```

#### Azure Deployment

**1. Virtual Machine:**
```bash
# Create VM
az vm create \
  --resource-group enterprise-arch-viz-rg \
  --name enterprise-arch-viz-vm \
  --image UbuntuLTS \
  --size Standard_D2s_v3 \
  --admin-username azureuser \
  --generate-ssh-keys
```

**2. Database:**
```bash
# Create PostgreSQL server
az postgres flexible-server create \
  --resource-group enterprise-arch-viz-rg \
  --name enterprise-arch-viz-db \
  --admin-user ea_user \
  --admin-password secure_password \
  --sku-name Standard_B1ms
```

#### Google Cloud Deployment

**1. Compute Engine:**
```bash
# Create VM instance
gcloud compute instances create enterprise-arch-viz \
  --zone=us-central1-a \
  --machine-type=e2-medium \
  --image-family=ubuntu-2004-lts \
  --image-project=ubuntu-os-cloud
```

**2. Cloud SQL:**
```bash
# Create PostgreSQL instance
gcloud sql instances create enterprise-arch-viz-db \
  --database-version=POSTGRES_13 \
  --tier=db-f1-micro \
  --region=us-central1
```

## 📊 Monitoring & Logging

### Application Monitoring

**1. Prometheus Setup:**
```bash
# Install Prometheus
wget https://github.com/prometheus/prometheus/releases/download/v2.45.0/prometheus-2.45.0.linux-amd64.tar.gz
tar xvf prometheus-*.tar.gz
cd prometheus-*

# Create configuration
cat > prometheus.yml << EOF
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'enterprise-arch-viz'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/api/metrics'
EOF

# Start Prometheus
./prometheus --config.file=prometheus.yml
```

**2. Grafana Setup:**
```bash
# Install Grafana
sudo apt-get install -y apt-transport-https
sudo apt-get install -y software-properties-common wget
wget -q -O - https://packages.grafana.com/gpg.key | sudo apt-key add -
echo "deb https://packages.grafana.com/oss/deb stable main" | sudo tee -a /etc/apt/sources.list.d/grafana.list
sudo apt-get update
sudo apt-get install grafana

# Start Grafana
sudo systemctl start grafana-server
sudo systemctl enable grafana-server
```

**3. Application Metrics:**
```javascript
// Add metrics endpoint
app.get('/api/metrics', (req, res) => {
  const metrics = {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    timestamp: new Date().toISOString(),
  };
  res.json(metrics);
});
```

### Logging Setup

**1. Winston Logger:**
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'enterprise-architecture-viz' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

**2. Log Rotation:**
```bash
# Install logrotate
sudo apt install logrotate

# Create logrotate configuration
sudo nano /etc/logrotate.d/enterprise-arch-viz
```

**Logrotate Configuration:**
```
/opt/enterprise-arch-viz/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload nginx
    endscript
}
```

## 🔒 Security Hardening

### SSL/TLS Configuration

**1. Strong SSL Configuration:**
```nginx
# Nginx SSL configuration
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
ssl_prefer_server_ciphers off;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
ssl_stapling on;
ssl_stapling_verify on;
```

**2. Security Headers:**
```nginx
# Security headers
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://api.enterprise-arch-viz.com; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
```

### Firewall Configuration

**1. UFW Setup:**
```bash
# Configure firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

**2. Fail2ban Setup:**
```bash
# Install fail2ban
sudo apt install fail2ban

# Configure fail2ban
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo nano /etc/fail2ban/jail.local
```

### Database Security

**1. PostgreSQL Hardening:**
```bash
# Edit PostgreSQL configuration
sudo nano /etc/postgresql/13/main/postgresql.conf

# Add security settings
listen_addresses = 'localhost'
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB
```

**2. Redis Security:**
```bash
# Edit Redis configuration
sudo nano /etc/redis/redis.conf

# Add security settings
requirepass your_secure_password
bind 127.0.0.1
protected-mode yes
```

## ⚡ Performance Optimization

### Nginx Optimization

**1. Nginx Configuration:**
```nginx
# Worker processes
worker_processes auto;
worker_connections 1024;

# Gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_proxied any;
gzip_comp_level 6;
gzip_types
    text/plain
    text/css
    text/xml
    text/javascript
    application/json
    application/javascript
    application/xml+rss
    application/atom+xml
    image/svg+xml;

# Caching
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary Accept-Encoding;
}
```

**2. Application Optimization:**
```javascript
// Enable compression
app.use(compression());

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
```

### Database Optimization

**1. PostgreSQL Optimization:**
```sql
-- Create indexes
CREATE INDEX idx_entities_layer ON entities(layer);
CREATE INDEX idx_entities_domain ON entities(domain);
CREATE INDEX idx_entities_status ON entities(status);

-- Analyze tables
ANALYZE entities;
ANALYZE relationships;
```

**2. Redis Optimization:**
```bash
# Redis configuration
maxmemory 256mb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

## 💾 Backup & Recovery

### Database Backup

**1. Automated Backup Script:**
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups"
DB_NAME="enterprise_arch_viz"
DB_USER="ea_user"

# Create backup directory
mkdir -p $BACKUP_DIR

# Create database backup
pg_dump -U $DB_USER -h localhost $DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/db_backup_$DATE.sql

# Remove old backups (keep last 30 days)
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +30 -delete

# Upload to cloud storage (optional)
# aws s3 cp $BACKUP_DIR/db_backup_$DATE.sql.gz s3://your-backup-bucket/
```

**2. Backup Cron Job:**
```bash
# Add to crontab
crontab -e

# Daily backup at 2 AM
0 2 * * * /opt/enterprise-arch-viz/scripts/backup.sh
```

### Application Backup

**1. Configuration Backup:**
```bash
#!/bin/bash
# config_backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups/config"

mkdir -p $BACKUP_DIR

# Backup configuration files
tar -czf $BACKUP_DIR/config_backup_$DATE.tar.gz \
  /opt/enterprise-arch-viz/.env.production \
  /etc/nginx/sites-available/enterprise-arch-viz \
  /etc/ssl/certs/enterprise-arch-viz.com.crt \
  /etc/ssl/private/enterprise-arch-viz.com.key
```

### Recovery Procedures

**1. Database Recovery:**
```bash
# Stop application
sudo systemctl stop nginx
sudo systemctl stop enterprise-arch-viz

# Restore database
psql -U ea_user -h localhost enterprise_arch_viz < backup_file.sql

# Start application
sudo systemctl start enterprise-arch-viz
sudo systemctl start nginx
```

**2. Full System Recovery:**
```bash
# Restore from backup
tar -xzf config_backup_DATE.tar.gz -C /

# Restore database
psql -U ea_user -h localhost enterprise_arch_viz < db_backup_DATE.sql

# Restart services
sudo systemctl restart nginx
sudo systemctl restart enterprise-arch-viz
```

## 🔧 Maintenance Procedures

### Regular Maintenance

**1. Weekly Tasks:**
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Check disk space
df -h

# Check log files
sudo journalctl -u nginx --since "1 week ago"
sudo journalctl -u enterprise-arch-viz --since "1 week ago"

# Monitor resource usage
htop
```

**2. Monthly Tasks:**
```bash
# Security audit
npm audit
sudo apt list --upgradable

# Performance review
# Check application metrics
# Review error logs
# Analyze slow queries

# Backup verification
# Test backup restoration
# Verify backup integrity
```

**3. Quarterly Tasks:**
```bash
# SSL certificate renewal
sudo certbot renew

# Database maintenance
sudo -u postgres vacuumdb --all --analyze

# Application updates
git pull origin main
npm install
npm run build
sudo systemctl restart enterprise-arch-viz
```

### Update Procedures

**1. Application Updates:**
```bash
# Create backup
./scripts/backup.sh

# Pull latest code
git pull origin main

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Test build
npm run preview

# Restart application
sudo systemctl restart enterprise-arch-viz

# Verify deployment
curl -I https://enterprise-arch-viz.com
```

**2. Database Updates:**
```bash
# Create database backup
pg_dump -U ea_user -h localhost enterprise_arch_viz > backup.sql

# Run migrations
npm run migrate

# Verify data integrity
npm run verify-data

# Rollback if needed
psql -U ea_user -h localhost enterprise_arch_viz < backup.sql
```

## 🛠️ Troubleshooting

### Common Issues

**1. Application Won't Start:**
```bash
# Check logs
sudo journalctl -u enterprise-arch-viz -f

# Check port availability
sudo netstat -tlnp | grep :3000

# Check Node.js version
node --version

# Check dependencies
npm list
```

**2. Database Connection Issues:**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connection
psql -U ea_user -h localhost -d enterprise_arch_viz

# Check logs
sudo tail -f /var/log/postgresql/postgresql-13-main.log
```

**3. Nginx Issues:**
```bash
# Check Nginx status
sudo systemctl status nginx

# Test configuration
sudo nginx -t

# Check error logs
sudo tail -f /var/log/nginx/error.log

# Check access logs
sudo tail -f /var/log/nginx/access.log
```

**4. SSL Certificate Issues:**
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew

# Check certificate expiration
openssl x509 -in /etc/letsencrypt/live/enterprise-arch-viz.com/fullchain.pem -text -noout | grep "Not After"
```

### Performance Issues

**1. Slow Application:**
```bash
# Check CPU usage
top

# Check memory usage
free -h

# Check disk I/O
iotop

# Check network usage
iftop
```

**2. Database Performance:**
```sql
-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) 
FROM pg_tables 
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Emergency Procedures

**1. Service Recovery:**
```bash
# Restart all services
sudo systemctl restart nginx
sudo systemctl restart postgresql
sudo systemctl restart redis
sudo systemctl restart enterprise-arch-viz

# Check service status
sudo systemctl status nginx postgresql redis enterprise-arch-viz
```

**2. Data Recovery:**
```bash
# Stop application
sudo systemctl stop enterprise-arch-viz

# Restore from latest backup
psql -U ea_user -h localhost enterprise_arch_viz < /opt/backups/latest_backup.sql

# Start application
sudo systemctl start enterprise-arch-viz
```

**3. Emergency Rollback:**
```bash
# Revert to previous version
git checkout HEAD~1

# Rebuild application
npm run build

# Restart services
sudo systemctl restart enterprise-arch-viz
```

---

## 📞 Support

### Getting Help

**Emergency Support:**
- **Phone**: +1-555-ARCH-VIZ (24/7)
- **Email**: emergency@enterprise-arch-viz.com
- **Slack**: #enterprise-arch-viz-emergency

**Regular Support:**
- **Email**: support@enterprise-arch-viz.com
- **Documentation**: [User Manual](../user-manual/README.md)
- **Community**: [User Forum](https://community.enterprise-arch-viz.com)

### Escalation Procedures

1. **Level 1**: Check documentation and common issues
2. **Level 2**: Contact support team
3. **Level 3**: Escalate to senior support
4. **Level 4**: Contact development team
5. **Level 5**: Emergency response team

---

**Next Steps:**
- Review [Docker Setup](./docker.md) for containerized deployment
- Check [Monitoring & Logging](./monitoring.md) for observability
- Explore [Security Hardening](./security.md) for security best practices
- Review [Performance Optimization](./performance.md) for tuning guidance 