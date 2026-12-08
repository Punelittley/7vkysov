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

function normalizePhone(string $phone): string {
    $digits = preg_replace('/\D+/', '', $phone) ?? '';
    if (strlen($digits) > 10) {
        $digits = substr($digits, -10);
    }
    return $digits;
}

function normalizeCode(string $code): string {
    $clean = trim($code);
    return function_exists('mb_strtoupper') ? mb_strtoupper($clean, 'UTF-8') : strtoupper($clean);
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
        CREATE TABLE IF NOT EXISTS promocodes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            discount_type TEXT NOT NULL DEFAULT "percent",
            discount_value INTEGER NOT NULL DEFAULT 10,
            first_order_only INTEGER NOT NULL DEFAULT 0,
            min_order INTEGER NOT NULL DEFAULT 0,
            max_uses INTEGER DEFAULT NULL,
            used_count INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
        )
    ');

    // Seed default FIRST10 promocode once if table is empty
    $cnt = (int)$pdo->query('SELECT COUNT(*) FROM promocodes')->fetchColumn();
    if ($cnt === 0) {
        $tz = new DateTimeZone('Asia/Yekaterinburg');
        $nowStr = (new DateTimeImmutable('now', $tz))->format('d.m.Y H:i');
        $seed = $pdo->prepare('
            INSERT OR IGNORE INTO promocodes
                (code, discount_type, discount_value, first_order_only, min_order, max_uses, used_count, active, created_at)
            VALUES
                ("FIRST10", "percent", 10, 1, 0, NULL, 0, 1, :at)
        ');
        $seed->execute([':at' => $nowStr]);
    }
} catch (Throwable $e) {
    sendJson(['ok' => false, 'error' => 'DB error: ' . $e->getMessage()], 500);
}

function formatPromo(array $r): array {
    return [
        'id' => (int)$r['id'],
        'code' => (string)$r['code'],
        'discountType' => (string)$r['discount_type'],
        'discountValue' => (int)$r['discount_value'],
        'firstOrderOnly' => ((int)$r['first_order_only']) === 1,
        'minOrder' => (int)$r['min_order'],
        'maxUses' => $r['max_uses'] !== null ? (int)$r['max_uses'] : null,
        'usedCount' => (int)$r['used_count'],
        'active' => ((int)$r['active']) === 1,
        'createdAt' => (string)$r['created_at'],
    ];
}

