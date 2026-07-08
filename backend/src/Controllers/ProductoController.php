<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Response;
use App\Models\Producto;
use RuntimeException;

class ProductoController
{
    private Producto $model;
    private float $precioUsd;

    public function __construct()
    {
        $this->model = new Producto();

        $precioUsdEnv = getenv('PRECIO_USD');
        if ($precioUsdEnv === false || !is_numeric($precioUsdEnv) || (float) $precioUsdEnv <= 0) {
            throw new RuntimeException('La variable de entorno PRECIO_USD no está definida o es inválida.');
        }

        $this->precioUsd = (float) $precioUsdEnv;
    }

    public function index(): void
    {
        $productos = array_map([$this, 'formatProducto'], $this->model->all());
        Response::json(['data' => $productos]);
    }

    public function show(int $id): void
    {
        $producto = $this->model->find($id);
        if ($producto === null) {
            Response::error('Producto no encontrado', 404);
        }

        Response::json(['data' => $this->formatProducto($producto)]);
    }

    public function store(): void
    {
        $input = $this->getJsonInput();
        $this->validate($input);

        $producto = $this->model->create($input);
        Response::json(
            ['message' => 'Producto creado correctamente', 'data' => $this->formatProducto($producto)],
            201
        );
    }

    public function update(int $id): void
    {
        $input = $this->getJsonInput();
        $this->validate($input, false);

        $producto = $this->model->update($id, $input);
        if ($producto === null) {
            Response::error('Producto no encontrado', 404);
        }

        Response::json(['message' => 'Producto actualizado correctamente', 'data' => $this->formatProducto($producto)]);
    }

    public function destroy(int $id): void
    {
        $deleted = $this->model->delete($id);
        if (!$deleted) {
            Response::error('Producto no encontrado', 404);
        }

        Response::json(['message' => 'Producto eliminado correctamente']);
    }

    private function formatProducto(array $producto): array
    {
        $precio = (float) $producto['precio'];

        return [
            'id' => (int) $producto['id'],
            'nombre' => $producto['nombre'],
            'descripcion' => $producto['descripcion'],
            'precio' => round($precio, 2),
            'precio_usd' => round($precio / $this->precioUsd, 2),
            'created_at' => $producto['created_at'],
            'updated_at' => $producto['updated_at'],
        ];
    }

    private function getJsonInput(): array
    {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw !== false ? $raw : '', true);

        if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
            Response::error('El cuerpo de la petición debe ser un JSON válido', 400);
        }

        return $data;
    }

    private function validate(array $data, bool $requireAll = true): void
    {
        $errors = [];

        if ($requireAll || array_key_exists('nombre', $data)) {
            if (empty($data['nombre']) || !is_string($data['nombre']) || mb_strlen($data['nombre']) > 255) {
                $errors[] = 'El campo nombre es obligatorio y debe tener máximo 255 caracteres.';
            }
        }

        if ($requireAll || array_key_exists('precio', $data)) {
            if (!isset($data['precio']) || !is_numeric($data['precio']) || (float) $data['precio'] < 0) {
                $errors[] = 'El campo precio es obligatorio y debe ser un número mayor o igual a 0.';
            }
        }

        if (isset($data['descripcion']) && !is_string($data['descripcion'])) {
            $errors[] = 'El campo descripcion debe ser texto.';
        }

        if (!empty($errors)) {
            Response::error('Error de validación', 422, ['errors' => $errors]);
        }
    }
}
