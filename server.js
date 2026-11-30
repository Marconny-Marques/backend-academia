const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Banco de dados em memória (pré-populado para testes e demonstração)
let alunos = [
  { id: 1, nome: 'Carlos Eduardo Silva', idade: 25, objetivo: 'Hipertrofia', plano: 'Anual' },
  { id: 2, nome: 'Mariana Souza', idade: 31, objetivo: 'Emagrecimento', plano: 'Semestral' },
  { id: 3, nome: 'Rafael Costa', idade: 22, objetivo: 'Condicionamento Físico', plano: 'Mensal' }
];

let professores = [
  { id: 1, nome: 'Prof. Ricardo Almeida', especialidade: 'Musculação e Força', registroProfissional: 'CREF 012345-G/DF' },
  { id: 2, nome: 'Profa. Fernanda Lima', especialidade: 'Treinamento Funcional', registroProfissional: 'CREF 067890-G/DF' }
];

let treinos = [
  {
    id: 1,
    alunoId: 1,
    professorId: 1,
    frequencia: '5x por semana',
    exercicios: 'Supino Reto 4x10, Agachamento Livre 4x8, Puxada Frontal 4x12, Desenvolvimento 3x10'
  },
  {
    id: 2,
    alunoId: 2,
    professorId: 2,
    frequencia: '3x por semana',
    exercicios: 'HIIT Esteira 20min, Kettlebell Swing 4x15, Burpees 3x12, Prancha Isométrica 3x45s'
  },
  {
    id: 3,
    alunoId: 3,
    professorId: 1,
    frequencia: '4x por semana',
    exercicios: 'Leg Press 4x12, Remada Curvada 4x10, Rosca Direta 3x12, Tríceps Corda 3x12'
  }
];

let nextAlunoId = 4;
let nextProfessorId = 3;
let nextTreinoId = 4;

// Rota raiz (Healthcheck)
app.get('/', (req, res) => {
  res.json({
    status: 'Online',
    projeto: 'Sistema de Academia API (EA2)',
    endpoints: ['/api/alunos', '/api/professores', '/api/treinos', '/api/relatorios/treinos-por-professor']
  });
});

// ==================== CRUD ALUNOS ====================
app.get('/api/alunos', (req, res) => {
  res.json(alunos);
});

app.post('/api/alunos', (req, res) => {
  const { nome, idade, objetivo, plano } = req.body;
  if (!nome || !idade || !objetivo || !plano) {
    return res.status(400).json({ erro: 'Todos os campos de Aluno são obrigatórios.' });
  }
  const novoAluno = { id: nextAlunoId++, nome, idade: Number(idade), objetivo, plano };
  alunos.push(novoAluno);
  res.status(201).json(novoAluno);
});

app.put('/api/alunos/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = alunos.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ erro: 'Aluno não encontrado.' });

  const { nome, idade, objetivo, plano } = req.body;
  alunos[index] = { id, nome, idade: Number(idade), objetivo, plano };
  res.json(alunos[index]);
});

app.delete('/api/alunos/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = alunos.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ erro: 'Aluno não encontrado.' });

  // Remove treinos vinculados ao aluno (integridade referencial)
  treinos = treinos.filter(t => t.alunoId !== id);
  alunos.splice(index, 1);
  res.status(204).send();
});

// ==================== CRUD PROFESSORES ====================
app.get('/api/professores', (req, res) => {
  res.json(professores);
});

app.post('/api/professores', (req, res) => {
  const { nome, especialidade, registroProfissional } = req.body;
  if (!nome || !especialidade || !registroProfissional) {
    return res.status(400).json({ erro: 'Todos os campos de Professor são obrigatórios.' });
  }
  if (professores.some(p => p.registroProfissional.toLowerCase() === registroProfissional.toLowerCase())) {
    return res.status(409).json({ erro: 'Registro profissional (CREF) já cadastrado.' });
  }
  const novoProf = { id: nextProfessorId++, nome, especialidade, registroProfissional };
  professores.push(novoProf);
  res.status(201).json(novoProf);
});

app.put('/api/professores/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = professores.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ erro: 'Professor não encontrado.' });

  const { nome, especialidade, registroProfissional } = req.body;
  professores[index] = { id, nome, especialidade, registroProfissional };
  res.json(professores[index]);
});

app.delete('/api/professores/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = professores.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ erro: 'Professor não encontrado.' });

  // Bloqueia exclusão se houver treinos ativos vinculados
  const possuiTreinos = treinos.some(t => t.professorId === id);
  if (possuiTreinos) {
    return res.status(400).json({ erro: 'Não é possível excluir um professor que possui treinos vinculados.' });
  }

  professores.splice(index, 1);
  res.status(204).send();
});

// ==================== CRUD TREINOS ====================
app.get('/api/treinos', (req, res) => {
  const treinosEnriquecidos = treinos.map(t => ({
    ...t,
    aluno: alunos.find(a => a.id === t.alunoId) || null,
    professor: professores.find(p => p.id === t.professorId) || null
  }));
  res.json(treinosEnriquecidos);
});

app.post('/api/treinos', (req, res) => {
  const { alunoId, professorId, frequencia, exercicios } = req.body;
  const aId = Number(alunoId);
  const pId = Number(professorId);

  if (!alunos.some(a => a.id === aId)) return res.status(400).json({ erro: 'Aluno inválido.' });
  if (!professores.some(p => p.id === pId)) return res.status(400).json({ erro: 'Professor inválido.' });
  if (!frequencia || !exercicios) return res.status(400).json({ erro: 'Frequência e exercícios são obrigatórios.' });

  const novoTreino = { id: nextTreinoId++, alunoId: aId, professorId: pId, frequencia, exercicios };
  treinos.push(novoTreino);
  res.status(201).json(novoTreino);
});

app.put('/api/treinos/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = treinos.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ erro: 'Treino não encontrado.' });

  const { alunoId, professorId, frequencia, exercicios } = req.body;
  treinos[index] = {
    id,
    alunoId: Number(alunoId),
    professorId: Number(professorId),
    frequencia,
    exercicios
  };
  res.json(treinos[index]);
});

app.delete('/api/treinos/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = treinos.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ erro: 'Treino não encontrado.' });

  treinos.splice(index, 1);
  res.status(204).send();
});

// ==================== RELATÓRIO: TREINOS POR PROFESSOR ====================
app.get('/api/relatorios/treinos-por-professor', (req, res) => {
  const relatorio = professores.map(prof => {
    const treinosDoProf = treinos
      .filter(t => t.professorId === prof.id)
      .map(t => ({
        ...t,
        aluno: alunos.find(a => a.id === t.alunoId) || { nome: 'Aluno Removido' }
      }));

    return {
      professor: prof,
      totalTreinos: treinosDoProf.length,
      treinos: treinosDoProf
    };
  });

  res.json(relatorio);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

module.exports = app;