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

function lerBody(req) {
  return new Promise((resolve) => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { resolve({}); }
    });
  });
}

function responder(res, status, dados) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (dados === null) return res.end();
  res.end(JSON.stringify(dados));
}

module.exports = async (req, res) => {
  // Libera CORS para o Front-end na Vercel e Localhost
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const path = urlObj.pathname.replace(/\/$/, '') || '/api';

  try {
    // ==================== STATUS ====================
    if (req.method === 'GET' && (path === '' || path === '/' || path === '/api')) {
      return responder(res, 200, {
        status: 'Online',
        projeto: 'Sistema de Academia API',
        rotas: ['/api/alunos', '/api/professores', '/api/treinos', '/api/relatorios/treinos-por-professor']
      });
    }

    // ==================== CRUD ALUNOS ====================
    if (path === '/api/alunos') {
      if (req.method === 'GET') return responder(res, 200, alunos);
      if (req.method === 'POST') {
        const { nome, idade, objetivo, plano } = await lerBody(req);
        if (!nome || !idade || !objetivo || !plano) {
          return responder(res, 400, { erro: 'Todos os campos de Aluno são obrigatórios.' });
        }
        const novo = { id: nextAlunoId++, nome, idade: Number(idade), objetivo, plano };
        alunos.push(novo);
        return responder(res, 201, novo);
      }
    }

    const matchAluno = path.match(/^\/api\/alunos\/(\d+)$/);
    if (matchAluno) {
      const id = Number(matchAluno[1]);
      const idx = alunos.findIndex(a => a.id === id);
      if (idx === -1) return responder(res, 404, { erro: 'Aluno não encontrado.' });

      if (req.method === 'PUT') {
        const { nome, idade, objetivo, plano } = await lerBody(req);
        alunos[idx] = { id, nome, idade: Number(idade), objetivo, plano };
        return responder(res, 200, alunos[idx]);
      }
      if (req.method === 'DELETE') {
        treinos = treinos.filter(t => t.alunoId !== id);
        alunos.splice(idx, 1);
        return responder(res, 204, null);
      }
    }

    // ==================== CRUD PROFESSORES ====================
    if (path === '/api/professores') {
      if (req.method === 'GET') return responder(res, 200, professores);
      if (req.method === 'POST') {
        const { nome, especialidade, registroProfissional } = await lerBody(req);
        if (!nome || !especialidade || !registroProfissional) {
          return responder(res, 400, { erro: 'Todos os campos de Professor são obrigatórios.' });
        }
        if (professores.some(p => p.registroProfissional.toLowerCase() === registroProfissional.toLowerCase())) {
          return responder(res, 409, { erro: 'Registro profissional (CREF) já cadastrado.' });
        }
        const novo = { id: nextProfessorId++, nome, especialidade, registroProfissional };
        professores.push(novo);
        return responder(res, 201, novo);
      }
    }

    const matchProf = path.match(/^\/api\/professores\/(\d+)$/);
    if (matchProf) {
      const id = Number(matchProf[1]);
      const idx = professores.findIndex(p => p.id === id);
      if (idx === -1) return responder(res, 404, { erro: 'Professor não encontrado.' });

      if (req.method === 'PUT') {
        const { nome, especialidade, registroProfissional } = await lerBody(req);
        professores[idx] = { id, nome, especialidade, registroProfissional };
        return responder(res, 200, professores[idx]);
      }
      if (req.method === 'DELETE') {
        if (treinos.some(t => t.professorId === id)) {
          return responder(res, 400, { erro: 'Não é possível excluir um professor com treinos vinculados.' });
        }
        professores.splice(idx, 1);
        return responder(res, 204, null);
      }
    }

    // ==================== CRUD TREINOS ====================
    if (path === '/api/treinos') {
      if (req.method === 'GET') {
        const enriquecidos = treinos.map(t => ({
          ...t,
          aluno: alunos.find(a => a.id === t.alunoId) || null,
          professor: professores.find(p => p.id === t.professorId) || null
        }));
        return responder(res, 200, enriquecidos);
      }
      if (req.method === 'POST') {
        const { alunoId, professorId, frequencia, exercicios } = await lerBody(req);
        const aId = Number(alunoId);
        const pId = Number(professorId);
        if (!alunos.some(a => a.id === aId)) return responder(res, 400, { erro: 'Aluno inválido.' });
        if (!professores.some(p => p.id === pId)) return responder(res, 400, { erro: 'Professor inválido.' });
        if (!frequencia || !exercicios) return responder(res, 400, { erro: 'Frequência e exercícios são obrigatórios.' });

        const novo = { id: nextTreinoId++, alunoId: aId, professorId: pId, frequencia, exercicios };
        treinos.push(novo);
        return responder(res, 201, novo);
      }
    }

    const matchTreino = path.match(/^\/api\/treinos\/(\d+)$/);
    if (matchTreino) {
      const id = Number(matchTreino[1]);
      const idx = treinos.findIndex(t => t.id === id);
      if (idx === -1) return responder(res, 404, { erro: 'Treino não encontrado.' });

      if (req.method === 'PUT') {
        const { alunoId, professorId, frequencia, exercicios } = await lerBody(req);
        treinos[idx] = { id, alunoId: Number(alunoId), professorId: Number(professorId), frequencia, exercicios };
        return responder(res, 200, treinos[idx]);
      }
      if (req.method === 'DELETE') {
        treinos.splice(idx, 1);
        return responder(res, 204, null);
      }
    }

    // ==================== RELATÓRIO ====================
    if (req.method === 'GET' && path === '/api/relatorios/treinos-por-professor') {
      const relatorio = professores.map(prof => {
        const treinosDoProf = treinos
          .filter(t => t.professorId === prof.id)
          .map(t => ({
            ...t,
            aluno: alunos.find(a => a.id === t.alunoId) || { nome: 'Aluno Removido' }
          }));
        return { professor: prof, totalTreinos: treinosDoProf.length, treinos: treinosDoProf };
      });
      return responder(res, 200, relatorio);
    }

    return responder(res, 404, { erro: 'Rota não encontrada: ' + path });
  } catch (err) {
    return responder(res, 500, { erro: 'Erro interno na API', detalhe: err.message });
  }
};
