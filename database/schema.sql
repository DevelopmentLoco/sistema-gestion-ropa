CREATE DATABASE IF NOT EXISTS renova_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE renova_db;

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  apellido VARCHAR(80) NOT NULL,
  cedula VARCHAR(30) NULL UNIQUE,
  direccion VARCHAR(180) NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('cliente','empleado','administrador','proveedor') NOT NULL DEFAULT 'cliente',
  estado ENUM('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_usuario_rol (rol),
  INDEX idx_usuario_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS proveedores (
  id_proveedor INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT UNSIGNED NOT NULL UNIQUE,
  nombre_empresa VARCHAR(120) NOT NULL,
  contacto_telefono VARCHAR(30) NULL,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
  id_producto INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL,
  talla VARCHAR(100) NOT NULL,
  color VARCHAR(50) NOT NULL,
  material VARCHAR(80) NULL,
  precio DECIMAL(12,2) NOT NULL,
  precio_anterior DECIMAL(12,2) NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  imagen TEXT NULL,
  id_proveedor INT UNSIGNED NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_producto_precio CHECK (precio > 0),
  CONSTRAINT chk_producto_stock CHECK (stock >= 0),
  FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor)
    ON UPDATE CASCADE ON DELETE SET NULL,
  INDEX idx_producto_categoria (categoria),
  INDEX idx_producto_activo_stock (activo, stock)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS facturas_venta (
  id_factura INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT UNSIGNED NOT NULL,
  id_vendedor INT UNSIGNED NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  metodo_pago ENUM('efectivo','tarjeta','transferencia') NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  canal ENUM('online','caja') NOT NULL DEFAULT 'online',
  estado ENUM('Pagada','Anulada','Devuelta') NOT NULL DEFAULT 'Pagada',
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  FOREIGN KEY (id_vendedor) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
  INDEX idx_factura_fecha (fecha)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detalle_venta (
  id_detalle INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_factura INT UNSIGNED NOT NULL,
  id_producto INT UNSIGNED NOT NULL,
  cantidad INT UNSIGNED NOT NULL,
  talla VARCHAR(30) NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  CONSTRAINT chk_detalle_cantidad CHECK (cantidad > 0),
  FOREIGN KEY (id_factura) REFERENCES facturas_venta(id_factura) ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  INDEX idx_detalle_factura (id_factura),
  INDEX idx_detalle_producto (id_producto)
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id_movimiento INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_producto INT UNSIGNED NOT NULL,
  id_usuario INT UNSIGNED NOT NULL,
  tipo ENUM('ENTRADA', 'DEVOLUCION') NOT NULL,
  cantidad INT UNSIGNED NOT NULL,
  observacion VARCHAR(255) NULL,
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  CONSTRAINT chk_movimiento_cantidad CHECK (cantidad > 0),
  INDEX idx_movimiento_producto_fecha (id_producto, fecha)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS solicitudes_devolucion (
  id_devolucion INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_factura INT UNSIGNED NOT NULL,
  id_usuario INT UNSIGNED NOT NULL,
  motivo VARCHAR(500) NOT NULL,
  estado ENUM('Pendiente', 'Aprobada', 'Rechazada') NOT NULL DEFAULT 'Pendiente',
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta TIMESTAMP NULL,
  FOREIGN KEY (id_factura) REFERENCES facturas_venta(id_factura),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  UNIQUE KEY uq_devolucion_factura (id_factura),
  INDEX idx_devolucion_estado_fecha (estado, fecha_solicitud)
) ENGINE=InnoDB;
