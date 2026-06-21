# Modelo E-Commerce con Mercado Pago

## Configuración
1. Clonar el repositorio
2. Instalar dependencias: npm install
3. Crear archivo .env con: MP_ACCESS_TOKEN=tu-token-de-prueba
4. Correr el servidor: node server.js
5. Abrir http://localhost:3000

## Variables de entorno necesarias
Crear un archivo .env en la raiz con:
MP_ACCESS_TOKEN=TEST-xxxxxxxxxxxx

## Notas
- Las back_urls y notification_url estan configuradas para desarrollo local
- Para produccion reemplazar localhost por el dominio real
- Usar token TEST- para pruebas y APP_USR- para produccion
