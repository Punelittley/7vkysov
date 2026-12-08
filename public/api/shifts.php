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

$dbPath = $dataDir . '/orders.sqlite';

try {
    $pdo = new PDO('sqlite:' . $dbPath);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('
        CREATE TABLE IF NOT EXISTS shifts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            opened_by TEXT NOT NULL DEFAULT "Администратор",
            opened_at TEXT NOT NULL,
            opened_ts INTEGER NOT NULL,
            closed_at TEXT DEFAULT NULL,
            closed_ts INTEGER DEFAULT NULL,
            status TEXT NOT NULL DEFAULT "open",
            orders_count INTEGER NOT NULL DEFAULT 0,
            completed_count INTEGER NOT NULL DEFAULT 0,
            rejected_count INTEGER NOT NULL DEFAULT 0,
            revenue INTEGER NOT NULL DEFAULT 0,
            paid_delivery_count INTEGER NOT NULL DEFAULT 0,
            paid_delivery_revenue INTEGER NOT NULL DEFAULT 0
        )
    ');
} catch (Throwable $e) {
    sendJson(['ok' => false, 'error' => 'DB error: ' . $e->getMessage()], 500);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'DELETE') {
    sendJson(['ok' => false, 'error' => 'Deleting shifts is forbidden'], 405);
}

// Public read-only status for the website (no PIN required)
if ($method === 'GET' && !empty($_GET['public'])) {
    $tz = new DateTimeZone('Asia/Yekaterinburg');
    $now = new DateTimeImmutable('now', $tz);
    $hour = (int)$now->format('G');
    $withinHours = ($hour >= 11 && $hour < 22);

    $openRow = $pdo->query("SELECT id, opened_at FROM shifts WHERE status = 'open' ORDER BY id DESC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
    $shiftOpen = (bool)$openRow;
    $acceptingOrders = $withinHours && $shiftOpen;

    $reason = null;
    if (!$withinHours) {
        $reason = 'closed_hours';
    } elseif (!$shiftOpen) {
        $reason = 'shift_closed';
    }

    sendJson([
        'ok' => true,
        'acceptingOrders' => $acceptingOrders,
        'shiftOpen' => $shiftOpen,
        'withinHours' => $withinHours,
        'workHours' => '11:00–22:00',
        'serverTime' => $now->format('H:i'),
        'reason' => $reason,
    ]);
}

requireAuth();

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM shifts ORDER BY id DESC LIMIT 200');
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $shifts = [];
    foreach ($rows as $r) {
        $shifts[] = [
            'id' => (int)$r['id'],
            'openedBy' => (string)$r['opened_by'],
            'openedAt' => (string)$r['opened_at'],
            'openedTs' => (int)$r['opened_ts'],
            'closedAt' => $r['closed_at'] !== null ? (string)$r['closed_at'] : null,
            'closedTs' => $r['closed_ts'] !== null ? (int)$r['closed_ts'] : null,
            'status' => (string)$r['status'],
            'ordersCount' => (int)$r['orders_count'],
            'completedCount' => (int)$r['completed_count'],
            'rejectedCount' => (int)$r['rejected_count'],
            'revenue' => (int)$r['revenue'],
            'paidDeliveryCount' => (int)$r['paid_delivery_count'],
            'paidDeliveryRevenue' => (int)$r['paid_delivery_revenue'],
        ];
    }
    $active = null;
    foreach ($shifts as $s) {
        if ($s['status'] === 'open') {
            $active = $s;
            break;
        }
    }
    sendJson(['ok' => true, 'activeShift' => $active, 'shifts' => $shifts]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $body = json_decode($raw ?: '', true);
    if (!is_array($body)) {
        sendJson(['ok' => false, 'error' => 'Invalid JSON'], 400);
    }

    $action = (string)($body['action'] ?? '');

    if ($action === 'open') {
        $check = $pdo->query("SELECT id FROM shifts WHERE status = 'open' LIMIT 1")->fetch(PDO::FETCH_ASSOC);
        if ($check) {
            sendJson(['ok' => false, 'error' => 'Смена уже открыта'], 409);
        }
        $openedBy = mb_substr(trim((string)($body['openedBy'] ?? 'Администратор')), 0, 80);
        if ($openedBy === '') $openedBy = 'Администратор';
        $openedAt = trim((string)($body['openedAt'] ?? date('d.m.Y H:i')));
        $openedTs = (int)($body['openedTs'] ?? (int)(microtime(true) * 1000));

        $stmt = $pdo->prepare('INSERT INTO shifts (opened_by, opened_at, opened_ts, status) VALUES (:by, :at, :ts, "open")');
        $stmt->execute([':by' => $openedBy, ':at' => $openedAt, ':ts' => $openedTs]);
        sendJson(['ok' => true, 'id' => (int)$pdo->lastInsertId()], 201);
    }

    if ($action === 'close') {
        $active = $pdo->query("SELECT * FROM shifts WHERE status = 'open' ORDER BY id DESC LIMIT 1")->fetch(PDO::FETCH_ASSOC);
        if (!$active) {
            sendJson(['ok' => false, 'error' => 'Нет открытой смены'], 404);
        }
        $closedAt = trim((string)($body['closedAt'] ?? date('d.m.Y H:i')));
        $closedTs = (int)($body['closedTs'] ?? (int)(microtime(true) * 1000));
        $openedTs = (int)$active['opened_ts'];

        // Calculate exact totals from orders table for this shift
        $ordersCount = 0;
        $completedCount = 0;
        $rejectedCount = 0;
        $revenue = 0;
        $paidDeliveryCount = 0;
        $paidDeliveryRevenue = 0;

        try {
            $ostmt = $pdo->prepare('SELECT status, total, delivery FROM orders WHERE timestamp >= :opened AND timestamp <= :closed');
            $ostmt->execute([':opened' => $openedTs, ':closed' => $closedTs]);
            foreach ($ostmt->fetchAll(PDO::FETCH_ASSOC) as $o) {
                $ordersCount++;
                $st = (string)$o['status'];
                if ($st === 'completed') {
                    $completedCount++;
                    $revenue += (int)$o['total'];
                    if ((int)$o['delivery'] > 0) {
                        $paidDeliveryCount++;
                        $paidDeliveryRevenue += (int)$o['delivery'];
                    }
                } elseif ($st === 'rejected' || $st === 'cancelled') {
                    $rejectedCount++;
                }
            }
        } catch (Throwable $ignored) {
            // orders table may not exist yet
        }

        $upd = $pdo->prepare('
            UPDATE shifts
            SET closed_at = :cat, closed_ts = :cts, status = "closed",
                orders_count = :oc, completed_count = :cc, rejected_count = :rc,
                revenue = :rev, paid_delivery_count = :pdc, paid_delivery_revenue = :pdr
            WHERE id = :id
        ');
        $upd->execute([
            ':cat' => $closedAt,
            ':cts' => $closedTs,
            ':oc' => $ordersCount,
            ':cc' => $completedCount,
            ':rc' => $rejectedCount,
            ':rev' => $revenue,
            ':pdc' => $paidDeliveryCount,
            ':pdr' => $paidDeliveryRevenue,
            ':id' => (int)$active['id'],
        ]);

        sendJson(['ok' => true, 'closedShiftId' => (int)$active['id']]);
    }

    sendJson(['ok' => false, 'error' => 'Unknown action'], 400);
}

sendJson(['ok' => false, 'error' => 'Method not allowed'], 405);
