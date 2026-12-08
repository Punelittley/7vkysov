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
            status TEXT NOT NULL DEFAULT "new",
            promo_code TEXT NOT NULL DEFAULT "",
            discount INTEGER NOT NULL DEFAULT 0
        )
    ');
    // Safe migration for existing databases
    $cols = array_column($pdo->query('PRAGMA table_info(orders)')->fetchAll(PDO::FETCH_ASSOC), 'name');
    if (!in_array('promo_code', $cols, true)) {
        $pdo->exec('ALTER TABLE orders ADD COLUMN promo_code TEXT NOT NULL DEFAULT ""');
    }
    if (!in_array('discount', $cols, true)) {
        $pdo->exec('ALTER TABLE orders ADD COLUMN discount INTEGER NOT NULL DEFAULT 0');
    }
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
            'promoCode' => (string)($r['promo_code'] ?? ''),
            'discount' => (int)($r['discount'] ?? 0),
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
    // 1. Enforce working hours (11:00–22:00, Beloretsk UTC+5) and open shift
    $tz = new DateTimeZone('Asia/Yekaterinburg');
    $nowDt = new DateTimeImmutable('now', $tz);
    $hour = (int)$nowDt->format('G');
    if ($hour < 11 || $hour >= 22) {
        sendJson([
            'ok' => false,
            'code' => 'ORDERS_CLOSED',
            'error' => 'Сейчас заказы не принимаются. Приём заказов ежедневно с 11:00 до 22:00.',
        ], 403);
    }

    $shiftOpen = false;
    try {
        $sCheck = $pdo->query("SELECT id FROM shifts WHERE status = 'open' LIMIT 1")->fetch(PDO::FETCH_ASSOC);
        $shiftOpen = (bool)$sCheck;
    } catch (Throwable $ignored) {
        $shiftOpen = false;
    }
    if (!$shiftOpen) {
        sendJson([
            'ok' => false,
            'code' => 'SHIFT_CLOSED',
            'error' => 'Сейчас заказы не принимаются — смена закрыта. Приём заказов ежедневно с 11:00 до 22:00.',
        ], 403);
    }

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

    // 2. Server-side promocode validation & discount calculation
    $promoCode = trim((string)($body['promoCode'] ?? ''));
    if ($promoCode !== '') {
        $promoCode = function_exists('mb_strtoupper') ? mb_strtoupper($promoCode, 'UTF-8') : strtoupper($promoCode);
    }
    $discount = 0;
    $appliedPromoId = null;

    if ($promoCode !== '') {
        try {
            $pstmt = $pdo->prepare('SELECT * FROM promocodes WHERE UPPER(code) = :code AND active = 1 LIMIT 1');
            $pstmt->execute([':code' => $promoCode]);
            $prow = $pstmt->fetch(PDO::FETCH_ASSOC);
            if (!$prow) {
                sendJson(['ok' => false, 'error' => 'Промокод не найден или неактивен'], 400);
            }
            if ($prow['max_uses'] !== null && (int)$prow['used_count'] >= (int)$prow['max_uses']) {
                sendJson(['ok' => false, 'error' => 'Лимит использований промокода исчерпан'], 400);
            }
            $minOrder = (int)$prow['min_order'];
            if ($minOrder > 0 && $subtotal < $minOrder) {
                sendJson(['ok' => false, 'error' => "Минимальная сумма заказа для промокода — {$minOrder} ₽"], 400);
            }
            if (((int)$prow['first_order_only']) === 1) {
                $normPhone = preg_replace('/\D+/', '', $customerPhone) ?? '';
                if (strlen($normPhone) > 10) $normPhone = substr($normPhone, -10);
                if (strlen($normPhone) >= 7) {
                    $pCheck = $pdo->query("SELECT customer_phone FROM orders WHERE status != 'rejected'");
                    foreach ($pCheck->fetchAll(PDO::FETCH_COLUMN) as $exPhone) {
                        $exNorm = preg_replace('/\D+/', '', (string)$exPhone) ?? '';
                        if (strlen($exNorm) > 10) $exNorm = substr($exNorm, -10);
                        if ($exNorm === $normPhone) {
                            sendJson(['ok' => false, 'error' => 'Этот промокод действует только на первый заказ'], 400);
                        }
                    }
                }
            }
            $val = max(0, (int)$prow['discount_value']);
            $discount = ((string)$prow['discount_type'] === 'fixed')
                ? min($subtotal, $val)
                : (int)round($subtotal * min(100, $val) / 100);
            $promoCode = (string)$prow['code'];
            $appliedPromoId = (int)$prow['id'];
        } catch (Throwable $ignored) {
            // promocodes table may not exist yet
            $promoCode = '';
            $discount = 0;
        }
    }

    $total = max(0, $subtotal - $discount + $delivery);
    $createdAt = trim((string)($body['createdAt'] ?? $nowDt->format('H:i')));
    $createdDate = trim((string)($body['createdDate'] ?? $nowDt->format('Y-m-d')));
    $timestamp = (int)($body['timestamp'] ?? (int)(microtime(true) * 1000));

    $stmt = $pdo->prepare('
        INSERT INTO orders (
            id, customer_name, customer_phone, customer_address, payment_method,
            items_json, subtotal, delivery, total, created_at, created_date, timestamp, status, promo_code, discount
        ) VALUES (
            :id, :customer_name, :customer_phone, :customer_address, :payment_method,
            :items_json, :subtotal, :delivery, :total, :created_at, :created_date, :timestamp, "new", :promo_code, :discount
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
        ':promo_code' => $promoCode,
        ':discount' => $discount,
    ]);

    if ($appliedPromoId !== null) {
        try {
            $inc = $pdo->prepare('UPDATE promocodes SET used_count = used_count + 1 WHERE id = :id');
            $inc->execute([':id' => $appliedPromoId]);
        } catch (Throwable $ignored) {}
    }

    sendJson([
        'ok' => true,
        'order' => [
            'id' => $id,
            'status' => 'new',
            'promoCode' => $promoCode,
            'discount' => $discount,
            'total' => $total,
        ],
    ], 201);
}

sendJson(['ok' => false, 'error' => 'Method not allowed'], 405);
