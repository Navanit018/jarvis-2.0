#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${1:-yourdomain.com}"
EMAIL="${2:-admin@${DOMAIN}}"
APP_DIR="/opt/jarvis"

echo "🚀 Setting up JARVIS 2.0 on VPS for domain: $DOMAIN (email: $EMAIL)"

# Update system
apt-get update -y
apt-get upgrade -y

# Install Docker
if ! command -v docker &>/dev/null; then
    echo "📦 Installing Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
fi

# Install Docker Compose
if ! command -v docker compose &>/dev/null; then
    echo "📦 Installing Docker Compose..."
    apt-get install -y docker-compose-plugin
fi

# Install Nginx
if ! command -v nginx &>/dev/null; then
    echo "📦 Installing Nginx..."
    apt-get install -y nginx
fi

# Install Certbot
if ! command -v certbot &>/dev/null; then
    echo "📦 Installing Certbot..."
    apt-get install -y certbot python3-certbot-nginx
fi

# Setup application directory
mkdir -p "$APP_DIR"
if [ ! -d "$APP_DIR/.git" ]; then
    echo "📥 Cloning repository..."
    git clone https://github.com/Navanit018/jarvis-2.0.git "$APP_DIR"
else
    echo "🔄 Updating repository..."
    cd "$APP_DIR" && git pull
fi

# Configure environment files
if [ ! -f "$APP_DIR/apps/api/.env" ]; then
    cp "$APP_DIR/apps/api/.env.example" "$APP_DIR/apps/api/.env"
    echo "⚠️  Please edit $APP_DIR/apps/api/.env with your API keys!"
fi

if [ ! -f "$APP_DIR/apps/web/.env" ]; then
    cat > "$APP_DIR/apps/web/.env" <<EOF
NEXT_PUBLIC_API_URL=https://$DOMAIN
NEXT_PUBLIC_WS_URL=wss://$DOMAIN
EOF
fi

# Configure Nginx
NGINX_CONF="/etc/nginx/sites-available/jarvis"
sed "s/yourdomain.com/$DOMAIN/g" "$APP_DIR/infra/nginx/jarvis.conf" > "$NGINX_CONF"

# Enable site (only HTTP first for cert issuance)
cat > /etc/nginx/sites-available/jarvis-http <<EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;
    location / {
        proxy_pass http://localhost:3000;
    }
    location ~ ^/(auth|api|health)/ {
        proxy_pass http://localhost:8000;
    }
    location /ws/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }
}
EOF

ln -sf /etc/nginx/sites-available/jarvis-http /etc/nginx/sites-enabled/jarvis
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Obtain SSL certificate
echo "🔐 Obtaining SSL certificate for $DOMAIN..."
certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos --email "$EMAIL" || {
    echo "⚠️  SSL cert failed. Continuing without HTTPS..."
}

# Enable HTTPS Nginx config after cert
if [ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
    ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/jarvis
    nginx -t && systemctl reload nginx
fi

# Start services
echo "🐳 Starting Docker services..."
cd "$APP_DIR"
docker compose up -d --build

# Setup cert renewal cron
if ! crontab -l 2>/dev/null | grep -q "certbot renew"; then
    (crontab -l 2>/dev/null; echo "0 12 * * * /usr/bin/certbot renew --quiet && systemctl reload nginx") | crontab -
    echo "✅ SSL auto-renewal cron job set"
fi

echo ""
echo "✅ JARVIS 2.0 is now running!"
echo "   Frontend: https://$DOMAIN"
echo "   API:      https://$DOMAIN/api"
echo "   Health:   https://$DOMAIN/health"
echo ""
echo "📝 Don't forget to set your OPENAI_API_KEY in $APP_DIR/apps/api/.env"
