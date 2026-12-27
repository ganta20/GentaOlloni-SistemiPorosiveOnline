<?php
// Endpoint-et e autentikimit: register, login, logout, me.
// Thirren nga api/index.php me $action = 'register' | 'login' | 'logout' | 'me'.

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';

function handle_auth($method, $action)
{
    switch ($action) {
        case 'register':
            if ($method !== 'POST') {
                json_error(405, 'METHOD_NOT_ALLOWED', 'Përdorni POST.');
            }
            auth_register();
            break;

        case 'login':
            if ($method !== 'POST') {
                json_error(405, 'METHOD_NOT_ALLOWED', 'Përdorni POST.');
            }
            auth_login();
            break;

        case 'logout':
            if ($method !== 'POST') {
                json_error(405, 'METHOD_NOT_ALLOWED', 'Përdorni POST.');
            }
            auth_logout();
            break;

        case 'me':
            if ($method !== 'GET') {
                json_error(405, 'METHOD_NOT_ALLOWED', 'Përdorni GET.');
            }
            json_success(array_merge(require_login(), ['csrf_token' => csrf_token()]));
            break;

        default:
            json_error(404, 'NOT_FOUND', 'Endpoint-i nuk ekziston.');
    }
}

function auth_register()
{
    $input     = get_json_input();
    $full_name = trim($input['full_name'] ?? $input['name'] ?? '');
    $email     = trim($input['email'] ?? '');
    $password  = $input['password'] ?? '';

    if ($full_name === '' || $email === '' || $password === '') {
        json_error(422, 'VALIDATION_ERROR', 'Të gjitha fushat janë të detyrueshme.');
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_error(422, 'VALIDATION_ERROR', 'Email adresa nuk është e vlefshme.');
    }

    if (strlen($password) < 6) {
        json_error(422, 'VALIDATION_ERROR', 'Fjalëkalimi duhet të ketë të paktën 6 karaktere.');
    }

    $pdo = getPDO();
    $check = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $check->execute([$email]);
    if ($check->fetch()) {
        json_error(409, 'EMAIL_EXISTS', 'Ky email është i regjistruar tashmë.');
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$full_name, $email, $hash, 'customer']);

    json_success(['message' => 'Llogaria u krijua me sukses.'], 201);
}

function auth_login()
{
    $input    = get_json_input();
    $email    = trim($input['email'] ?? '');
    $password = $input['password'] ?? '';

    if ($email === '' || $password === '') {
        json_error(422, 'VALIDATION_ERROR', 'Email dhe fjalëkalimi janë të detyrueshëm.');
    }

    $pdo = getPDO();
    $pdo->exec('DELETE FROM login_attempts WHERE attempted_at <= (NOW() - INTERVAL 15 MINUTE)');
    $attemptKey = hash('sha256', $email . '|' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    $attempts = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE attempt_key = ? AND attempted_at > (NOW() - INTERVAL 15 MINUTE)');
    $attempts->execute([$attemptKey]);
    if ((int) $attempts->fetchColumn() >= 5) {
        json_error(429, 'LOGIN_RATE_LIMIT', 'Shumë tentativa të pasuksesshme. Provoni përsëri pas 15 minutash.');
    }

    $stmt = $pdo->prepare(
        'SELECT id, full_name, email, password_hash, role FROM users WHERE email = ?'
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    // Mesazh i njëjtë për email të gabuar dhe fjalëkalim të gabuar.
    if (!$user || !password_verify($password, $user['password_hash'])) {
        $record = $pdo->prepare('INSERT INTO login_attempts (attempt_key) VALUES (?)');
        $record->execute([$attemptKey]);
        json_error(401, 'INVALID_CREDENTIALS', 'Email ose fjalëkalim i gabuar.');
    }

    $clear = $pdo->prepare('DELETE FROM login_attempts WHERE attempt_key = ?');
    $clear->execute([$attemptKey]);

    start_session_once();
    session_regenerate_id(true);

    $_SESSION['user'] = [
        'id'        => (int) $user['id'],
        'full_name' => $user['full_name'],
        'email'     => $user['email'],
        'role'      => $user['role'],
    ];

    json_success(array_merge($_SESSION['user'], ['csrf_token' => csrf_token()]));
}

function auth_logout()
{
    start_session_once();
    $_SESSION = [];
    session_destroy();
    json_success(['message' => 'U çkyçët me sukses.']);
}
