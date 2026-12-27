<?php
// Endpoint-et e porosive: lista, detaje, krijim nga shporta, ndryshim statusi.
// Të gjitha kërkojnë login. Klienti sheh vetëm porositë e veta.

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

function handle_orders($method, $id)
{
    $user = require_login();

    if ($id !== null && !ctype_digit($id)) {
        json_error(400, 'INVALID_ID', 'ID duhet të jetë numër.');
    }
    $id = $id === null ? null : (int) $id;

    switch ($method) {
        case 'GET':
            $id === null ? orders_list($user) : orders_get($user, $id);
            break;

        case 'POST':
            if ($id !== null) {
                json_error(405, 'METHOD_NOT_ALLOWED', 'POST nuk pranon ID.');
            }
            orders_create($user);
            break;

        case 'PATCH':
        case 'PUT':
            if ($id === null) {
                json_error(400, 'ID_REQUIRED', 'ID e porosisë mungon.');
            }
            orders_update_status($user, $id);
            break;

        default:
            json_error(405, 'METHOD_NOT_ALLOWED', 'Metoda nuk lejohet.');
    }
}

// Kthen porosinë me artikujt dhe pagesën. Klienti e merr vetëm nëse është e tijja.
function find_order($user, $id)
{
    $pdo = getPDO();

    $sql    = 'SELECT o.id, o.user_id, o.address_id, o.status, o.total, o.created_at,
                      p.method AS payment_method, p.status AS payment_status
               FROM orders o
               LEFT JOIN payments p ON p.order_id = o.id
               WHERE o.id = ?';
    $params = [$id];

    if ($user['role'] !== 'admin') {
        $sql     .= ' AND o.user_id = ?';
        $params[] = $user['id'];
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $order = $stmt->fetch();
    if (!$order) {
        return null;
    }

    $stmt = $pdo->prepare(
        'SELECT oi.product_id, pr.name, oi.quantity, oi.unit_price
         FROM order_items oi
         JOIN products pr ON pr.id = oi.product_id
         WHERE oi.order_id = ?'
    );
    $stmt->execute([$id]);
    $order['items'] = $stmt->fetchAll();

    return $order;
}

function orders_list($user)
{
    $sql = 'SELECT o.id, o.user_id, o.address_id, o.status, o.total, o.created_at,
                   u.full_name AS customer_name, u.email AS customer_email,
                   a.city, a.street, a.phone
            FROM orders o
            JOIN users u ON u.id = o.user_id
            LEFT JOIN addresses a ON a.id = o.address_id';
    $params = [];

    if ($user['role'] !== 'admin') {
        $sql     .= ' WHERE o.user_id = ?';
        $params[] = $user['id'];
    }
    $sql .= ' ORDER BY o.id DESC';

    $stmt = getPDO()->prepare($sql);
    $stmt->execute($params);
    json_success($stmt->fetchAll());
}

function orders_get($user, $id)
{
    $order = find_order($user, $id);
    if (!$order) {
        json_error(404, 'ORDER_NOT_FOUND', 'Porosia nuk ekziston.');
    }
    json_success($order);
}

function orders_create($user)
{
    $input = get_json_input();
    $pdo   = getPDO();

    $addressId      = $input['address_id'] ?? null;
    $street         = trim($input['street'] ?? '');
    $city           = trim($input['city'] ?? '');
    $phone          = trim($input['phone'] ?? '');
    $paymentMethod  = $input['payment_method'] ?? 'cash_on_delivery';
    $allowedMethods = ['cash_on_delivery', 'card'];

    if (!in_array($paymentMethod, $allowedMethods, true)) {
        json_error(422, 'INVALID_PAYMENT_METHOD', 'Mënyra e pagesës nuk është e vlefshme.');
    }

    if (filter_var($addressId, FILTER_VALIDATE_INT) === false && ($street === '' || $city === '' || $phone === '')) {
        json_error(422, 'VALIDATION_ERROR', 'Adresa e dërgesës (qyteti, rruga dhe telefoni) është e detyrueshme.');
    }

    try {
        $pdo->beginTransaction();

        // Nëse nuk vjen address_id, krijo adresën e re nga fushat e checkout-it
        if (filter_var($addressId, FILTER_VALIDATE_INT) === false) {
            $stmt = $pdo->prepare('INSERT INTO addresses (user_id, street, city, phone) VALUES (?, ?, ?, ?)');
            $stmt->execute([$user['id'], $street, $city, $phone]);
            $addressId = (int) $pdo->lastInsertId();
        } else {
            // Adresa duhet t'i përkasë këtij përdoruesi.
            $stmt = $pdo->prepare('SELECT id FROM addresses WHERE id = ? AND user_id = ?');
            $stmt->execute([(int) $addressId, $user['id']]);
            if (!$stmt->fetch()) {
                $pdo->rollBack();
                json_error(422, 'INVALID_ADDRESS', 'Adresa nuk ekziston ose nuk është e juaja.');
            }
        }

        // Shporta e përdoruesit; FOR UPDATE bllokon rreshtat e produkteve gjatë transaksionit.
        $stmt = $pdo->prepare(
            'SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock, c.name AS category
             FROM cart_items ci
             JOIN products p ON p.id = ci.product_id
             LEFT JOIN categories c ON c.id = p.category_id
             WHERE ci.user_id = ?
             FOR UPDATE'
        );
        $stmt->execute([$user['id']]);
        $cart = $stmt->fetchAll();

        if (!$cart) {
            $pdo->rollBack();
            json_error(422, 'CART_EMPTY', 'Shporta është bosh.');
        }

        // Kontrollo stokun dhe llogarit totalin në server (me 15% zbritje për tekstilin).
        $total = 0;
        foreach ($cart as &$row) {
            if ($row['quantity'] > $row['stock']) {
                $pdo->rollBack();
                json_error(409, 'INSUFFICIENT_STOCK',
                    'Stoku i pamjaftueshëm për: ' . $row['name'], [
                        'product_id' => (int) $row['product_id'],
                        'requested'  => (int) $row['quantity'],
                        'available'  => (int) $row['stock'],
                    ]);
            }

            $text = mb_strtolower(($row['name'] ?? '') . ' ' . ($row['category'] ?? ''));
            if (
                strpos($text, 'tekstil') !== false ||
                strpos($text, 'veshj') !== false ||
                strpos($text, 'bluz') !== false ||
                strpos($text, 'xhaket') !== false ||
                strpos($text, 'maic') !== false ||
                strpos($text, 'setr') !== false
            ) {
                $row['price'] = round((float) $row['price'] * 0.85, 2);
            }

            $total += $row['quantity'] * $row['price'];
        }
        unset($row);

        $stmt = $pdo->prepare(
            "INSERT INTO orders (user_id, address_id, status, total) VALUES (?, ?, 'pending', ?)"
        );
        $stmt->execute([$user['id'], (int) $addressId, $total]);
        $orderId = (int) $pdo->lastInsertId();

        $insertItem = $pdo->prepare(
            'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)'
        );
        $reduceStock = $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

        foreach ($cart as $row) {
            $insertItem->execute([$orderId, $row['product_id'], $row['quantity'], $row['price']]);
            $reduceStock->execute([$row['quantity'], $row['product_id']]);
        }

        // Pagesa me kartelë simulohet si e paguar menjëherë ('paid'); cash mbetet 'pending'.
        $paymentStatus = ($paymentMethod === 'card') ? 'paid' : 'pending';
        $stmt = $pdo->prepare("INSERT INTO payments (order_id, method, status) VALUES (?, ?, ?)");
        $stmt->execute([$orderId, $paymentMethod, $paymentStatus]);

        $stmt = $pdo->prepare('DELETE FROM cart_items WHERE user_id = ?');
        $stmt->execute([$user['id']]);

        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        json_error(500, 'ORDER_FAILED', 'Porosia nuk u krijua.');
    }

    json_success(find_order($user, $orderId), 201);
}

function orders_update_status($user, $id)
{
    $input  = get_json_input();
    $status = $input['status'] ?? '';
    $valid  = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

    if (!in_array($status, $valid, true)) {
        json_error(422, 'VALIDATION_ERROR', 'Status i pavlefshëm.', ['allowed' => $valid]);
    }

    // Kalimet e lejuara ndërmjet statuseve (ndalohet kthimi prapa).
    $transitions = [
        'pending'   => ['confirmed', 'cancelled'],
        'confirmed' => ['shipped', 'cancelled'],
        'shipped'   => ['delivered'],
        'delivered' => [],
        'cancelled' => [],
    ];

    $pdo = getPDO();
    try {
        $pdo->beginTransaction();

        // Bllokojmë rreshtin e porosisë (FOR UPDATE) që dy kërkesa të njëkohshme mos ta anulojnë dy herë.
        $sql    = 'SELECT id, user_id, status FROM orders WHERE id = ?';
        $params = [$id];
        if ($user['role'] !== 'admin') {
            $sql     .= ' AND user_id = ?';
            $params[] = $user['id'];
        }
        $sql .= ' FOR UPDATE';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $lockedOrder = $stmt->fetch();

        if (!$lockedOrder) {
            $pdo->rollBack();
            json_error(404, 'ORDER_NOT_FOUND', 'Porosia nuk ekziston.');
        }

        $currentStatus = $lockedOrder['status'];

        if ($user['role'] !== 'admin') {
            if ($status !== 'cancelled') {
                $pdo->rollBack();
                json_error(403, 'FORBIDDEN', 'Mund vetëm ta anuloni porosinë.');
            }
            if ($currentStatus !== 'pending') {
                $pdo->rollBack();
                json_error(409, 'CANNOT_CANCEL', 'Vetëm porositë në pritje mund të anulohen.');
            }
        }

        if ($currentStatus === $status) {
            $pdo->rollBack();
            json_success(find_order($user, $id));
        }

        if (in_array($currentStatus, ['cancelled', 'delivered'], true)) {
            $pdo->rollBack();
            json_error(409, 'ORDER_FINAL', 'Porosia është e mbyllur dhe nuk ndryshohet.');
        }

        $allowedNext = $transitions[$currentStatus] ?? [];
        if (!in_array($status, $allowedNext, true)) {
            $pdo->rollBack();
            json_error(409, 'INVALID_STATUS_TRANSITION',
                "Nuk lejohet kalimi i statusit nga '$currentStatus' në '$status'.", [
                    'current' => $currentStatus,
                    'allowed' => $allowedNext,
                ]);
        }

        // Përditësojmë me kushtin e statusit aktual për siguri shtesë ndaj konkurrencës.
        $stmt = $pdo->prepare('UPDATE orders SET status = ? WHERE id = ? AND status = ?');
        $stmt->execute([$status, $id, $currentStatus]);
        if ($stmt->rowCount() !== 1) {
            $pdo->rollBack();
            json_error(409, 'ORDER_CONFLICT', 'Statusi i porosisë u ndryshua ndërkohë.');
        }

        if ($status === 'cancelled') {
            $itemsStmt = $pdo->prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?');
            $itemsStmt->execute([$id]);
            $items = $itemsStmt->fetchAll();

            $restock = $pdo->prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
            foreach ($items as $item) {
                $restock->execute([$item['quantity'], $item['product_id']]);
            }
        }

        if ($status === 'delivered') {
            $stmt = $pdo->prepare("UPDATE payments SET status = 'paid' WHERE order_id = ?");
            $stmt->execute([$id]);
        }

        $pdo->commit();
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        json_error(500, 'UPDATE_FAILED', 'Statusi nuk u ndryshua.');
    }

    json_success(find_order($user, $id));
}