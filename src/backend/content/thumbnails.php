<?php
declare(strict_types=1);

// Cache lives in shared uploads, but is never a separate media-library item.
function thumbnail_source(string $relative): ?string
{
    // Existing image names may contain spaces or Unicode. Confinement is checked
    // with realpath below; reject controls, alternate separators and traversal.
    if (!preg_match('~^images/[^\x00-\x1F\x7F]+\.(png|jpe?g|webp)$~iu', $relative) || str_contains($relative, '\\') || str_contains($relative, '..') || str_contains($relative, '/.thumbnails/')) return null;
    $root = realpath(QUIZ_HERO_PUBLIC_ROOT . (str_starts_with($relative, 'images/uploads/') ? '/images/uploads' : '/images'));
    $source = realpath(QUIZ_HERO_PUBLIC_ROOT . '/' . $relative);
    if (!$root || !$source || !str_starts_with($source, $root . DIRECTORY_SEPARATOR) || !is_file($source)) return null;
    return $source;
}

function thumbnail_file(string $relative, bool $force = false): ?string
{
    $source = thumbnail_source($relative);
    if (!$source) return null;
    $directory = QUIZ_HERO_PUBLIC_ROOT . '/images/uploads/.thumbnails/' . hash('sha256', $relative);
    $target = $directory . '/' . hash_file('sha256', $source) . '-v1.webp';
    if (!$force && is_file($target)) return $target;
    if (!$force && is_file($target . '.original')) return $source;
    if (!function_exists('imagecreatefromstring') || !function_exists('imagewebp')) return $source;
    $info = @getimagesize($source);
    // Bound decode memory even for highly compressed uploads.
    if (!$info || $info[0] * $info[1] > 16000000) return $source;
    if (!is_dir($directory) && !@mkdir($directory, 0755, true) && !is_dir($directory)) {
        if ($force) throw new RuntimeException('Thumbnail directory is not writable');
        return $source;
    }
    $lock = @fopen($directory . '/generate.lock', 'c');
    if (!$lock) {
        if ($force) throw new RuntimeException('Thumbnail lock is not writable');
        return $source;
    }
    try {
        flock($lock, LOCK_EX);
        if (!$force && is_file($target)) return $target;
        $image = @imagecreatefromstring(file_get_contents($source));
        if (!$image) throw new RuntimeException('Bild konnte nicht gelesen werden.');
        $scale = min(1, 320 / max($info[0], $info[1]));
        $width = max(1, (int) round($info[0] * $scale));
        $height = max(1, (int) round($info[1] * $scale));
        $thumb = imagecreatetruecolor($width, $height);
        imagealphablending($thumb, false);
        imagesavealpha($thumb, true);
        imagecopyresampled($thumb, $image, 0, 0, 0, 0, $width, $height, $info[0], $info[1]);
        $temporary = tempnam($directory, 'build-');
        $written = $temporary && imagewebp($thumb, $temporary, 85);
        imagedestroy($thumb);
        imagedestroy($image);
        if (!$written) throw new RuntimeException('Vorschaubild konnte nicht gespeichert werden.');
        if (!$written || filesize($temporary) >= filesize($source)) {
            if ($written) {
                @touch($target . '.original');
                if ($force && is_file($target)) @unlink($target);
            }
            if ($temporary) @unlink($temporary);
            return $source;
        }
        chmod($temporary, 0644);
        if (!rename($temporary, $target)) throw new RuntimeException('Vorschaubild konnte nicht ersetzt werden.');
        @unlink($target . '.original');
        return $target;
    } catch (Throwable $error) {
        if (isset($temporary) && is_file($temporary)) @unlink($temporary);
        if ($force) throw $error;
        error_log('Thumbnail generation failed: ' . $error->getMessage());
        return $source;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function thumbnail_revision(string $relative): string
{
    $file = QUIZ_HERO_PUBLIC_ROOT . '/images/uploads/.thumbnails/' . hash('sha256', $relative) . '/revision';
    return is_file($file) ? trim((string) file_get_contents($file)) : '';
}

function delete_thumbnail_files(string $relative): void
{
    $directory = QUIZ_HERO_PUBLIC_ROOT . '/images/uploads/.thumbnails/' . hash('sha256', $relative);
    foreach (glob($directory . '/*') ?: [] as $file) if (is_file($file)) @unlink($file);
    if (is_dir($directory)) @rmdir($directory);
}
