const express = require('express');
const UserRepository = require('./repositories/user.repository');
const { AuthService, AppError } = require('./services/auth.service');
const AuthController = require('./controllers/auth.controller');
const createAuthRouter = require('./routes/auth.routes');

/**
 * Construye y configura la aplicación Express con todas sus capas desacopladas.
 * Se exporta como fábrica para facilitar tanto la ejecución del servidor como las pruebas.
 *
 * @returns {{ app: import('express').Express, userRepository: UserRepository }}
 */
function createApp() {
  const app = express();

  // Middleware para parsear cuerpos JSON en las peticiones entrantes.
  app.use(express.json());

  // Instanciar las capas siguiendo inyección de dependencias sencilla.
  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  // Endpoint básico de verificación de estado del servicio.
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      ok: true,
      message: 'Servicio de autenticación operativo.'
    });
  });

  // Montar las rutas de autenticación bajo /api/auth.
  app.use('/api/auth', createAuthRouter(authController));

  // Manejo de rutas inexistentes (404 Not Found).
  app.use((_req, res) => {
    res.status(404).json({
      ok: false,
      message: 'Ruta no encontrada.'
    });
  });

  // Middleware centralizado de manejo de errores.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    // Capturar errores de sintaxis en el JSON enviado por el cliente.
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        ok: false,
        message: 'El cuerpo de la petición no es un JSON válido.'
      });
    }

    // Devolver errores de negocio controlados con su código HTTP correspondiente.
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({
        ok: false,
        message: err.message
      });
    }

    // Respaldo para cualquier error inesperado no controlado.
    return res.status(500).json({
      ok: false,
      message: 'Error interno del servidor.'
    });
  });

  return { app, userRepository };
}

module.exports = { createApp };
