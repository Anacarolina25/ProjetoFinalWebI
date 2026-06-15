# Trabalho final desenvolvimento de um site

## VooLivre — Sistema de Reservas de Voos
Sistema web completo de reservas de voos com backend em Node.js, banco de dados PostgreSQL e frontend em HTML, CSS e JavaScript.

## 📁 Estrutura do Projeto
 
```
projeto-final/
├── front-end/
│   ├── index.html       estrutura HTML do site
│   ├── style.css        estilização do site
│   └── script.js        lógica e comunicação com a API
├── controller.js        funções responsáveis pelas rotas
├── database.js          conexão com o PostgreSQL
├── index.js             servidor Express e definição das rotas
├── vooRepository.js     queries SQL (comunicação com o banco)
└── package.json         dependências do projeto
|__ package-lock.json    dependências do projeto
```

## Tecnologias Utilizadas
 
### Backend
| Tecnologia | Versão | Descrição |
|---|---|---|
| Node.js | v22+ | Ambiente de execução JavaScript |
| Express | ^5.2.1 | Framework para criação do servidor |
| pg | ^8.13.3 | Driver para conexão com PostgreSQL |
| cors | ^2.8.6 | Permite requisições do frontend |

### Frontend
| Tecnologia | Descrição |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização e layout |
| JavaScript | Lógica e consumo da API |
| Google Fonts (DM Sans) | Fonte utilizada no site |

### Banco de Dados
| Tecnologia | Descrição |
|---|---|
| PgAdmin | Banco de dados relacional |

## Banco de Dados

### Tabela Voos


```sql
CREATE TABLE voos (
id                   SERIAL PRIMARY KEY,
numero               TEXT NOT NULL UNIQUE,
origem               TEXT NOT NULL,
destino              TEXT NOT NULL,
data                 DATE NOT NULL,
horario_partida      TEXT NOT NULL,
horario_chegada      TEXT NOT NULL,
assentos_disponiveis INTEGER NOT NULL,
preco                NUMERIC(10, 2) NOT NULL
);
```
### Tabela Resevas

```sql
CREATE TABLE reservas (
  id                 SERIAL PRIMARY KEY,
  voo_id             INTEGER NOT NULL,
  passageiro_nome    TEXT NOT NULL,
  passageiro_cpf     TEXT NOT NULL,
  passageiro_email   TEXT NOT NULL,
  preco_pago         NUMERIC(10, 2) NOT NULL,
  criado_em          TIMESTAMP DEFAULT NOW(),

  FOREIGN KEY (voo_id) REFERENCES voos(id)
);

```
A tabela reservas possui uma chave estrangeira referênciando a tabela Voos
``FOREIGN KEY (voo_id) REFERENCES voos(id)``

> `TIMESTAMP DEFAULT NOW()` — salva automaticamente a data e hora da reserva no momento da inserção.  
> `FOREIGN KEY` — garante que toda reserva esteja vinculada a um voo existente.


