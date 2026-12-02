/**
 * Repositorio de usuarios en memoria.
 * Centraliza el almacenamiento y la consulta de usuarios para mantener
 * desacoplada la lógica de negocio del mecanismo de persistencia.
 */
class UserRepository {
  /**
   * Inicializa el almacenamiento interno en memoria y el contador de IDs.
   */
  constructor() {
    this.users = [];
    this.nextId = 1;
  }

  /**
   * Busca un usuario por su correo electrónico (sin distinguir mayúsculas/minúsculas).
   *
   * @param {string} email Correo electrónico a buscar.
   * @returns {object|undefined} Usuario encontrado o undefined si no existe.
   */
  findByEmail(email) {
    const normalizedEmail = email.trim().toLowerCase();
    return this.users.find((user) => user.email === normalizedEmail);
  }

  /**
   * Busca un usuario por su nombre de usuario (sin distinguir mayúsculas/minúsculas).
   *
   * @param {string} username Nombre de usuario a buscar.
   * @returns {object|undefined} Usuario encontrado o undefined si no existe.
   */
  findByUsername(username) {
    const normalizedUsername = username.trim().toLowerCase();
    return this.users.find(
      (user) => user.username.toLowerCase() === normalizedUsername
    );
  }

  /**
   * Busca un usuario por nombre de usuario o por correo electrónico.
   * Útil para permitir el inicio de sesión con cualquiera de los dos campos.
   *
   * @param {string} identifier Nombre de usuario o correo electrónico.
   * @returns {object|undefined} Usuario encontrado o undefined si no existe.
   */
  findByUsernameOrEmail(identifier) {
    const normalized = identifier.trim().toLowerCase();
    return this.users.find(
      (user) =>
        user.email === normalized || user.username.toLowerCase() === normalized
    );
  }

  /**
   * Registra un nuevo usuario en memoria asignándole un ID incremental y fecha de creación.
   *
   * @param {object} userData Datos del usuario ({ username, email, passwordHash }).
   * @returns {object} Usuario creado con su identificador y marca de tiempo.
   */
  create({ username, email, passwordHash }) {
    const newUser = {
      id: this.nextId++,
      username: username.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString()
    };

    this.users.push(newUser);
    return newUser;
  }

  /**
   * Limpia todos los usuarios almacenados (útil para pruebas automatizadas).
   */
  clear() {
    this.users = [];
    this.nextId = 1;
  }
}

module.exports = UserRepository;
