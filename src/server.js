const { createApp } = require('./app');

/**
 * Punto de entrada principal del servidor HTTP.
 * Levanta la aplicación en el puerto definido por la variable de entorno PORT o 3000 por defecto.
 */
const PORT = process.env.PORT || 3000;
const { app } = createApp();

app.listen(PORT, () => {
  console.log(`Servidor de autenticación escuchando en http://localhost:${PORT}`);
});
