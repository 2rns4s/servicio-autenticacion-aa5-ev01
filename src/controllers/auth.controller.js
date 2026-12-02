const {
  validateRegisterInput,
  validateLoginInput
} = require('../validators/auth.validator');

/**
 * Controlador HTTP para las operaciones de autenticación.
 * Se encarga de validar las entradas, invocar al servicio y construir
 * las respuestas HTTP con los códigos de estado adecuados.
 */
class AuthController {
  /**
   * Crea una instancia de AuthController inyectando el servicio de autenticación.
   *
   * @param {object} authService Instancia de AuthService.
   */
  constructor(authService) {
    this.authService = authService;
    this.register = this.register.bind(this);
    this.login = this.login.bind(this);
  }

  /**
   * Maneja la petición POST /api/auth/register.
   * Valida los datos, registra al usuario y devuelve 201 Created o 400/409 en caso de error.
   *
   * @param {import('express').Request} req Petición HTTP.
   * @param {import('express').Response} res Respuesta HTTP.
   * @param {import('express').NextFunction} next Siguiente middleware de errores.
   */
  async register(req, res, next) {
    try {
      const validation = validateRegisterInput(req.body);

      if (!validation.valid) {
        return res.status(400).json({
          ok: false,
          message: 'Error de validación en los datos de registro.',
          errors: validation.errors
        });
      }

      const user = await this.authService.register(validation.data);

      return res.status(201).json({
        ok: true,
        message: 'Usuario registrado exitosamente.',
        user
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Maneja la petición POST /api/auth/login.
   * Valida las credenciales, autentica al usuario y devuelve 200 OK o 400/401 en caso de error.
   *
   * @param {import('express').Request} req Petición HTTP.
   * @param {import('express').Response} res Respuesta HTTP.
   * @param {import('express').NextFunction} next Siguiente middleware de errores.
   */
  async login(req, res, next) {
    try {
      const validation = validateLoginInput(req.body);

      if (!validation.valid) {
        return res.status(400).json({
          ok: false,
          message: 'Error de validación en los datos de inicio de sesión.',
          errors: validation.errors
        });
      }

      const authResult = await this.authService.login(validation.data);

      return res.status(200).json({
        ok: true,
        message: 'Autenticación satisfactoria.',
        token: authResult.token,
        user: authResult.user
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = AuthController;