function hasPreviousOrder(PDO $pdo, string $phone): bool {
    $norm = normalizePhone($phone);
    if (strlen($norm) < 7) {
        return false;
    }
    try {
        $stmt = $pdo->query("SELECT customer_phone FROM orders WHERE status != 'rejected'");
        foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $existingPhone) {
            if (normalizePhone((string)$existingPhone) === $norm) {
                return true;
            }
        }
    } catch (Throwable $ignored) {
        // orders table may not exist yet
    }
    return false;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    requireAuth();
    $rows = $pdo->query('SELECT * FROM promocodes ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
    sendJson(['ok' => true, 'promocodes' => array_map('formatPromo', $rows)]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $body = json_decode($raw ?: '', true);
    if (!is_array($body)) {
        sendJson(['ok' => false, 'error' => 'Invalid JSON'], 400);
    }

    $action = (string)($body['action'] ?? '');

    // Public validation from website cart / checkout
    if ($action === 'validate') {
        $code = normalizeCode((string)($body['code'] ?? ''));
        $subtotal = max(0, (int)($body['subtotal'] ?? 0));
        $phone = trim((string)($body['phone'] ?? ''));

        if ($code === '') {
            sendJson(['ok' => false, 'error' => 'Введите промокод'], 400);
        }

        $stmt = $pdo->prepare('SELECT * FROM promocodes WHERE UPPER(code) = :code LIMIT 1');
        $stmt->execute([':code' => $code]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$row || ((int)$row['active']) !== 1) {
            sendJson(['ok' => false, 'error' => 'Промокод не найден или неактивен'], 404);
        }

        if ($row['max_uses'] !== null && (int)$row['used_count'] >= (int)$row['max_uses']) {
            sendJson(['ok' => false, 'error' => 'Лимит использований промокода исчерпан'], 400);
        }

        $minOrder = (int)$row['min_order'];
        if ($minOrder > 0 && $subtotal < $minOrder) {
            sendJson(['ok' => false, 'error' => "Минимальная сумма заказа для промокода — {$minOrder} ₽"], 400);
        }

        $firstOrderOnly = ((int)$row['first_order_only']) === 1;
        if ($firstOrderOnly && $phone !== '' && hasPreviousOrder($pdo, $phone)) {
            sendJson(['ok' => false, 'error' => 'Этот промокод действует только на первый заказ'], 400);
        }

        $type = (string)$row['discount_type'];
        $val = max(0, (int)$row['discount_value']);
        $discountAmount = $type === 'fixed'
            ? min($subtotal, $val)
            : (int)round($subtotal * min(100, $val) / 100);

        sendJson([
            'ok' => true,
            'promo' => [
                'code' => (string)$row['code'],
                'discountType' => $type,
                'discountValue' => $val,
                'discountAmount' => $discountAmount,
                'firstOrderOnly' => $firstOrderOnly,
                'minOrder' => $minOrder,
            ],
        ]);
    }

    // All other mutations require terminal PIN
    requireAuth();

    if ($action === 'create') {
        $code = normalizeCode((string)($body['code'] ?? ''));
        if ($code === '' || strlen($code) > 32) {
            sendJson(['ok' => false, 'error' => 'Укажите корректный промокод (до 32 символов)'], 400);
        }
        $type = ($body['discountType'] ?? 'percent') === 'fixed' ? 'fixed' : 'percent';
        $val = max(1, (int)($body['discountValue'] ?? 10));
        if ($type === 'percent' && $val > 90) {
            $val = 90;
        }
        $firstOnly = !empty($body['firstOrderOnly']) ? 1 : 0;
        $minOrder = max(0, (int)($body['minOrder'] ?? 0));
        $maxUsesRaw = $body['maxUses'] ?? null;
        $maxUses = ($maxUsesRaw === '' || $maxUsesRaw === null || (int)$maxUsesRaw <= 0) ? null : (int)$maxUsesRaw;

        $tz = new DateTimeZone('Asia/Yekaterinburg');
        $nowStr = (new DateTimeImmutable('now', $tz))->format('d.m.Y H:i');

        try {
            $stmt = $pdo->prepare('
                INSERT INTO promocodes
                    (code, discount_type, discount_value, first_order_only, min_order, max_uses, used_count, active, created_at)
                VALUES
                    (:code, :type, :val, :first, :min, :max, 0, 1, :at)
            ');
            $stmt->execute([
                ':code' => $code,
                ':type' => $type,
                ':val' => $val,
                ':first' => $firstOnly,
                ':min' => $minOrder,
                ':max' => $maxUses,
                ':at' => $nowStr,
            ]);
            sendJson(['ok' => true, 'id' => (int)$pdo->lastInsertId()], 201);
        } catch (Throwable $e) {
            sendJson(['ok' => false, 'error' => 'Промокод с таким названием уже существует'], 409);
        }
    }

    if ($action === 'toggle') {
        $id = (int)($body['id'] ?? 0);
        $active = !empty($body['active']) ? 1 : 0;
        $stmt = $pdo->prepare('UPDATE promocodes SET active = :active WHERE id = :id');
        $stmt->execute([':active' => $active, ':id' => $id]);
        sendJson(['ok' => true]);
    }

    if ($action === 'delete') {
        $id = (int)($body['id'] ?? 0);
        $stmt = $pdo->prepare('DELETE FROM promocodes WHERE id = :id');
        $stmt->execute([':id' => $id]);
        sendJson(['ok' => true]);
    }

    sendJson(['ok' => false, 'error' => 'Unknown action'], 400);
}

sendJson(['ok' => false, 'error' => 'Method not allowed'], 405);
