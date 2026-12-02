const express = require('express');

/**
 * Crea y configura el enrutador de autenticación (/api/auth).
 *
 * @param {object} authController Instancia de AuthController.
 * @returns {import('express').Router} Enrutador de Express con las rutas de registro y login.
 */
function createAuthRouter(authController) {
  const router = express.Router();

  // Ruta para registrar un nuevo usuario.
  router.post('/register', authController.register);

  // Ruta para iniciar sesión con usuario/correo y contraseña.
  router.post('/login', authController.login);

  return router;
}

module.exports = createAuthRouter;
