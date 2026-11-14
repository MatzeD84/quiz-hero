<?php
declare(strict_types=1);
$directory = sys_get_temp_dir() . '/quizhero-thumbnails-' . bin2hex(random_bytes(6));
define('QUIZ_HERO_PUBLIC_ROOT', $directory);
require dirname(__DIR__) . '/src/backend/content/thumbnails.php';
function check(bool $value, string $message): void { if (!$value) throw new RuntimeException($message); }
mkdir($directory . '/images/uploads', 0755, true);
try {
    $image = imagecreatetruecolor(1000, 600);
    imagealphablending($image, false);
    imagesavealpha($image, true);
    imagefill($image, 0, 0, imagecolorallocatealpha($image, 0, 0, 0, 127));
    for ($x = 100; $x < 900; $x++) imageline($image, $x, 100, $x, 500, imagecolorallocate($image, $x % 255, 120, 220));
    $source = $directory . '/images/uploads/test.png';
    imagepng($image, $source, 0);
    $originalHash = hash_file('sha256', $source);
    foreach (['florenz-ponte vecchio-0.png', 'brücke am fluss.png'] as $name) {
        copy($source, $directory . '/images/uploads/' . $name);
        $namedThumbnail = thumbnail_file('images/uploads/' . $name, true);
        check($namedThumbnail !== null && getimagesize($namedThumbnail)[0] === 320, 'Spaces and Unicode supported');
    }
    check(thumbnail_source("images/uploads/test\0.png") === null, 'Null bytes rejected');
    check(thumbnail_source('images/uploads/../uploads/test.png') === null, 'Internal traversal rejected');
    check(thumbnail_source('images/uploads\\test.png') === null, 'Alternate separator rejected');
    $thumb = thumbnail_file('images/uploads/test.png');
    check($thumb !== $source && is_file($thumb), 'Thumbnail generated');
    check(getimagesize($thumb)[0] === 320 && getimagesize($thumb)[1] === 192, 'Aspect ratio retained');
    check(filesize($thumb) < filesize($source), 'Thumbnail smaller');
    check(hash_file('sha256', $source) === $originalHash, 'Original untouched');
    $decoded = imagecreatefromwebp($thumb);
    check((imagecolorat($decoded, 0, 0) >> 24) === 127, 'Transparency retained');
    imagedestroy($decoded);
    check(thumbnail_file('images/uploads/test.png') === $thumb, 'Cache reused');
    file_put_contents($thumb, 'broken thumbnail');
    clearstatcache();
    check(thumbnail_file('images/uploads/test.png', true) === $thumb && getimagesize($thumb)[0] === 320, 'Manual regeneration repairs cached image');
    check(hash_file('sha256', $source) === $originalHash, 'Regeneration leaves original untouched');
    unlink($thumb);
    touch($thumb . '.original');
    thumbnail_file('images/uploads/test.png', true);
    check(is_file($thumb) && !is_file($thumb . '.original'), 'Manual regeneration bypasses old fallback marker');
    check(thumbnail_file('../test.png') === null, 'Traversal rejected');
    check(thumbnail_file('images/uploads/missing.png') === null, 'Missing file rejected');
    imagefilledrectangle($image, 0, 0, 1000, 600, imagecolorallocate($image, 220, 50, 50));
    imagepng($image, $source, 0);
    clearstatcache();
    $replacement = thumbnail_file('images/uploads/test.png');
    check($replacement !== $thumb, 'Replacement gets new cache file');
    delete_thumbnail_files('images/uploads/test.png');
    check(!is_file($thumb) && !is_file($replacement), 'All associated variants removed');
    imagedestroy($image);
    echo "Thumbnail checks passed.\n";
} finally {
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($iterator as $entry) $entry->isDir() ? rmdir($entry->getPathname()) : unlink($entry->getPathname());
    rmdir($directory);
}
