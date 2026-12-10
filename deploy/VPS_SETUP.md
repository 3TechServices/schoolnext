# SchoolNext Namecheap VPS Setup (`bieschool.website`)

- **Drupal 11 Content Hub:** `https://cms.bieschool.website`
- **Next.js Multi-Tenant Frontends:** `https://*.bieschool.website` (e.g., `school1.bieschool.website`, `school2.bieschool.website`)

## 1. Namecheap DNS Records
In Namecheap **Domain List → bieschool.website → Advanced DNS**, add:
- `A` record: `@` → `<YOUR_VPS_IP>`
- `A` record: `cms` → `<YOUR_VPS_IP>`
- `A` record: `*` → `<YOUR_VPS_IP>`

## 2. Server Prerequisites (Ubuntu 24.04)
Install **PHP 8.4 + FPM + extensions**, **MariaDB**, **Composer**, **Node.js 22+**, **PM2**, and **Nginx**:
```bash
sudo apt update && sudo apt install -y nginx mariadb-server git unzip curl software-properties-common
sudo add-apt-repository -y ppa:ondrej/php
sudo apt update && sudo apt install -y php8.4-fpm php8.4-cli php8.4-mysql php8.4-xml php8.4-gd php8.4-curl php8.4-mbstring php8.4-zip php8.4-intl php8.4-opcache
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

## 3. Clone & Install Drupal 11
```bash
sudo mkdir -p /var/www/schoolnext && sudo chown -R $USER:www-data /var/www/schoolnext
git clone git@github.com:3TechServices/schoolnext.git /var/www/schoolnext
cd /var/www/schoolnext
composer install --no-dev --optimize-autoloader
```
Create a MariaDB database & user, then install Drupal or import your exported config/DB:
```bash
./vendor/bin/drush site:install standard \
  --db-url="mysql://schoolnext_user:STRONG_PASS@127.0.0.1/schoolnext" \
  --site-name="SchoolNext Hub" \
  --account-name=admin \
  --account-pass="CHANGE_ME" -y
./vendor/bin/drush en jsonapi next next_jsonapi decoupled_router subrequests pathauto -y
```
*(Remember to update `next_site` `base_url`/`preview_url`/`revalidate_url` in Drupal `/admin/config/services/next` when ready.)*

## 4. Build & Start Next.js
Create `/var/www/schoolnext/next/.env.local`:
```env
NEXT_PUBLIC_DRUPAL_BASE_URL=https://cms.bieschool.website
DRUPAL_PREVIEW_SECRET=replace-with-strong-secret
DRUPAL_REVALIDATE_SECRET=replace-with-strong-secret
```
Build and run with PM2:
```bash
cd /var/www/schoolnext/next
npm ci
npm run build
pm2 start npm --name "schoolnext" -- start
pm2 save && pm2 startup
```

## 5. Nginx & SSL
```bash
sudo cp /var/www/schoolnext/deploy/nginx-schoolnext.conf /etc/nginx/sites-available/schoolnext
sudo ln -s /etc/nginx/sites-available/schoolnext /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```
For SSL on `cms.bieschool.website` + wildcard `*.bieschool.website`, use Certbot with DNS-01 (or Cloudflare DNS if proxied):
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d cms.bieschool.website -d bieschool.website
# For wildcard *.bieschool.website:
sudo certbot certonly --manual --preferred-challenges dns -d "*.bieschool.website" -d bieschool.website
```
