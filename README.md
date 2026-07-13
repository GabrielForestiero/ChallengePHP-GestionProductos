Challenge PHP - Gestion de Productos

API REST en PHP nativo para gestionar productos, con conversion de precios ARS a USD, y un frontend en HTML/CSS/JS que la consume.

Configurar el entorno

Requisitos: Docker y Docker Compose.

1. Copiar el archivo de variables de entorno:
cp .env.example .env

2. Editar .env y definir el valor actual del dolar:
PRECIO_USD=1000

PRECIO_USD indica cuantos Pesos Argentinos equivalen a 1 Dolar. La API calcula precio_usd = precio / PRECIO_USD.

3. Levantar los contenedores:
docker compose up --build

Esto deja disponible la API en http://localhost:8080, el frontend en http://localhost:8081, y MySQL en localhost:3306 (la tabla productos se crea sola con datos de ejemplo).

Probar la API

curl http://localhost:8080/productos

curl http://localhost:8080/productos/1

curl -X POST http://localhost:8080/productos -H "Content-Type: application/json" -d "{\"nombre\":\"Auriculares\",\"descripcion\":\"Bluetooth\",\"precio\":25000}"

curl -X PUT http://localhost:8080/productos/1 -H "Content-Type: application/json" -d "{\"precio\":50000}"

curl -X DELETE http://localhost:8080/productos/1

GET /productos y GET /productos/{id} devuelven precio (ARS) y precio_usd (calculado a partir de PRECIO_USD).

Probar el frontend

Con docker compose up corriendo, abrir http://localhost:8081 en el navegador. Desde ahi se puede listar, agregar, editar y eliminar productos, viendo el precio en ARS y en USD.