### Informações inseridas no Banco
```
INSERT INTO voos (numero, origem, destino, data, horario_partida, horario_chegada, assentos_disponiveis, preco)
VALUES
  ('VL101', 'Fortaleza',      'São Paulo',      '2026-07-12', '06:30', '09:10', 24,  389.90),
  ('VL205', 'São Paulo',      'Rio de Janeiro', '2026-07-14', '14:00', '15:15', 18,  210.00),
  ('VL312', 'Fortaleza',      'Lisboa',         '2026-08-05', '22:00', '10:30', 45, 2890.00),
  ('VL418', 'Rio de Janeiro', 'Miami',          '2026-07-20', '08:00', '14:30', 30, 3450.00),
  ('VL520', 'Fortaleza',      'Recife',         '2026-07-15', '07:00', '08:10', 12,  189.50);


  INSERT INTO voos (numero, origem, destino, data, horario_partida, horario_chegada, assentos_disponiveis, preco)
VALUES
  ('VL601', 'Fortaleza',      'Brasília',        '2026-07-18', '08:00', '10:30', 30,  299.90),
  ('VL602', 'Fortaleza',      'Salvador',        '2026-07-19', '06:00', '07:30', 20,  179.90),
  ('VL603', 'Fortaleza',      'Manaus',          '2026-07-20', '09:00', '12:00', 25,  450.00),
  ('VL604', 'Fortaleza',      'Belém',           '2026-07-21', '07:30', '09:45', 18,  320.00),
  ('VL605', 'São Paulo',      'Buenos Aires',    '2026-07-22', '10:00', '14:30', 40, 1890.00),
  ('VL606', 'São Paulo',      'Santiago',        '2026-07-23', '08:30', '12:00', 35, 1750.00),
  ('VL607', 'São Paulo',      'Londres',         '2026-08-10', '23:00', '14:00', 50, 3200.00),
  ('VL608', 'Rio de Janeiro', 'Paris',           '2026-08-12', '22:30', '15:00', 45, 3800.00),
  ('VL609', 'Rio de Janeiro', 'Orlando',         '2026-07-25', '09:00', '16:30', 38, 2950.00),
  ('VL610', 'Brasília',       'São Paulo',       '2026-07-16', '06:30', '07:45', 22,  199.90),
  ('VL611', 'Brasília',       'Rio de Janeiro',  '2026-07-17', '07:00', '08:30', 20,  189.90),
  ('VL612', 'Salvador',       'Fortaleza',       '2026-07-18', '11:00', '12:30', 15,  179.90),
  ('VL613', 'Manaus',         'São Paulo',       '2026-07-20', '14:00', '17:30', 28,  520.00),
  ('VL614', 'Recife',         'Lisboa',          '2026-08-06', '21:00', '08:30', 60, 2600.00),
  ('VL615', 'Fortaleza',      'Nova York',       '2026-08-15', '20:00', '07:00', 55, 4200.00);

  ````

para listar as informações das tabelas voos
```sql
select * from voos
```
para listar as informações das tabelas reservas
```sql
select * from reservas
```  

## 🔗 Endpoints da API
 
| Método | Rota | Descrição |
|---|---|---|
| GET | `/listar` | Lista todos os voos disponíveis |
| GET | `/reservas` | Lista todas as reservas realizadas |
| POST | `/reserva` | Cria uma nova reserva |

 
### GET /listar
Retorna todos os voos com `assentos_disponiveis > 0`.

**Body:**
```json
{
  "voo_id": 1,
  "passageiro_nome": "Maria Silva",
  "passageiro_cpf": "123.456.789-00",
  "passageiro_email": "maria@email.com"
}
```
 
**Resposta de sucesso:**
```json
{
  "mensagem": "Reserva criada com sucesso!",
  "reserva": {
    "id": 1,
    "voo_id": 1,
    "passageiro_nome": "Maria Silva",
    "passageiro_cpf": "123.456.789-00",
    "passageiro_email": "maria@email.com",
    "preco_pago": "389.90",
    "criado_em": "2026-06-07T12:00:00.000Z"
  }
}
```

**Possíveis erros:**
```json
{ "mensagem": "Voo não encontrado." }
{ "mensagem": "Voo sem assentos disponíveis." }
{ "mensagem": "Este CPF já possui uma reserva neste voo." }
```

### GET /reservas
Retorna todas as reservas com os dados do voo vinculado via JOIN.

### `package.json`
 
```json
{
  "name": "projeto-final",
  "version": "1.0.0",
  "description": "Sistema de reservas de voos",
  "main": "index.js",
  "type": "module",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "cors": "^2.8.6",
    "express": "^5.2.1",
    "pg": "^8.13.3"
  }
}
```

## 💻 Funcionalidades do Site
 
| Aba | Descrição |
|---|---|
| Voos Disponíveis | Lista todos os voos com filtro por origem, destino e data |
| Reservar | Formulário para reservar um voo com nome, CPF e e-mail |
| Minhas Reservas | Histórico de todas as reservas com opção de cancelar

## 🚀 Como Rodar o Projeto
 
### Pré-requisitos
- Node.js instalado
- PgAdmin instalado e rodando

Instalar as dependências
```bash
npm install express pg

npm init -y
```

Iniciar o servidor
```bash
node --watch index.js
```

Verificar se servidor estar rodando
O terminal deve exibir:
```
Server ON ...
```