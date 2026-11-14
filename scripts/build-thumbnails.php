<?php
declare(strict_types=1);
define('QUIZ_HERO_PUBLIC_ROOT', dirname(__DIR__) . '/public');
require dirname(__DIR__) . '/src/backend/content/thumbnails.php';
if (!function_exists('imagewebp')) { fwrite(STDERR, "PHP GD with WebP support required.\n"); exit(1); }
$count = 0;
foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(QUIZ_HERO_PUBLIC_ROOT . '/images', FilesystemIterator::SKIP_DOTS)) as $file) {
    $relative = str_replace('\\', '/', substr($file->getPathname(), strlen(QUIZ_HERO_PUBLIC_ROOT) + 1));
    if (!$file->isFile() || str_contains($relative, '/.thumbnails/') || !preg_match('/\.(png|jpe?g|webp)$/i', $relative)) continue;
    thumbnail_file($relative);
    $count++;
}
echo "Processed {$count} images.\n";
