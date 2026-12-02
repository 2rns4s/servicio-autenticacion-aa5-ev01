# Servicio de Autenticación (Registro e Inicio de Sesión) — AA5-EV01

API REST autocontenida construida con **Node.js**, **Express** y **BCrypt** (`bcryptjs`) para gestionar el registro de usuarios y el inicio de sesión, con separación clara de capas y validaciones explícitas.

## Estructura del proyecto

```text
auth-service-aa5-ev01/
├── src/
│   ├── routes/
│   │   └── auth.routes.js        # Definición de rutas HTTP (/api/auth)
│   ├── controllers/
│   │   └── auth.controller.js    # Manejo de peticiones, validaciones y respuestas HTTP
│   ├── services/
│   │   └── auth.service.js       # Lógica de negocio, duplicados y hash BCrypt
│   ├── validators/
│   │   └── auth.validator.js     # Validaciones de formato y campos obligatorios
│   ├── repositories/
│   │   └── user.repository.js    # Almacenamiento en memoria de usuarios
│   ├── app.js                    # Configuración de Express y manejo centralizado de errores
│   └── server.js                 # Punto de entrada del servidor HTTP
├── tests/
│   └── auth.test.js              # Pruebas automatizadas de integración
└── package.json
```

## Requisitos

- Node.js 18 o superior
- npm

## Cómo ejecutar el proyecto

1. Instalar dependencias:

```bash
npm install
```

2. Iniciar el servidor:

```bash
npm start
```

El servidor quedará escuchando en `http://localhost:3000`.

3. Ejecutar las pruebas automatizadas:

```bash
npm test
```

## Endpoints disponibles

### 1. Registro de usuario — `POST /api/auth/register`

**Cuerpo JSON esperado:**

```json
{
  "username": "daniel_diaz",
  "email": "daniel@ejemplo.com",
  "password": "Password123"
}
```

- **201 Created**: Usuario registrado correctamente (la contraseña se almacena cifrada con BCrypt y nunca se expone en la respuesta).
- **400 Bad Request**: Campos faltantes, correo inválido, usuario con formato incorrecto o contraseña menor a 6 caracteres.
- **409 Conflict**: El correo o el nombre de usuario ya se encuentran registrados.

**Ejemplo con `curl`:**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"daniel_diaz\",\"email\":\"daniel@ejemplo.com\",\"password\":\"Password123\"}"
```

### 2. Inicio de sesión — `POST /api/auth/login`

Acepta `username`, `email` o `identifier` junto con `password`.

**Cuerpo JSON esperado:**

```json
{
  "username": "daniel_diaz",
  "password": "Password123"
}
```

- **200 OK**: `"Autenticación satisfactoria."` junto con un token y los datos básicos del usuario.
- **400 Bad Request**: Faltan campos obligatorios.
- **401 Unauthorized**: Usuario inexistente o contraseña incorrecta.

**Ejemplo con `curl`:**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"daniel_diaz\",\"password\":\"Password123\"}"
```
