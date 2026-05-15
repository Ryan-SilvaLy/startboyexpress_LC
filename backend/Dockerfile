# 1️⃣ Base PHP 8.2 com Apache
FROM php:8.2-apache

# 2️⃣ Dependências do sistema
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libpq-dev \
    libzip-dev \
    libpng-dev \
    libjpeg-dev \
    libfreetype6-dev \
    curl \
    nodejs \
    npm \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo pdo_pgsql zip gd

# 3️⃣ Apache rewrite
RUN a2enmod rewrite

# 4️⃣ Copiar backend
COPY . /var/www/html

# 5️⃣ Instalar Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# 6️⃣ Workdir
WORKDIR /var/www/html

# 7️⃣ Instalar dependências PHP
RUN composer install --no-dev --optimize-autoloader

# 8️⃣ Build frontend
RUN npm install && npm run build

# 9️⃣ Criar pastas necessárias (CRÍTICO)
RUN mkdir -p \
    storage/app \
    storage/app/temp \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    storage/fonts \
    bootstrap/cache

# 🔟 Ajustar permissões (CRÍTICO)
RUN chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# 1️⃣1️⃣ Ajustar DocumentRoot
RUN sed -i 's|/var/www/html|/var/www/html/public|g' \
    /etc/apache2/sites-available/000-default.conf

# 1️⃣2️⃣ Expor porta
EXPOSE 80

# 1️⃣3️⃣ Start Apache
CMD ["apache2-foreground"]
