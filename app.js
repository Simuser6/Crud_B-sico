const express = require("express");
const sql = require("mssql");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("."));

// Configuração do SQL Server
const dbConfig = {
  server: "localhost",
  database: "mae_filhos",
  user: "sa",
  password: "123456",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

// Testar conexão
sql.connect(dbConfig)
  .then(() => console.log(" Conectado ao SQL Server"))
  .catch((err) => console.error("Erro ao conectar no banco:", err));

// ---------------- Rotas ---------------- //

// Listar mães
app.get("/api/maes", async (req, res) => {
  try {
    const result = await sql.query(
      "SELECT * FROM mae ORDER BY id_mae"
    );
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar clientes" });
  }
});


// Criar mãe
app.post("/api/maes", async (req, res) => {
  try {
    const { nome_mae } = req.body;
    const result = await sql.query`
      INSERT INTO mae (nome_mae)
      OUTPUT INSERTED.id_mae, INSERTED.nome_mae
      VALUES (${nome_mae})
    `;
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Excluir mãe
app.delete("/api/maes/:id", async (req, res) => {
  try {
    await sql.query`DELETE FROM mae WHERE id_mae = ${req.params.id}`;
    res.json({ message: "Mãe excluída" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar filhos de uma mãe
app.get("/api/maes/:id/filhos", async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM filho WHERE id_mae = ${req.params.id}
    `;
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Criar filho
app.post("/api/filhos", async (req, res) => {
  try {
    const { id_mae, nome_filho } = req.body;
    const result = await sql.query`
      INSERT INTO filho (id_mae, nome_filho)
      OUTPUT INSERTED.id_filho, INSERTED.id_mae, INSERTED.nome_filho
      VALUES (${id_mae}, ${nome_filho})
    `;
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Excluir filho
app.delete("/api/filhos/:id", async (req, res) => {
  try {
    await sql.query`DELETE FROM filho WHERE id_filho = ${req.params.id}`;
    res.json({ message: "Filho excluído" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --------------------------------------- //

// Iniciar servidor
app.listen(3000, () => {
  console.log("Backend rodando na porta 3000");
  console.log("Frontend: http://localhost:3000");
});

