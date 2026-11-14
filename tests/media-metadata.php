<?php
declare(strict_types=1);
$directory = sys_get_temp_dir() . '/quizhero-metadata-test-' . bin2hex(random_bytes(6));
define('QUIZ_HERO_PUBLIC_ROOT', $directory . '/public');
require dirname(__DIR__) . '/src/backend/content/thumbnails.php';
require dirname(__DIR__) . '/src/backend/content/media-metadata.php';
require dirname(__DIR__) . '/src/backend/content/media.php';
function check(bool $condition, string $message): void { if (!$condition) throw new RuntimeException($message); }
mkdir(QUIZ_HERO_PUBLIC_ROOT . '/images', 0755, true);
mkdir($directory . '/shared', 0755, true);
symlink($directory . '/shared', QUIZ_HERO_PUBLIC_ROOT . '/images/uploads');
$source = $directory . '/shared/example.png';
try {
    $image = imagecreatetruecolor(100, 100);
    imagepng($image, $source);
    $first = media_file_metadata($source);
    check($first['width'] === 100 && $first['hash'] === hash_file('sha256', $source), 'Metadata contains dimensions and full content hash');
    persist_media_metadata();
    check(is_file(media_metadata_cache_path()), 'Metadata persisted');
    check(media_file_metadata($source) === $first, 'Unchanged metadata reused');
    $usage = [['id' => 1]];
    $relative = 'images/uploads/example.png';
    $version = media_version($relative, $usage, $first['hash']);
    check(media_version($relative, $usage) === $version, 'Fresh and cached versions agree for shared upload symlink');
    imagefilledrectangle($image, 0, 0, 100, 100, imagecolorallocate($image, 230, 80, 70));
    imagepng($image, $source, 0);
    clearstatcache();
    $changed = media_file_metadata($source);
    check($changed['hash'] !== $first['hash'], 'Changed image rechecked');
    check(media_version($relative, $usage) !== $version, 'Replacement guard reads current bytes');
    check(media_version($relative, [['id' => 2]], $changed['hash']) !== media_version($relative, $usage), 'Usage changes still change version');
    imagedestroy($image);
    echo "Media metadata checks passed.\n";
} finally {
    @unlink(media_metadata_cache_path());
    @unlink($source);
    @unlink(QUIZ_HERO_PUBLIC_ROOT . '/images/uploads');
    @rmdir(QUIZ_HERO_PUBLIC_ROOT . '/images');
    @rmdir(QUIZ_HERO_PUBLIC_ROOT);
    @rmdir($directory . '/shared');
    @rmdir($directory);
}
