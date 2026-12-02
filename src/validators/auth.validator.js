/**
 * Módulo de validaciones de entrada para registro e inicio de sesión.
 * Verifica campos obligatorios, tipos de datos, formato de correo/usuario
 * y longitud mínima de contraseña antes de llegar a la capa de servicio.
 */

// Expresión regular estándar para validar formato básico de correo electrónico.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Expresión regular para validar usuario: letras, números, guion y guion bajo (sin espacios).
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

// Longitud mínima exigida para la contraseña.
const MIN_PASSWORD_LENGTH = 6;

/**
 * Verifica si un valor es una cadena de texto no vacía después de recortar espacios.
 *
 * @param {*} value Valor a evaluar.
 * @returns {boolean} True si es string con contenido real.
 */
function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Valida los datos enviados en el endpoint de registro (POST /api/auth/register).
 *
 * @param {object} payload Cuerpo de la petición HTTP.
 * @returns {{ valid: boolean, errors: string[], data: object }} Resultado de validación.
 */
function validateRegisterInput(payload) {
  const errors = [];
  const body = payload && typeof payload === 'object' ? payload : {};

  // 1. Validar presencia y formato del nombre de usuario.
  if (!isNonEmptyString(body.username)) {
    errors.push('El campo username es obligatorio.');
  } else if (!USERNAME_REGEX.test(body.username.trim())) {
    errors.push(
      'El username debe tener entre 3 y 30 caracteres alfanuméricos (se permiten _ y -, sin espacios).'
    );
  }

  // 2. Validar presencia y formato del correo electrónico.
  if (!isNonEmptyString(body.email)) {
    errors.push('El campo email es obligatorio.');
  } else if (!EMAIL_REGEX.test(body.email.trim())) {
    errors.push('El formato del correo electrónico no es válido.');
  }

  // 3. Validar presencia y longitud mínima de la contraseña.
  if (!isNonEmptyString(body.password)) {
    errors.push('El campo password es obligatorio.');
  } else if (body.password.length < MIN_PASSWORD_LENGTH) {
    errors.push(
      `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      username: isNonEmptyString(body.username) ? body.username.trim() : '',
      email: isNonEmptyString(body.email) ? body.email.trim().toLowerCase() : '',
      password: typeof body.password === 'string' ? body.password : ''
    }
  };
}

/**
 * Valida los datos enviados en el endpoint de inicio de sesión (POST /api/auth/login).
 * Acepta el identificador de acceso en `username`, `email` o `identifier`.
 *
 * @param {object} payload Cuerpo de la petición HTTP.
 * @returns {{ valid: boolean, errors: string[], data: object }} Resultado de validación.
 */
function validateLoginInput(payload) {
  const errors = [];
  const body = payload && typeof payload === 'object' ? payload : {};

  // Permitir que el cliente envíe username, email o identifier como credencial de usuario.
  const rawIdentifier = body.username ?? body.email ?? body.identifier;

  // 1. Validar que el identificador de usuario/correo no venga vacío o nulo.
  if (!isNonEmptyString(rawIdentifier)) {
    errors.push('Debe proporcionar un usuario o correo electrónico.');
  }

  // 2. Validar que la contraseña esté presente y no sea vacía.
  if (!isNonEmptyString(body.password)) {
    errors.push('El campo password es obligatorio.');
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      identifier: isNonEmptyString(rawIdentifier) ? rawIdentifier.trim() : '',
      password: typeof body.password === 'string' ? body.password : ''
    }
  };
}

module.exports = {
  validateRegisterInput,
  validateLoginInput,
  MIN_PASSWORD_LENGTH
};
