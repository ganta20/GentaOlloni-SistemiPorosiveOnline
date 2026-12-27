<?php
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

function handle_addresses($method)
{
    if ($method !== 'GET') json_error(405, 'METHOD_NOT_ALLOWED', 'Metoda nuk lejohet.');
    $user = require_login();
    $stmt = getPDO()->prepare('SELECT id, street, city, postal_code, phone FROM addresses WHERE user_id = ? ORDER BY id DESC');
    $stmt->execute([$user['id']]);
    json_success($stmt->fetchAll());
}
