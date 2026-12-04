<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

// Allowed PINs for terminal read & status updates
const TERMINAL_PINS = ['7777', '1234'];
const ALLOWED_STATUSES = ['new', 'accepted', 'completed', 'rejected'];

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

function requireTerminalAuth(): void {
    $pin = getHeaderPin();
    if (!in_array($pin, TERMINAL_PINS, true)) {
        sendJson(['ok' => false, 'error' => 'Unauthorized'], 401);
    }
}

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}

$dbPath = $dataDir . '/orders.sqlite';

try {
    $pdo = new PDO('sqlite:' . $dbPath);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            customer_address TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            items_json TEXT NOT NULL,
            subtotal INTEGER NOT NULL,
            delivery INTEGER NOT NULL,
            total INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            created_date TEXT NOT NULL,
            timestamp INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT "new"
        )
    ');
} catch (Throwable $e) {
    sendJson(['ok' => false, 'error' => 'DB error: ' . $e->getMessage()], 500);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Strictly forbid any DELETE requests — staff must never delete orders
if ($method === 'DELETE') {
    sendJson(['ok' => false, 'error' => 'Deleting orders is forbidden'], 405);
}

if ($method === 'GET') {
    requireTerminalAuth();
    $stmt = $pdo->query('SELECT * FROM orders ORDER BY timestamp DESC LIMIT 1000');
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $orders = [];
    foreach ($rows as $r) {
        $items = json_decode((string)$r['items_json'], true);
        if (!is_array($items)) {
            $items = [];
        }
        $orders[] = [
            'id' => (string)$r['id'],
            'customerName' => (string)$r['customer_name'],
            'customerPhone' => (string)$r['customer_phone'],
            'customerAddress' => (string)$r['customer_address'],
            'paymentMethod' => (string)$r['payment_method'],
            'items' => $items,
            'subtotal' => (int)$r['subtotal'],
            'delivery' => (int)$r['delivery'],
            'total' => (int)$r['total'],
            'createdAt' => (string)$r['created_at'],
            'createdDate' => (string)$r['created_date'],
            'timestamp' => (int)$r['timestamp'],
            'status' => (string)$r['status'],
        ];
    }
    sendJson(['ok' => true, 'orders' => $orders]);
}

$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '', true);
if (!is_array($body)) {
    sendJson(['ok' => false, 'error' => 'Invalid JSON'], 400);
}

// Update order status (PATCH or POST with action=status)
if ($method === 'PATCH' || ($method === 'POST' && ($body['action'] ?? '') === 'status')) {
    requireTerminalAuth();
    $orderId = trim((string)($body['id'] ?? ''));
    $status = trim((string)($body['status'] ?? ''));
    if ($orderId === '' || !in_array($status, ALLOWED_STATUSES, true)) {
        sendJson(['ok' => false, 'error' => 'Invalid order id or status'], 400);
    }
    $stmt = $pdo->prepare('UPDATE orders SET status = :status WHERE id = :id');
    $stmt->execute([':status' => $status, ':id' => $orderId]);
    sendJson(['ok' => true, 'id' => $orderId, 'status' => $status]);
}

// Create new order (POST from website checkout)
if ($method === 'POST') {
    $items = $body['items'] ?? [];
    if (!is_array($items) || count($items) === 0) {
        sendJson(['ok' => false, 'error' => 'Order items are required'], 400);
    }

    $id = trim((string)($body['id'] ?? ''));
    if ($id === '') {
        $id = '№' . random_int(1000, 9999);
    }

    // Ensure unique ID
    $check = $pdo->prepare('SELECT COUNT(*) FROM orders WHERE id = :id');
    $check->execute([':id' => $id]);
    if ((int)$check->fetchColumn() > 0) {
        $id = '№' . random_int(1000, 9999) . '-' . random_int(10, 99);
    }

    $customerName = mb_substr(trim((string)($body['customerName'] ?? 'Гость')), 0, 120);
    $customerPhone = mb_substr(trim((string)($body['customerPhone'] ?? '')), 0, 50);
    $customerAddress = mb_substr(trim((string)($body['customerAddress'] ?? '')), 0, 250);
    $paymentMethod = mb_substr(trim((string)($body['paymentMethod'] ?? 'При получении')), 0, 80);
    $subtotal = max(0, (int)($body['subtotal'] ?? 0));
    $delivery = max(0, (int)($body['delivery'] ?? 0));
    $total = max(0, (int)($body['total'] ?? ($subtotal + $delivery)));
    $createdAt = trim((string)($body['createdAt'] ?? date('H:i')));
    $createdDate = trim((string)($body['createdDate'] ?? date('Y-m-d')));
    $timestamp = (int)($body['timestamp'] ?? (int)(microtime(true) * 1000));

    $stmt = $pdo->prepare('
        INSERT INTO orders (
            id, customer_name, customer_phone, customer_address, payment_method,
            items_json, subtotal, delivery, total, created_at, created_date, timestamp, status
        ) VALUES (
            :id, :customer_name, :customer_phone, :customer_address, :payment_method,
            :items_json, :subtotal, :delivery, :total, :created_at, :created_date, :timestamp, "new"
        )
    ');
    $stmt->execute([
        ':id' => $id,
        ':customer_name' => $customerName,
        ':customer_phone' => $customerPhone,
        ':customer_address' => $customerAddress,
        ':payment_method' => $paymentMethod,
        ':items_json' => json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ':subtotal' => $subtotal,
        ':delivery' => $delivery,
        ':total' => $total,
        ':created_at' => $createdAt,
        ':created_date' => $createdDate,
        ':timestamp' => $timestamp,
    ]);

    sendJson([
        'ok' => true,
        'order' => [
            'id' => $id,
            'status' => 'new',
        ],
    ], 201);
}

sendJson(['ok' => false, 'error' => 'Method not allowed'], 405);
