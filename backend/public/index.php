<?php

declare(strict_types=1);

error_reporting(E_ALL);
ini_set('display_errors', '0');

spl_autoload_register(function (string $class): void {
    $prefix = 'App\\';
    $baseDir = __DIR__ . '/../src/';

    if (!str_starts_with($class, $prefix)) {
        return;
    }

    $relativeClass = substr($class, strlen($prefix));
    $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';

    if (file_exists($file)) {
        require $file;
    }
});

use App\Controllers\ProductoController;
use App\Core\Response;
use App\Core\Router;

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

set_exception_handler(function (Throwable $e): void {
    Response::error('Error interno del servidor: ' . $e->getMessage(), 500);
});

$router = new Router();

$router->add('GET', '/productos', function (): void {
    (new ProductoController())->index();
});

$router->add('GET', '/productos/{id}', function (string $id): void {
    (new ProductoController())->show((int) $id);
});

$router->add('POST', '/productos', function (): void {
    (new ProductoController())->store();
});

$router->add('PUT', '/productos/{id}', function (string $id): void {
    (new ProductoController())->update((int) $id);
});

$router->add('DELETE', '/productos/{id}', function (string $id): void {
    (new ProductoController())->destroy((int) $id);
});

$router->dispatch($_SERVER['REQUEST_METHOD'], $_SERVER['REQUEST_URI']);
