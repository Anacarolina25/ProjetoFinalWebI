import { database } from "./database.js";

export async function listarVoos() {
  const result = await database.query(
    "SELECT * FROM voos WHERE assentos_disponiveis > 0 ORDER BY data, horario_partida"
  );
  return result.rows;
}

export async function getVooById(id) {
  const result = await database.query(
    "SELECT * FROM voos WHERE id = $1",
    [id]
  );
  return result.rows[0];
}

export async function getReservaByCpfEVoo(voo_id, passageiro_cpf) {
  const result = await database.query(
    "SELECT * FROM reservas WHERE voo_id = $1 AND passageiro_cpf = $2",
    [voo_id, passageiro_cpf]
  );
  return result.rows[0];
}

export async function inserirReserva(voo_id, passageiro_nome, passageiro_cpf, passageiro_email, preco_pago) {
  const result = await database.query(
    `INSERT INTO reservas (voo_id, passageiro_nome, passageiro_cpf, passageiro_email, preco_pago)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [voo_id, passageiro_nome, passageiro_cpf, passageiro_email, preco_pago]
  );
  return result.rows[0];
}

export async function descontarAssento(voo_id) {
  await database.query(
    "UPDATE voos SET assentos_disponiveis = assentos_disponiveis - 1 WHERE id = $1",
    [voo_id]
  );
}

export async function listarReservas() {
  const result = await database.query(
    `SELECT r.*, v.numero as voo_numero, v.origem, v.destino, 
            v.data as voo_data, v.horario_partida
     FROM reservas r 
     JOIN voos v ON r.voo_id = v.id
     ORDER BY r.id DESC`
  );
  return result.rows;
}