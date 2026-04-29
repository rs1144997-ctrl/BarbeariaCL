const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = 3000;

// ===============================
// MIDDLEWARES
// ===============================
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ===============================
// FUNÇÕES AUXILIARES
// ===============================

// Validação simples de CPF (formato)
function validarCPF(cpf) {
    return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf);
}

// ===============================
// LISTAR AGENDAMENTOS
// ===============================
app.get("/agendamentos", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM agendamentos ORDER BY data, horario"
        );

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erro ao buscar agendamentos" });
    }
});

// ===============================
// CRIAR AGENDAMENTO
// ===============================
app.post("/agendar", async (req, res) => {
    const { nome, dataNascimento, data, horario, cpf, servico } = req.body;

    try {
        // 🔒 validações básicas
        if (!nome || !cpf || !data || !horario || !servico) {
            return res.status(400).json({ error: "Preencha todos os campos" });
        }

        if (!validarCPF(cpf)) {
            return res.status(400).json({ error: "CPF inválido" });
        }

        // 📅 impedir datas passadas
        const hoje = new Date().toISOString().split("T")[0];
        if (data < hoje) {
            return res.status(400).json({ error: "Data inválida" });
        }

        // ⛔ evitar horário duplicado
        const [existe] = await db.query(
            "SELECT id FROM agendamentos WHERE data = ? AND horario = ?",
            [data, horario]
        );

        if (existe.length > 0) {
            return res.status(400).json({ error: "Horário já ocupado" });
        }

        // 💾 inserir no banco
        await db.query(
            `INSERT INTO agendamentos 
            (nome, data_nascimento, data, horario, cpf, servico)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [nome, dataNascimento, data, horario, cpf, servico]
        );

        res.json({ message: "Agendamento realizado com sucesso" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erro ao agendar" });
    }
});

// ===============================
// CANCELAR AGENDAMENTO
// ===============================
app.delete("/agendamentos/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await db.query(
            "DELETE FROM agendamentos WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Agendamento não encontrado" });
        }

        res.json({ message: "Agendamento cancelado" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erro ao cancelar" });
    }
});

// ===============================
// HEALTH CHECK
// ===============================
app.get("/", (req, res) => {
    res.send("API Barbearia funcionando 🚀");
});

// ===============================
// START SERVER
// ===============================
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});