-- Lo que se fue sumando al juego: etapas, guardianes, gatitos, amistad, adornos y reto diario
ALTER TABLE reinos ADD COLUMN extra TEXT NOT NULL DEFAULT '{}';
