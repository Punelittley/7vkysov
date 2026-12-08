<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

const TERMINAL_PINS = ['7777', '1234'];

function sendJson(array $payload, int $code = 200): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function getHeaderPin(): string {
    if (!empty($_SERVER['HTTP_X_TERMINAL_PIN'])) {
        return trim((string)$_SERVER['HTTP_X_TERMINAL_PIN']);
    }
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower((string)$k) === 'x-terminal-pin') {
                return trim((string)$v);
            }
        }
    }
    return '';
}

function requireAuth(): void {
    if (!in_array(getHeaderPin(), TERMINAL_PINS, true)) {
        sendJson(['ok' => false, 'error' => 'Unauthorized'], 401);
    }
}

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}
$menuFile = $dataDir . '/menu.json';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Public read for the website
if ($method === 'GET') {
    if (!file_exists($menuFile)) {
        sendJson(['ok' => true, 'products' => null, 'categories' => null]);
    }
    $decoded = json_decode((string)file_get_contents($menuFile), true);
    if (is_array($decoded) && isset($decoded['products']) && is_array($decoded['products'])) {
        $cats = (isset($decoded['categories']) && is_array($decoded['categories'])) ? $decoded['categories'] : null;
        sendJson(['ok' => true, 'products' => $decoded['products'], 'categories' => $cats]);
    }
    sendJson(['ok' => true, 'products' => is_array($decoded) ? $decoded : null, 'categories' => null]);
}

// Admin write / image upload
if ($method === 'POST') {
    requireAuth();

    // Handle photo upload (multipart/form-data)
    if (isset($_FILES['image']) && is_array($_FILES['image'])) {
        $file = $_FILES['image'];
        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            sendJson(['ok' => false, 'error' => 'Ошибка загрузки файла'], 400);
        }
        if (($file['size'] ?? 0) > 8 * 1024 * 1024) {
            sendJson(['ok' => false, 'error' => 'Файл больше 8 МБ'], 400);
        }
        $mime = mime_content_type($file['tmp_name']) ?: '';
        $extMap = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        ];
        if (!isset($extMap[$mime])) {
            sendJson(['ok' => false, 'error' => 'Разрешены только JPG, PNG или WebP'], 400);
        }
        $uploadsDir = dirname(__DIR__) . '/uploads';
        if (!is_dir($uploadsDir)) {
            @mkdir($uploadsDir, 0755, true);
        }
        $filename = 'dish-' . time() . '-' . random_int(1000, 9999) . '.' . $extMap[$mime];
        $dest = $uploadsDir . '/' . $filename;
        if (!move_uploaded_file($file['tmp_name'], $dest)) {
            sendJson(['ok' => false, 'error' => 'Не удалось сохранить фото'], 500);
        }
        sendJson(['ok' => true, 'url' => '/uploads/' . $filename]);
    }

    // Handle full menu + categories JSON save
    $raw = file_get_contents('php://input');
    $body = json_decode($raw ?: '', true);
    if (!is_array($body) || !isset($body['products']) || !is_array($body['products'])) {
        sendJson(['ok' => false, 'error' => 'Invalid menu payload'], 400);
    }

    $payload = ['products' => $body['products']];
    if (isset($body['categories']) && is_array($body['categories'])) {
        $payload['categories'] = array_values(array_filter(array_map(
            static fn($c) => trim((string)$c),
            $body['categories']
        ), static fn($c) => $c !== ''));
    }

    $encoded = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if (file_put_contents($menuFile, $encoded, LOCK_EX) === false) {
        sendJson(['ok' => false, 'error' => 'Failed to save menu'], 500);
    }

    sendJson(['ok' => true, 'count' => count($body['products'])]);
}

sendJson(['ok' => false, 'error' => 'Method not allowed'], 405);
