const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

/**
 * Suite de pruebas de integración para los endpoints de registro,
 * inicio de sesión y validaciones del servicio de autenticación.
 */
describe('API de Autenticación (/api/auth)', () => {
  let server;
  let baseUrl;
  let userRepository;

  /**
   * Inicia el servidor HTTP en un puerto aleatorio antes de ejecutar las pruebas.
   */
  before(async () => {
    const instance = createApp();
    userRepository = instance.userRepository;

    await new Promise((resolve) => {
      server = instance.app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  /**
   * Reinicia el repositorio en memoria antes de cada prueba para aislar los casos.
   */
  beforeEach(() => {
    userRepository.clear();
  });

  /**
   * Cierra el servidor HTTP al finalizar todas las pruebas.
   */
  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  /**
   * Función auxiliar para realizar peticiones JSON al servidor de pruebas.
   *
   * @param {string} path Ruta del endpoint.
   * @param {object} body Cuerpo JSON a enviar.
   * @returns {Promise<{ status: number, data: object }>}
   */
  async function postJson(path, body) {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    return { status: response.status, data };
  }

  it('debe registrar un usuario nuevo con contraseña hasheada y devolver 201', async () => {
    const { status, data } = await postJson('/api/auth/register', {
      username: 'daniel_diaz',
      email: 'daniel@ejemplo.com',
      password: 'Password123'
    });

    assert.equal(status, 201);
    assert.equal(data.ok, true);
    assert.equal(data.user.username, 'daniel_diaz');
    assert.equal(data.user.email, 'daniel@ejemplo.com');
    assert.equal(data.user.passwordHash, undefined);

    const savedUser = userRepository.findByEmail('daniel@ejemplo.com');
    assert.ok(savedUser);
    assert.notEqual(savedUser.passwordHash, 'Password123');
    assert.ok(savedUser.passwordHash.startsWith('$2'));
  });

  it('debe rechazar el registro duplicado por correo o usuario con 409', async () => {
    await postJson('/api/auth/register', {
      username: 'daniel_diaz',
      email: 'daniel@ejemplo.com',
      password: 'Password123'
    });

    const dupEmail = await postJson('/api/auth/register', {
      username: 'otro_usuario',
      email: 'daniel@ejemplo.com',
      password: 'Password123'
    });
    assert.equal(dupEmail.status, 409);
    assert.equal(dupEmail.data.ok, false);

    const dupUsername = await postJson('/api/auth/register', {
      username: 'daniel_diaz',
      email: 'otro@ejemplo.com',
      password: 'Password123'
    });
    assert.equal(dupUsername.status, 409);
    assert.equal(dupUsername.data.ok, false);
  });

  it('debe devolver 400 cuando faltan campos o el formato es inválido en registro', async () => {
    const { status, data } = await postJson('/api/auth/register', {
      username: 'ab',
      email: 'correo-invalido',
      password: '123'
    });

    assert.equal(status, 400);
    assert.equal(data.ok, false);
    assert.equal(data.errors.length, 3);
  });

  it('debe iniciar sesión correctamente con usuario o correo y devolver 200', async () => {
    await postJson('/api/auth/register', {
      username: 'daniel_diaz',
      email: 'daniel@ejemplo.com',
      password: 'Password123'
    });

    const loginByUsername = await postJson('/api/auth/login', {
      username: 'daniel_diaz',
      password: 'Password123'
    });
    assert.equal(loginByUsername.status, 200);
    assert.equal(loginByUsername.data.ok, true);
    assert.equal(loginByUsername.data.message, 'Autenticación satisfactoria.');
    assert.ok(loginByUsername.data.token);

    const loginByEmail = await postJson('/api/auth/login', {
      email: 'daniel@ejemplo.com',
      password: 'Password123'
    });
    assert.equal(loginByEmail.status, 200);
    assert.equal(loginByEmail.data.ok, true);
  });

  it('debe devolver 401 si el usuario no existe o la contraseña es incorrecta', async () => {
    await postJson('/api/auth/register', {
      username: 'daniel_diaz',
      email: 'daniel@ejemplo.com',
      password: 'Password123'
    });

    const wrongUser = await postJson('/api/auth/login', {
      username: 'no_existe',
      password: 'Password123'
    });
    assert.equal(wrongUser.status, 401);
    assert.equal(wrongUser.data.ok, false);

    const wrongPass = await postJson('/api/auth/login', {
      username: 'daniel_diaz',
      password: 'ClaveIncorrecta'
    });
    assert.equal(wrongPass.status, 401);
    assert.equal(wrongPass.data.ok, false);
  });

  it('debe devolver 400 si faltan credenciales en el inicio de sesión', async () => {
    const { status, data } = await postJson('/api/auth/login', {
      username: '',
      password: ''
    });

    assert.equal(status, 400);
    assert.equal(data.ok, false);
    assert.equal(data.errors.length, 2);
  });
});
