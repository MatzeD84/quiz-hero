<?php
declare(strict_types=1);

// Cache only file facts, never database usages, permissions or deletion decisions.
function media_metadata_cache_path(): string
{
    return sys_get_temp_dir() . '/quizhero-media-' . hash('sha256', QUIZ_HERO_PUBLIC_ROOT) . '.json';
}

function media_file_metadata(string $path): array
{
    static $cache = null;
    if ($cache === null) {
        $file = media_metadata_cache_path();
        $cache = is_file($file) ? json_decode((string) @file_get_contents($file), true) : [];
        if (!is_array($cache)) $cache = [];
    }
    $stat = @stat($path);
    if (!$stat) return [];
    $signature = [$stat['size'], $stat['mtime'], $stat['ctime']];
    if (($cache[$path]['signature'] ?? null) === $signature) return $cache[$path];
    $info = @getimagesize($path);
    $metadata = [
        'signature' => $signature, 'mime' => $info['mime'] ?? '',
        'width' => $info[0] ?? 0, 'height' => $info[1] ?? 0,
        'hash' => $info ? hash_file('sha256', $path) : '',
    ];
    $cache[$path] = $metadata;
    $GLOBALS['quizhero_media_metadata_dirty'] = $cache;
    return $metadata;
}

function persist_media_metadata(): void
{
    $cache = $GLOBALS['quizhero_media_metadata_dirty'] ?? null;
    if (!is_array($cache)) return;
    $file = media_metadata_cache_path();
    $temporary = tempnam(sys_get_temp_dir(), 'quizhero-media-');
    if ($temporary && @file_put_contents($temporary, json_encode($cache, JSON_THROW_ON_ERROR)) !== false) {
        @chmod($temporary, 0600);
        if (!@rename($temporary, $file)) @unlink($temporary);
    } elseif ($temporary) @unlink($temporary);
    unset($GLOBALS['quizhero_media_metadata_dirty']);
}
