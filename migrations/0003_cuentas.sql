-- Cuentas de Google, sesiones y actividad diaria
CREATE TABLE usuarios (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  google   TEXT NOT NULL UNIQUE,
  correo   TEXT NOT NULL,
  nombre   TEXT NOT NULL DEFAULT '',
  foto     TEXT NOT NULL DEFAULT '',
  clave    TEXT UNIQUE,                 -- su progreso es reinos.codigo = 'J-' || clave
  ingresos INTEGER NOT NULL DEFAULT 1,
  creado   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  visto    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Todas las claves que pertenecen a una cuenta: las antiguas siguen llevando a su progreso
CREATE TABLE claves (clave TEXT PRIMARY KEY, usuario INTEGER NOT NULL);
CREATE INDEX claves_usuario ON claves (usuario);
-- Solo se guarda la huella de cada sesión, nunca la sesión misma
CREATE TABLE sesiones (huella TEXT PRIMARY KEY, usuario INTEGER NOT NULL, vence INTEGER NOT NULL);
CREATE INDEX sesiones_usuario ON sesiones (usuario);
CREATE TABLE actividad (
  dia      TEXT NOT NULL,
  quien    TEXT NOT NULL,
  segundos INTEGER NOT NULL DEFAULT 0,
  juntos   INTEGER NOT NULL DEFAULT 0,  -- segundos en línea con la pareja
  partidas INTEGER NOT NULL DEFAULT 0,
  viajes   INTEGER NOT NULL DEFAULT 0,
  app      INTEGER NOT NULL DEFAULT 0,  -- 1 si lo abrió desde la pantalla de inicio
  ultimo   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, quien)
);
CREATE INDEX actividad_quien ON actividad (quien);
