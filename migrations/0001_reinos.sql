-- Progreso compartido de cada sala
CREATE TABLE reinos (
  codigo      TEXT PRIMARY KEY,
  nombre      TEXT NOT NULL DEFAULT 'Nuestro Reino',
  cielo       INTEGER NOT NULL DEFAULT 0,
  suelo       INTEGER NOT NULL DEFAULT 0,
  adornos     INTEGER NOT NULL DEFAULT 0,
  estrellas   TEXT NOT NULL DEFAULT '[0,0,0,0,0]',
  animales    TEXT NOT NULL DEFAULT '[]',
  abiertos    INTEGER NOT NULL DEFAULT 1,
  nivel       INTEGER NOT NULL DEFAULT 1,
  creado      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
