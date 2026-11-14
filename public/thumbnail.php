<?php
declare(strict_types=1);
define('QUIZ_HERO_PUBLIC_ROOT', __DIR__);
require __DIR__ . '/../src/backend/content/thumbnails.php';
header('Cache-Control: no-store');
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) { http_response_code(405); exit; }
$file = thumbnail_file((string) ($_GET['image'] ?? ''));
if (!$file) { http_response_code(404); exit; }
$etag = '"' . hash_file('sha256', $file) . '"';
$uploaded = str_starts_with((string) ($_GET['image'] ?? ''), 'images/uploads/');
$versioned = preg_match('/^[a-zA-Z0-9_-]{1,100}$/', (string) ($_GET['asset'] ?? '')) && $_GET['asset'] !== 'dev';
header('Cache-Control: ' . ($uploaded ? 'public, max-age=31536000, immutable' : ($versioned ? 'public, max-age=2592000' : 'no-cache')));
header('ETag: ' . $etag);
header('X-Content-Type-Options: nosniff');
if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); exit; }
header('Content-Type: ' . (getimagesize($file)['mime'] ?? 'image/webp'));
header('Content-Length: ' . filesize($file));
if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') readfile($file);
