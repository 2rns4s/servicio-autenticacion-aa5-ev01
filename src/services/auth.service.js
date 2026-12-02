const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');

// Factor de costo para el algoritmo BCrypt (10 rondas es el estándar recomendado).
const SALT_ROUNDS = 10;

/**
 * Error de aplicación con código de estado HTTP asociado.
 * Permite devolver respuestas coherentes (400, 401, 409) sin exponer errores 500 genéricos.
 */
class AppError extends Error {
  /**
   * Crea una instancia de AppError.
   *
   * @param {string} message Mensaje descriptivo del error.
   * @param {number} statusCode Código HTTP correspondiente.
   */
  constructor(message, statusCode) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

/**
 * Servicio de autenticación que encapsula la lógica de registro e inicio de sesión.
 */
class AuthService {
  /**
   * Crea una instancia de AuthService inyectando el repositorio de usuarios.
   *
   * @param {object} userRepository Instancia de UserRepository.
   */
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  /**
   * Registra un nuevo usuario verificando duplicados y hasheando la contraseña con BCrypt.
   *
   * @param {object} data Datos validados ({ username, email, password }).
   * @returns {Promise<object>} Datos públicos del usuario creado (sin passwordHash).
   * @throws {AppError} 409 si el correo o el nombre de usuario ya existen.
   */
  async register({ username, email, password }) {
    // Verificar duplicado por correo electrónico.
    if (this.userRepository.findByEmail(email)) {
      throw new AppError(
        'Ya existe un usuario registrado con ese correo electrónico.',
        409
      );
    }

    // Verificar duplicado por nombre de usuario.
    if (this.userRepository.findByUsername(username)) {
      throw new AppError(
        'El nombre de usuario ya se encuentra en uso.',
        409
      );
    }

    // Hashear la contraseña antes de persistirla (nunca almacenar en texto plano).
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const createdUser = this.userRepository.create({
      username,
      email,
      passwordHash
    });

    // Devolver únicamente los campos seguros del usuario.
    return {
      id: createdUser.id,
      username: createdUser.username,
      email: createdUser.email,
      createdAt: createdUser.createdAt
    };
  }

  /**
   * Autentica un usuario comparando su contraseña contra el hash almacenado con BCrypt.
   *
   * @param {object} data Datos validados ({ identifier, password }).
   * @returns {Promise<object>} Token de sesión generado y datos básicos del usuario.
   * @throws {AppError} 401 si el usuario no existe o la contraseña no coincide.
   */
  async login({ identifier, password }) {
    const user = this.userRepository.findByUsernameOrEmail(identifier);

    // Si el usuario no existe, responder con 401 sin revelar cuál campo falló.
    if (!user) {
      throw new AppError(
        'Credenciales inválidas: usuario o contraseña incorrectos.',
        401
      );
    }

    // Comparar la contraseña en texto plano contra el hash almacenado.
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(
        'Credenciales inválidas: usuario o contraseña incorrectos.',
        401
      );
    }

    // Generar un token aleatorio sencillo para representar la sesión autenticada.
    const token = crypto.randomBytes(24).toString('hex');

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    };
  }
}

module.exports = {
  AuthService,
  AppError
};
