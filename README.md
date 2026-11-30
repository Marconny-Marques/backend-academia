# backend-academia

API REST desenvolvida em **Node.js** e **Express** para o **Sistema de Academia** (Desafio 5 — *Programação de Computadores III / Desenvolvimento Web*, avaliações **EA2** e **EA3**, IFB — Campus Taguatinga)[cite: 1, 2].

## Visão Geral

O serviço expõe endpoints JSON com suporte a **CORS** para integração com o front-end web (somando pontos extras de integração na avaliação) e configuração pronta para deploy na **Vercel** via `vercel.json`.

### Entidades e Relacionamentos

A API gerencia três recursos principais inter-relacionados (com, no mínimo, dois objetos relacionados por entidade/fluxo conforme os requisitos da disciplina)[cite: 1, 2]:

* **Alunos** (`/api/alunos`): `id`, `nome`, `idade`, `objetivo`, `plano`[cite: 2].
* **Professores** (`/api/professores`): `id`, `nome`, `especialidade`, `registroProfissional`[cite: 2].
* **Treinos** (`/api/treinos`): `id`, `alunoId`, `professorId`, `frequencia`, `exercicios`[cite: 2].
  * Cada treino referencia um **Aluno** (`alunoId`) e um **Professor** (`professorId`).
  * A exclusão de um aluno remove os treinos vinculados a ele.
  * A exclusão de um professor é bloqueada (`400`) caso existam treinos vinculados a ele.

## Endpoints Principais

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/` | Status da API e lista de rotas disponíveis |
| `GET` / `POST` | `/api/alunos` | Lista ou cadastra alunos |
| `PUT` / `DELETE` | `/api/alunos/:id` | Atualiza ou remove um aluno por ID |
| `GET` / `POST` | `/api/professores` | Lista ou cadastra professores (valida duplicidade de registro) |
| `PUT` / `DELETE` | `/api/professores/:id` | Atualiza ou remove um professor por ID |
| `GET` / `POST` | `/api/treinos` | Lista treinos (com dados de aluno e professor) ou prescreve novo treino |
| `PUT` / `DELETE` | `/api/treinos/:id` | Atualiza ou remove uma ficha de treino por ID |
| `GET` | `/api/relatorios/treinos-por-professor` | Retorna o consolidado de treinos agrupados por professor |

## Como Executar Localmente

1. Instale as dependências:

   ```bash
   npm install
