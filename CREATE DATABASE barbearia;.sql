CREATE DATABASE IF NOT EXISTS barbearia;
USE barbearia;

-- =========================
-- TABELA: CLIENTES
-- =========================
CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    data_nascimento DATE NOT NULL,

    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- TABELA: AGENDAMENTOS
-- =========================
CREATE TABLE agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,

    cliente_id INT NOT NULL,

    data DATE NOT NULL,
    horario TIME NOT NULL,

    servico VARCHAR(50) NOT NULL,

    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Relacionamento
    CONSTRAINT fk_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES clientes(id)
        ON DELETE CASCADE,

    -- Evita dois agendamentos no mesmo horário
    UNIQUE KEY unico_agendamento (data, horario)
);

-- =========================
-- ÍNDICES (performance)
-- =========================
CREATE INDEX idx_cliente ON agendamentos (cliente_id);
CREATE INDEX idx_data_horario ON agendamentos (data, horario);