import {
  listarVoos,
  getVooById,
  getReservaByCpfEVoo,
  inserirReserva,
  descontarAssento,
  listarReservas,
} from "./vooRepository.js";

export async function getVoos(request, response) {
  const voos = await listarVoos();
  response.json(voos);
}

export async function getReservas(request, response) {
  const reservas = await listarReservas();
  response.json({ reservas });
}

export async function cadastrarReserva(request, response) {
  const { voo_id, passageiro_nome, passageiro_cpf, passageiro_email } = request.body;

  const voo = await getVooById(voo_id);
  if (!voo) return response.status(404).json({ mensagem: "Voo não encontrado." });
  if (voo.assentos_disponiveis <= 0) return response.status(400).json({ mensagem: "Voo sem assentos disponíveis." });

  const reservaExistente = await getReservaByCpfEVoo(voo_id, passageiro_cpf);
  if (reservaExistente) return response.status(400).json({ mensagem: "Este CPF já possui uma reserva neste voo." });

  const reserva = await inserirReserva(voo_id, passageiro_nome, passageiro_cpf, passageiro_email, voo.preco);
  await descontarAssento(voo_id);

  response.json({ mensagem: "Reserva criada com sucesso!", reserva });
}