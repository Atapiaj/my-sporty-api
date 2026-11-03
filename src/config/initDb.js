const db = require('./db');

const tables = [
  {
    name: 'usuario',
    query: `
      CREATE TABLE IF NOT EXISTS usuario (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        cedula VARCHAR(50) NOT NULL UNIQUE,
        sexo ENUM('M', 'F', 'Otro') NOT NULL,
        fecha_nacimiento DATE NOT NULL,
        estado_salud TEXT,
        correo VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        telefono VARCHAR(50),
        direccion TEXT,
        ciudad VARCHAR(100),
        pais VARCHAR(100),
        url_foto_perfil TEXT,
        push_token VARCHAR(255) NULL,
        rol ENUM('player', 'owner', 'admin') DEFAULT 'player',
        fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
        ultimo_login DATETIME,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'amistad',
    query: `
      CREATE TABLE IF NOT EXISTS amistad (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario1_id INT NOT NULL,
        usuario2_id INT NOT NULL,
        activo TINYINT(1) DEFAULT 1,
        fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario1_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (usuario2_id) REFERENCES usuario(id) ON DELETE CASCADE,
        UNIQUE KEY unique_friendship (usuario1_id, usuario2_id)
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'solicitud_amistad',
    query: `
      CREATE TABLE IF NOT EXISTS solicitud_amistad (
        id INT AUTO_INCREMENT PRIMARY KEY,
        de_usuario_id INT NOT NULL,
        para_usuario_id INT NOT NULL,
        estado ENUM('pendiente', 'aceptado', 'rechazado') DEFAULT 'pendiente',
        fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
        fecha_respuesta DATETIME,
        FOREIGN KEY (de_usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (para_usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'equipo',
    query: `
      CREATE TABLE IF NOT EXISTS equipo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        descripcion TEXT,
        estadio_local VARCHAR(255),
        ciudad VARCHAR(100),
        pais VARCHAR(100),
        url_logo TEXT,
        correo_contacto VARCHAR(255),
        telefono_contacto VARCHAR(50),
        url_web TEXT,
        propietario_id INT NOT NULL,
        deporte VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (propietario_id) REFERENCES usuario(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'miembros_equipo',
    query: `
      CREATE TABLE IF NOT EXISTS miembros_equipo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        equipo_id INT NOT NULL,
        rol_usuario ENUM('jugador', 'capitan', 'entrenador', 'suplente') DEFAULT 'jugador',
        activo TINYINT(1) DEFAULT 1,
        fecha_union DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_id) REFERENCES equipo(id) ON DELETE CASCADE,
        UNIQUE KEY unique_member (usuario_id, equipo_id)
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'invitacion_equipo',
    query: `
      CREATE TABLE IF NOT EXISTS invitacion_equipo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        de_usuario_id INT NOT NULL,
        para_usuario_id INT NOT NULL,
        equipo_id INT NOT NULL,
        mensaje TEXT,
        estado ENUM('pendiente', 'aceptado', 'rechazado') DEFAULT 'pendiente',
        fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (de_usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (para_usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_id) REFERENCES equipo(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'campeonato',
    query: `
      CREATE TABLE IF NOT EXISTS campeonato (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        descripcion TEXT,
        telefono_contacto VARCHAR(50),
        estado ENUM('borrador', 'activo', 'programado', 'finalizado', 'cancelado') DEFAULT 'borrador',
        inscripciones_abiertas TINYINT(1) DEFAULT 1,
        fecha_inicio DATE,
        fecha_fin DATE,
        deporte VARCHAR(100),
        numero_jugadores INT,
        numero_suplentes INT,
        numero_equipos INT,
        propietario_id INT NOT NULL,
        privacidad ENUM('publico', 'privado') DEFAULT 'publico',
        campeon_id INT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (propietario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (campeon_id) REFERENCES equipo(id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'miembros_campeonatos',
    query: `
      CREATE TABLE IF NOT EXISTS miembros_campeonatos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        campeonato_id INT NOT NULL,
        equipo_id INT NOT NULL,
        activo TINYINT(1) DEFAULT 1,
        fecha_ingreso DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campeonato_id) REFERENCES campeonato(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_id) REFERENCES equipo(id) ON DELETE CASCADE,
        UNIQUE KEY unique_entry (campeonato_id, equipo_id)
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'invitacion_campeonatos',
    query: `
      CREATE TABLE IF NOT EXISTS invitacion_campeonatos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        campeonato_id INT NOT NULL,
        equipo_id INT NOT NULL,
        de_usuario_id INT NOT NULL,
        para_usuario_id INT NOT NULL,
        mensaje TEXT,
        estado ENUM('pendiente', 'aceptado', 'rechazado') DEFAULT 'pendiente',
        tipo ENUM('invitacion', 'solicitud_union') DEFAULT 'invitacion',
        fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campeonato_id) REFERENCES campeonato(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_id) REFERENCES equipo(id) ON DELETE CASCADE,
        FOREIGN KEY (de_usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (para_usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'fases',
    query: `
      CREATE TABLE IF NOT EXISTS fases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        campeonato_id INT NOT NULL,
        nombre VARCHAR(255) NOT NULL,
        orden INT DEFAULT 1,
        tipo ENUM('fase_grupos', 'eliminatoria', 'liga') DEFAULT 'fase_grupos',
        estado ENUM('activo', 'finalizado', 'pendiente') DEFAULT 'activo',
        fecha_inicio DATE,
        fecha_fin DATE,
        numero_equipos INT,
        numero_grupos INT,
        tamano_grupo INT,
        clasificados_por_grupo INT,
        actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (campeonato_id) REFERENCES campeonato(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'escenarios_deportivos',
    query: `
      CREATE TABLE IF NOT EXISTS escenarios_deportivos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        capacidad_espectadores INT,
        tamano VARCHAR(100),
        activa TINYINT(1) DEFAULT 1,
        horario_operacion TEXT,
        actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'partidos',
    query: `
      CREATE TABLE IF NOT EXISTS partidos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        fase_id INT NOT NULL,
        fecha DATETIME,
        escenario_id INT,
        equipo_local_id INT,
        equipo_visitante_id INT,
        puntos_local INT DEFAULT 0,
        puntos_visitante INT DEFAULT 0,
        lugar TEXT,
        jornada INT DEFAULT 1,
        grupo_numero INT DEFAULT NULL,
        estado ENUM('programado', 'en_curso', 'finalizado', 'cancelado') DEFAULT 'programado',
        partido_siguiente_id INT DEFAULT NULL,
        creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (fase_id) REFERENCES fases(id) ON DELETE CASCADE,
        FOREIGN KEY (escenario_id) REFERENCES escenarios_deportivos(id) ON DELETE SET NULL,
        FOREIGN KEY (equipo_local_id) REFERENCES equipo(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_visitante_id) REFERENCES equipo(id) ON DELETE CASCADE,
        FOREIGN KEY (partido_siguiente_id) REFERENCES partidos(id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'mensajes',
    query: `
      CREATE TABLE IF NOT EXISTS mensajes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        emisor_id INT NOT NULL,
        receptor_id INT NULL,
        equipo_id INT NULL,
        campeonato_id INT NULL,
        mensaje TEXT NOT NULL,
        leido TINYINT(1) DEFAULT 0,
        fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (emisor_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (receptor_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_id) REFERENCES equipo(id) ON DELETE CASCADE,
        FOREIGN KEY (campeonato_id) REFERENCES campeonato(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'equipo_chat_lecturas',
    query: `
      CREATE TABLE IF NOT EXISTS equipo_chat_lecturas (
        usuario_id INT NOT NULL,
        equipo_id INT NOT NULL,
        ultima_lectura DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (usuario_id, equipo_id),
        FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (equipo_id) REFERENCES equipo(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  },
  {
    name: 'campeonato_chat_lecturas',
    query: `
      CREATE TABLE IF NOT EXISTS campeonato_chat_lecturas (
        usuario_id INT NOT NULL,
        campeonato_id INT NOT NULL,
        ultima_lectura DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (usuario_id, campeonato_id),
        FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (campeonato_id) REFERENCES campeonato(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `
  }
];

// Helper para agregar una columna si no existe de forma segura (compatible con MySQL 5.7 y 8.x)
async function addColumnIfNotExists(tableName, columnName, columnDefinition) {
  try {
    const [columns] = await db.query(
      `SELECT COLUMN_NAME 
       FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = DATABASE() 
         AND TABLE_NAME = ? 
         AND COLUMN_NAME = ?`,
      [tableName, columnName]
    );

    if (columns.length === 0) {
      await db.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${columnDefinition}`);
      console.log(`✅ Columna "${columnName}" agregada a la tabla "${tableName}".`);
    } else {
      console.log(`ℹ️ Columna "${columnName}" ya existe en la tabla "${tableName}".`);
    }
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME' || error.errno === 1060) {
      console.log(`ℹ️ Columna "${columnName}" ya existe en la tabla "${tableName}".`);
    } else {
      console.warn(`⚠️ Advertencia al agregar columna "${columnName}" a "${tableName}":`, error.message);
    }
  }
}

// Helper para agregar una clave foránea o restricción si no existe
async function addConstraintIfNotExists(tableName, constraintName, constraintDefinition) {
  try {
    const [constraints] = await db.query(
      `SELECT CONSTRAINT_NAME 
       FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS 
       WHERE TABLE_SCHEMA = DATABASE() 
         AND TABLE_NAME = ? 
         AND CONSTRAINT_NAME = ?`,
      [tableName, constraintName]
    );

    if (constraints.length === 0) {
      await db.query(`ALTER TABLE \`${tableName}\` ADD CONSTRAINT \`${constraintName}\` ${constraintDefinition}`);
      console.log(`✅ Restricción "${constraintName}" agregada a la tabla "${tableName}".`);
    } else {
      console.log(`ℹ️ Restricción "${constraintName}" ya existe en la tabla "${tableName}".`);
    }
  } catch (error) {
    if (error.code === 'ER_DUP_KEYNAME' || error.errno === 1061 || error.errno === 1826) {
      console.log(`ℹ️ Restricción "${constraintName}" ya existe en la tabla "${tableName}".`);
    } else {
      console.warn(`⚠️ Advertencia al agregar restricción "${constraintName}" a "${tableName}":`, error.message);
    }
  }
}

async function initDb() {
  console.log('Iniciando verificación de base de datos...');
  for (const table of tables) {
    try {
      await db.query(table.query);
      console.log('✅ Tabla "' + table.name + '" verificada/creada.');
    } catch (error) {
      console.error('❌ Error al crear tabla "' + table.name + '":', error.message);
    }
  }
  console.log('✅ Proceso de creación de tablas finalizado.');

  console.log('Iniciando migraciones incrementales...');

  // Migración de columnas de manera segura
  const columnsToAdd = [
    { table: 'campeonato', column: 'campeon_id', definition: 'INT NULL' },
    { table: 'invitacion_campeonatos', column: 'tipo', definition: "ENUM('invitacion', 'solicitud_union') DEFAULT 'invitacion'" },
    { table: 'partidos', column: 'lugar', definition: 'TEXT' },
    { table: 'partidos', column: 'jornada', definition: 'INT DEFAULT 1' },
    { table: 'partidos', column: 'creado_en', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    { table: 'partidos', column: 'grupo_numero', definition: 'INT DEFAULT NULL' },
    { table: 'usuario', column: 'push_token', definition: 'VARCHAR(255) NULL' },
    { table: 'mensajes', column: 'campeonato_id', definition: 'INT NULL' },
    { table: 'fases', column: 'numero_grupos', definition: 'INT DEFAULT NULL' },
    { table: 'fases', column: 'tamano_grupo', definition: 'INT DEFAULT NULL' },
    { table: 'fases', column: 'clasificados_por_grupo', definition: 'INT DEFAULT NULL' }
  ];

  for (const item of columnsToAdd) {
    await addColumnIfNotExists(item.table, item.column, item.definition);
  }

  // Migración de restricciones / Foreign Keys
  const constraintsToAdd = [
    {
      table: 'campeonato',
      name: 'fk_campeon_equipo',
      definition: 'FOREIGN KEY (campeon_id) REFERENCES equipo(id) ON DELETE SET NULL'
    },
    {
      table: 'mensajes',
      name: 'fk_campeonato_mensajes',
      definition: 'FOREIGN KEY (campeonato_id) REFERENCES campeonato(id) ON DELETE CASCADE'
    }
  ];

  for (const item of constraintsToAdd) {
    await addConstraintIfNotExists(item.table, item.name, item.definition);
  }

  // Modificaciones adicionales de columnas
  const modifications = [
    {
      name: 'Update rol_usuario ENUM in miembros_equipo',
      query: "ALTER TABLE miembros_equipo MODIFY COLUMN rol_usuario ENUM('jugador', 'capitan', 'entrenador', 'suplente') DEFAULT 'jugador'"
    }
  ];

  for (const m of modifications) {
    try {
      await db.query(m.query);
      console.log('✅ Migración "' + m.name + '" aplicada o ya existente.');
    } catch (error) {
      if (!m.ignoreError) {
        console.warn('⚠️ Advertencia en migración "' + m.name + '":', error.message);
      }
    }
  }

  console.log('🚀 Todo el proceso de base de datos ha finalizado.');
}

if (require.main === module) {
  initDb().then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = initDb;
