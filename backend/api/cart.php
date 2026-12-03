<?php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

function handle_cart($method)
{
    $user = require_login();

    switch ($method) {
        case 'GET':
            cart_list($user);
            break;

        case 'POST':
            cart_add($user);
            break;

        case 'PUT':
            cart_update($user);
            break;

        case 'DELETE':
            cart_delete($user);
            break;

        default:
            json_error(405, 'METHOD_NOT_ALLOWED', 'Metoda nuk lejohet.');
    }
}

function cart_list($user)
{
    $stmt = getPDO()->prepare(
        'SELECT ci.product_id, p.name, p.price, p.stock, ci.quantity, c.name AS category
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE ci.user_id = ?'
    );

    $stmt->execute([$user['id']]);
    $items = $stmt->fetchAll();

    foreach ($items as &$item) {
        $text = mb_strtolower(($item['name'] ?? '') . ' ' . ($item['category'] ?? ''));
        if (
            strpos($text, 'tekstil') !== false ||
            strpos($text, 'veshj') !== false ||
            strpos($text, 'bluz') !== false ||
            strpos($text, 'xhaket') !== false ||
            strpos($text, 'maic') !== false ||
            strpos($text, 'setr') !== false
        ) {
            $item['price'] = round((float) $item['price'] * 0.85, 2);
        }
    }

    json_success($items);
}

function cart_add($user)
{
    $input = get_json_input();

    $productId = $input['product_id'] ?? null;
    $quantity = $input['quantity'] ?? 1;

    if (
        filter_var($productId, FILTER_VALIDATE_INT) === false ||
        filter_var($quantity, FILTER_VALIDATE_INT) === false ||
        $productId <= 0 ||
        $quantity <= 0
    ) {
        json_error(422, 'VALIDATION_ERROR', 'Produkt ose sasi e pavlefshme.');
    }

    $pdo = getPDO();

    $stmt = $pdo->prepare('SELECT id, stock FROM products WHERE id = ?');
    $stmt->execute([(int) $productId]);
    $product = $stmt->fetch();

    if (!$product) {
        json_error(404, 'PRODUCT_NOT_FOUND', 'Produkti nuk ekziston.');
    }

    $stmt = $pdo->prepare(
        'SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?'
    );
    $stmt->execute([$user['id'], $productId]);
    $existing = $stmt->fetch();

    $newQuantity = $quantity + ($existing ? $existing['quantity'] : 0);

    if ($newQuantity > $product['stock']) {
        json_error(409, 'INSUFFICIENT_STOCK', 'Sasia tejkalon stokun.');
    }

    $stmt = $pdo->prepare(
        'INSERT INTO cart_items (user_id, product_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)'
    );

    $stmt->execute([$user['id'], $productId, $quantity]);

    json_success(['message' => 'Produkti u shtua në shportë.'], 201);
}

function cart_update($user)
{
    $input = get_json_input();

    $productId = $input['product_id'] ?? null;
    $quantity = $input['quantity'] ?? null;

    if (
        filter_var($productId, FILTER_VALIDATE_INT) === false ||
        filter_var($quantity, FILTER_VALIDATE_INT) === false ||
        $productId <= 0 ||
        $quantity <= 0
    ) {
        json_error(422, 'VALIDATION_ERROR', 'Produkt ose sasi e pavlefshme.');
    }

    $pdo = getPDO();

    $stmt = $pdo->prepare('SELECT stock FROM products WHERE id = ?');
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        json_error(404, 'PRODUCT_NOT_FOUND', 'Produkti nuk ekziston.');
    }

    if ($quantity > $product['stock']) {
        json_error(409, 'INSUFFICIENT_STOCK', 'Sasia tejkalon stokun.');
    }

    $stmt = $pdo->prepare(
        'UPDATE cart_items SET quantity = ?
         WHERE user_id = ? AND product_id = ?'
    );

    $stmt->execute([$quantity, $user['id'], $productId]);

    json_success(['message' => 'Shporta u përditësua.']);
}

function cart_delete($user)
{
    $input = get_json_input();
    $productId = $input['product_id'] ?? null;

    if ($productId !== null) {
        if (
            filter_var($productId, FILTER_VALIDATE_INT) === false ||
            $productId <= 0
        ) {
            json_error(422, 'VALIDATION_ERROR', 'ID e produktit është e pavlefshme.');
        }

        $stmt = getPDO()->prepare(
            'DELETE FROM cart_items
             WHERE user_id = ? AND product_id = ?'
        );

        $stmt->execute([$user['id'], $productId]);

        json_success(['message' => 'Produkti u largua nga shporta.']);
        return;
    }

    $stmt = getPDO()->prepare(
        'DELETE FROM cart_items WHERE user_id = ?'
    );

    $stmt->execute([$user['id']]);

    json_success(['message' => 'Shporta u zbraz.']);
}