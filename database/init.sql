SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO productos (nombre, descripcion, precio) VALUES
('Teclado mecánico', 'Teclado mecánico RGB con switches rojos', 45000.00),
('Mouse inalámbrico', 'Mouse ergonómico con batería recargable', 18500.00),
('Monitor 24 pulgadas', 'Monitor Full HD IPS 75Hz', 210000.00);
