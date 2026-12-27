<?php
// Funksione ndihmëse për autentikim dhe autorizim bazuar në sesion PHP.

require_once __DIR__ . '/response.php';

function start_session_once()
{
    if (session_status() === PHP_SESSION_NONE) {
        $isSecure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $isSecure,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();

        if (isset($_SESSION['last_activity']) && time() - $_SESSION['last_activity'] > 1800) {
            $_SESSION = [];
            session_regenerate_id(true);
        }
        $_SESSION['last_activity'] = time();
    }
}

function csrf_token()
{
    start_session_once();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function require_valid_csrf()
{
    start_session_once();
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $provided)) {
        json_error(403, 'CSRF_INVALID', 'Kërkesa nuk mund të verifikohet. Rifreskoni faqen dhe provoni përsëri.');
    }
}

// Kthen përdoruesin e kyçur (array) ose null.
function current_user()
{
    start_session_once();
    return $_SESSION['user'] ?? null;
}

// Kërkon që përdoruesi të jetë i kyçur, përndryshe 401.
function require_login()
{
    $user = current_user();
    if ($user === null) {
        json_error(401, 'UNAUTHENTICATED', 'Duhet të kyçeni për të vazhduar.');
    }
    return $user;
}

// Kërkon rol admin, përndryshe 403.
function require_admin()
{
    $user = require_login();
    if ($user['role'] !== 'admin') {
        json_error(403, 'FORBIDDEN', 'Ky veprim kërkon të drejta administratori.');
    }
    return $user;
}
