<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/pricing.php';

function handle_favorites($method)
{
    $user = require_login();
    $pdo = getPDO();
    if ($method === 'GET') {
        $stmt = $pdo->prepare('SELECT p.id, p.name, p.image_url, p.price, p.discount_percent, p.stock FROM favorites f JOIN products p ON p.id = f.product_id WHERE f.user_id = ? ORDER BY f.created_at DESC');
        $stmt->execute([$user['id']]);
        json_success(array_map('apply_product_discount', $stmt->fetchAll()));
    }
    $input = get_json_input();
    $productId = filter_var($input['product_id'] ?? null, FILTER_VALIDATE_INT);
    if (!$productId || $productId < 1) json_error(422, 'VALIDATION_ERROR', 'Produkti nuk është i vlefshëm.');
    if ($method === 'POST') {
        $stmt = $pdo->prepare('INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)');
        $stmt->execute([$user['id'], $productId]);
        json_success(['message' => 'Produkti u ruajt te të preferuarat.'], 201);
    }
    if ($method === 'DELETE') {
        $stmt = $pdo->prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?');
        $stmt->execute([$user['id'], $productId]);
        json_success(['message' => 'Produkti u largua nga të preferuarat.']);
    }
    json_error(405, 'METHOD_NOT_ALLOWED', 'Metoda nuk lejohet.');
}
