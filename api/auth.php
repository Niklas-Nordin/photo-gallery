
<?php

// Cookie settings
function privateGalleryCookieName(): string
{
    return 'private_gallery_auth';
}

// Load private configuration
function privateGalleryConfig(): array
{
    static $config = null;

    if ($config === null) {
        $config = require __DIR__ . '/config.php';
    }

    return $config;
}

// Check whether the password is correct
function privateGalleryVerifyPassword(string $password): bool
{
    $config = privateGalleryConfig();

    return password_verify(
        $password,
        $config['private_password_hash']
    );
}

// Check whether the user is authenticated
function privateGalleryIsAuthenticated(): bool
{
    $cookie = $_COOKIE[privateGalleryCookieName()] ?? '';

    if (!$cookie || !str_contains($cookie, '.')) {
        return false;
    }

    $parts = explode('.', $cookie, 2);

    if (count($parts) !== 2) {
        return false;
    }

    [$expires, $signature] = $parts;

    if (!ctype_digit($expires) || (int) $expires <= time()) {
        return false;
    }

    $config = privateGalleryConfig();

    $expectedSignature = hash_hmac(
        'sha256',
        $expires,
        $config['cookie_secret']
    );

    return hash_equals($expectedSignature, $signature);
}

// Cookie settings shared by login and logout
function privateGalleryCookieOptions(int $expires): array
{
    $isSecure = (
        isset($_SERVER['HTTPS']) &&
        $_SERVER['HTTPS'] !== 'off'
    );

    return [
        'expires' => $expires,
        'path' => '/',
        'secure' => $isSecure,
        'httponly' => true,
        'samesite' => 'Lax',
    ];
}

// Create a login cookie valid for two years
function privateGalleryCreateAuthCookie(): void
{
    $config = privateGalleryConfig();

    $expires = time() + (2 * 365 * 24 * 60 * 60);

    $signature = hash_hmac(
        'sha256',
        (string) $expires,
        $config['cookie_secret']
    );

    $cookieValue = $expires . '.' . $signature;

    setcookie(
        privateGalleryCookieName(),
        $cookieValue,
        privateGalleryCookieOptions($expires)
    );
}

// Delete the login cookie
function privateGalleryClearAuthCookie(): void
{
    setcookie(
        privateGalleryCookieName(),
        '',
        privateGalleryCookieOptions(time() - 3600)
    );
}
