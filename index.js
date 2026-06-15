import express from "express";
import cors from "cors";
import { getVoos, cadastrarReserva, getReservas } from "./controller.js";

const server = express();
const PORT = 8080;

server.use(cors());
server.use(express.json());

// Rotas
server.get("/listar", getVoos);
server.get("/reservas", getReservas);
server.post("/reserva", cadastrarReserva);

server.listen(PORT, () => console.log("Server ON ..."));