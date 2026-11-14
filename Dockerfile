FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev libpng-dev libjpeg62-turbo-dev libwebp-dev \
    && docker-php-ext-configure gd --with-jpeg --with-webp \
    && docker-php-ext-install mbstring pdo_mysql gd \
    && a2enmod rewrite headers \
    && sed -ri 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf \
    && rm -rf /var/lib/apt/lists/*

COPY docker/php/uploads.ini /usr/local/etc/php/conf.d/quiz-hero-uploads.ini

WORKDIR /var/www/html

RUN sed -ri 's#/var/www/html#/var/www/html/public#g' /etc/apache2/sites-available/*.conf

COPY . /var/www/html
