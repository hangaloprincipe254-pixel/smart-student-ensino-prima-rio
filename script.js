/* =========================================================
/* =========================================================
   SMART STUDENT · ENSINO PRIMÁRIO (js/script.js)
========================================================= */

const STORAGE_KEY = 'smart_student_primario_v2';

const DISCIPLINAS = [
    'Língua Portuguesa',
    'Matemática',
    'Estudo do Meio',
    'Expressões'
];

const DADOS_INICIAIS = {
    alunos: [
        { id: 1, numero: '01', nome: 'Ana Beatriz Silva', disciplina: 'Língua Portuguesa' },
        { id: 2, numero: '02', nome: 'Carlos Eduardo Mendes', disciplina: 'Língua Portuguesa' },
        { id: 3, numero: '03', nome: 'João Pedro Alves', disciplina: 'Matemática' },
        { id: 4, numero: '04', nome: 'Sofia Rodrigues', disciplina: 'Matemática' },
        { id: 5, numero: '05', nome: 'Lucas Martins', disciplina: 'Estudo do Meio' },
        { id: 6, numero: '06', nome: 'Helena Sousa', disciplina: 'Expressões' }
    ],
    aulas: []
};

/* ---------------- ESTADO E ARMAZENAMENTO ---------------- */
function carregarEstado() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            salvarEstado(DADOS_INICIAIS);
            return structuredClone(DADOS_INICIAIS);
        }
        const parsed = JSON.parse(raw);
        return {
            alunos: Array.isArray(parsed.alunos) ? parsed.alunos : [...DADOS_INICIAIS.alunos],
            aulas: Array.isArray(parsed.aulas) ? parsed.aulas : []
        };
    } catch {
        return structuredClone(DADOS_INICIAIS);
    }
}

function salvarEstado(estado) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
}

function doisDigitos(n) {
    const num = Number(n);
    if (!Number.isFinite(num) || num < 0) return '00';
    return String(Math.floor(num)).padStart(2, '0');
}

function escapar(valor) {
    const el = document.createElement('span');
    el.textContent = valor == null ? '' : String(valor);
    return el.innerHTML;
}

/* ---------------- INICIALIZAÇÃO POR PÁGINA ---------------- */
document.addEventListener('DOMContentLoaded', () => {
    configurarAtalhosPainel();

    if (document.querySelector('.pagina-turmas')) montarDisciplinas();
    if (document.querySelector('.pagina-presencas')) montarPresencas();
    if (document.querySelector('.pagina-relatorios')) montarRelatorios();
});

function configurarAtalhosPainel() {
    document.querySelectorAll('.turmas-resumo .turma-item[data-disciplina]').forEach(card => {
        const disciplina = card.getAttribute('data-disciplina');
        card.addEventListener('click', () => {
            window.location.href = `presencas.html?disciplina=${encodeURIComponent(disciplina)}`;
        });
    });
}

/* ---------------- 1. DISCIPLINAS ---------------- */
function montarDisciplinas() {
    const estado = carregarEstado();

    const inputNome = document.getElementById('nome-aluno');
    const inputNumero = document.getElementById('numero-aluno');
    const selectDisciplina = document.getElementById('turma-aluno');
    const btnCadastrar = document.querySelector('.botao-cadastrar-aluno');

    const inputPesquisa = document.getElementById('pesquisar-aluno');
    const selectFiltro = document.getElementById('filtro-turma');
    const listaEl = document.querySelector('.lista-alunos');
    const btnIrCadastro = document.querySelector('.adicionar-aluno');

    function desenharLista() {
        if (!listaEl) return;
        listaEl.querySelectorAll('.aluno-registo').forEach(row => row.remove());

        const termo = (inputPesquisa?.value || '').trim().toLowerCase();
        const filtroDisc = (selectFiltro?.value || '').trim();

        const filtrados = estado.alunos.filter(aluno => {
            const passaDisciplina = !filtroDisc || aluno.disciplina === filtroDisc;
            const passaBusca = !termo ||
                aluno.nome.toLowerCase().includes(termo) ||
                String(aluno.numero).toLowerCase().includes(termo) ||
                aluno.disciplina.toLowerCase().includes(termo);
            return passaDisciplina && passaBusca;
        });

        if (filtrados.length === 0) {
            const vazio = document.createElement('div');
            vazio.className = 'aluno-registo';
            vazio.innerHTML = `<span>—</span><strong>Nenhum aluno encontrado.</strong><span>—</span>`;
            listaEl.appendChild(vazio);
            return;
        }

        filtrados.forEach(aluno => {
            const row = document.createElement('div');
            row.className = 'aluno-registo';
            row.innerHTML = `
                <span>${escapar(aluno.numero)}</span>
                <strong title="Dê 2 cliques para remover" style="cursor:pointer;">${escapar(aluno.nome)}</strong>
                <span>${escapar(aluno.disciplina)}</span>
            `;

            row.querySelector('strong').addEventListener('dblclick', () => {
                if (!confirm(`Remover "${aluno.nome}" de ${aluno.disciplina}?`)) return;
                estado.alunos = estado.alunos.filter(a => a.id !== aluno.id);
                salvarEstado(estado);
                desenharLista();
            });

            listaEl.appendChild(row);
        });
    }

    btnCadastrar?.addEventListener('click', () => {
        const nome = (inputNome?.value || '').trim();
        const numeroDigitado = (inputNumero?.value || '').trim();
        const disciplina = (selectDisciplina?.value || '').trim();

        if (!nome || !disciplina) {
            alert('Preencha pelo menos o nome do aluno e a disciplina.');
            return;
        }

        const proximo = String(estado.alunos.filter(a => a.disciplina === disciplina).length + 1).padStart(2, '0');
        estado.alunos.push({
            id: Date.now() + Math.floor(Math.random() * 100),
            numero: numeroDigitado || proximo,
            nome,
            disciplina
        });
        salvarEstado(estado);

        if (inputNome) inputNome.value = '';
        if (inputNumero) inputNumero.value = '';
        if (selectDisciplina) selectDisciplina.value = '';
        if (selectFiltro && selectFiltro.value && selectFiltro.value !== disciplina) {
            selectFiltro.value = '';
        }

        desenharLista();
    });

    inputPesquisa?.addEventListener('input', desenharLista);
    selectFiltro?.addEventListener('change', desenharLista);

    document.querySelectorAll('.turma-card[data-disciplina]').forEach(card => {
        card.addEventListener('click', e => {
            e.preventDefault();
            if (selectFiltro) {
                selectFiltro.value = card.getAttribute('data-disciplina');
                desenharLista();
            }
            document.getElementById('alunos')?.scrollIntoView({ behavior: 'smooth' });
        });
    });

    btnIrCadastro?.addEventListener('click', () => {
        if (selectDisciplina && selectFiltro?.value) {
            selectDisciplina.value = selectFiltro.value;
        }
        document.querySelector('.formulario-aluno')?.scrollIntoView({ behavior: 'smooth' });
        inputNome?.focus();
    });

    desenharLista();
}

/* ---------------- 2. PRESENÇAS ---------------- */
function montarPresencas() {
    const estado = carregarEstado();

    const selectDisciplina = document.getElementById('turma');
    const selectTrimestre = document.getElementById('trimestre');
    const inputData = document.getElementById('data');
    const selectPeriodo = document.getElementById('periodo');
    const secaoLista = document.querySelector('.lista-presencas');
    const resumoEl = document.querySelector('.resumo-presencas');
    const contadorEl = document.querySelector('.contador-alunos strong');
    const btnGuardar = document.querySelector('.guardar-presencas');

    if (inputData && !inputData.value) {
        inputData.value = new Date().toISOString().slice(0, 10);
    }

    let alunosVisiveis = [];
    let marcas = {}; // { [alunoId]: 'V' | 'F' }

    function atualizarContadores() {
        const valores = Object.values(marcas);
        const presentes = valores.filter(v => v === 'V').length;
        const faltas = valores.filter(v => v === 'F').length;
        const campos = document.querySelectorAll('.resumo-item strong');
        if (campos.length >= 3) {
            campos[0].textContent = doisDigitos(presentes);
            campos[1].textContent = doisDigitos(faltas);
            campos[2].textContent = doisDigitos(presentes + faltas);
        }
    }

    function desenharChamada() {
        if (!secaoLista || !resumoEl || !selectDisciplina) return;
        secaoLista.querySelectorAll('.aluno-linha').forEach(el => el.remove());
        marcas = {};

        const disciplina = (selectDisciplina.value || '').trim();
        alunosVisiveis = disciplina
            ? estado.alunos.filter(a => a.disciplina === disciplina)
            : [];

        if (contadorEl) contadorEl.textContent = doisDigitos(alunosVisiveis.length);

        if (!disciplina) {
            const aviso = document.createElement('div');
            aviso.className = 'aluno-linha';
            aviso.innerHTML = `<span>—</span><div class="aluno-info"><strong>Selecione uma disciplina</strong><small>Os alunos aparecerão aqui</small></div><span></span>`;
            secaoLista.insertBefore(aviso, resumoEl);
            atualizarContadores();
            return;
        }

        if (alunosVisiveis.length === 0) {
            const aviso = document.createElement('div');
            aviso.className = 'aluno-linha';
            aviso.innerHTML = `<span>—</span><div class="aluno-info"><strong>Sem alunos em ${escapar(disciplina)}</strong><small>Cadastre alunos na aba Disciplinas</small></div><span></span>`;
            secaoLista.insertBefore(aviso, resumoEl);
            atualizarContadores();
            return;
        }

        alunosVisiveis.forEach((aluno, i) => {
            const linha = document.createElement('div');
            linha.className = 'aluno-linha';
            linha.innerHTML = `
                <span class="numero-aluno">${escapar(aluno.numero || String(i + 1).padStart(2, '0'))}</span>
                <div class="aluno-info">
                    <strong>${escapar(aluno.nome)}</strong>
                    <small>${escapar(aluno.disciplina)}</small>
                </div>
                <div class="marcacao">
                    <button type="button" class="btn-presente">V</button>
                    <button type="button" class="btn-falta">F</button>
                </div>
            `;

            const btnV = linha.querySelector('.btn-presente');
            const btnF = linha.querySelector('.btn-falta');

            const marcar = tipo => {
                marcas[aluno.id] = tipo;
                btnV.style.opacity = tipo === 'V' ? '1' : '0.45';
                btnF.style.opacity = tipo === 'F' ? '1' : '0.45';
                btnV.style.outline = tipo === 'V' ? '2px solid #67947B' : 'none';
                btnF.style.outline = tipo === 'F' ? '2px solid #B27F99' : 'none';
                atualizarContadores();
            };

            btnV.addEventListener('click', () => marcar('V'));
            btnF.addEventListener('click', () => marcar('F'));

            secaoLista.insertBefore(linha, resumoEl);
        });

        atualizarContadores();
    }

    btnGuardar?.addEventListener('click', () => {
        const disciplina = (selectDisciplina?.value || '').trim();
        const trimestre = (selectTrimestre?.value || '').trim();
        const data = (inputData?.value || '').trim();
        const periodo = (selectPeriodo?.value || '').trim();

        if (!disciplina || !trimestre || !data || !periodo) {
            alert('Preencha disciplina, trimestre, data e período.');
            return;
        }
        if (alunosVisiveis.length === 0) {
            alert('Não há alunos para guardar.');
            return;
        }
        if (alunosVisiveis.some(a => !marcas[a.id])) {
            alert('Marque V ou F para todos os alunos.');
            return;
        }

        estado.aulas.push({
            id: Date.now(),
            disciplina,
            trimestre,
            data,
            periodo,
            presencas: alunosVisiveis.map(a => ({
                alunoId: a.id,
                nome: a.nome,
                estado: marcas[a.id]
            }))
        });
        salvarEstado(estado);
        alert('Presenças guardadas.');
        desenharChamada();
    });

    selectDisciplina?.addEventListener('change', desenharChamada);

    const paramDisciplina = new URLSearchParams(window.location.search).get('disciplina');
    if (paramDisciplina && selectDisciplina && DISCIPLINAS.includes(paramDisciplina)) {
        selectDisciplina.value = paramDisciplina;
    }

    desenharChamada();
}

/* ---------------- 3. RELATÓRIOS GERAIS ---------------- */
function montarRelatorios() {
    const estado = carregarEstado();
    const filtroDisciplina = document.getElementById('relatorio-turma');
    const filtroTrimestre = document.getElementById('relatorio-trimestre');

    function atualizar() {
        const disc = (filtroDisciplina?.value || '').trim();
        const trim = (filtroTrimestre?.value || '').trim();

        const alunos = disc ? estado.alunos.filter(a => a.disciplina === disc) : estado.alunos;
        const aulas = estado.aulas.filter(a =>
            (!disc || a.disciplina === disc) &&
            (!trim || a.trimestre === trim)
        );

        let presencas = 0;
        let faltas = 0;
        aulas.forEach(aula => {
            aula.presencas.forEach(p => {
                if (p.estado === 'V') presencas++;
                else if (p.estado === 'F') faltas++;
            });
        });

        const total = presencas + faltas;
        const taxa = total > 0 ? Math.round((presencas / total) * 100) : 0;

        const cards = document.querySelectorAll('.indicadores-relatorios .indicador-card h3');
        if (cards.length >= 4) {
            cards[0].textContent = doisDigitos(alunos.length);
            cards[1].textContent = doisDigitos(aulas.length);
            cards[2].textContent = doisDigitos(presencas);
            cards[3].textContent = doisDigitos(faltas);
        }

        const percEl = document.querySelector('.percentagem-assiduidade');
        const barraEl = document.querySelector('.progresso-assiduidade');
        if (percEl) percEl.textContent = `${doisDigitos(taxa)}%`;
        if (barraEl) barraEl.style.width = `${taxa}%`;

        document.querySelectorAll('.resumo-turma-relatorio .relatorio-turma-linha').forEach(linha => {
            const nomeDisc = linha.getAttribute('data-disciplina') || linha.querySelector('strong')?.textContent.trim();
            if (!nomeDisc) return;

            let pDisc = 0;
            let fDisc = 0;
            estado.aulas
                .filter(a => a.disciplina === nomeDisc && (!trim || a.trimestre === trim))
                .forEach(a => a.presencas.forEach(p => {
                    if (p.estado === 'V') pDisc++;
                    else if (p.estado === 'F') fDisc++;
                }));

            const totDisc = pDisc + fDisc;
            const percDisc = totDisc > 0 ? Math.round((pDisc / totDisc) * 100) : 0;

            const spans = linha.querySelectorAll('span');
            if (spans[1]) spans[1].textContent = `Presenças: ${doisDigitos(pDisc)}`;
            if (spans[2]) spans[2].textContent = `Faltas: ${doisDigitos(fDisc)}`;

            const ultimoStrong = linha.querySelector('strong:last-child');
            if (ultimoStrong) ultimoStrong.textContent = `${doisDigitos(percDisc)}%`;
        });

        const histSecao = document.querySelector('.historico-relatorios');
        if (!histSecao) return;
        const vazioBox = histSecao.querySelector('.historico-vazio');
        histSecao.querySelectorAll('.historico-item-dinamico').forEach(el => el.remove());

        if (aulas.length === 0) {
            if (vazioBox) vazioBox.style.display = 'block';
            return;
        }

        if (vazioBox) vazioBox.style.display = 'none';
        [...aulas].reverse().forEach(aula => {
            const pQtd = aula.presencas.filter(p => p.estado === 'V').length;
            const fQtd = aula.presencas.filter(p => p.estado === 'F').length;
            const totQtd = pQtd + fQtd;
            const percAula = totQtd > 0 ? Math.round((pQtd / totQtd) * 100) : 0;

            const item = document.createElement('div');
            item.className = 'relatorio-turma-linha historico-item-dinamico';
            item.innerHTML = `
                <div class="relatorio-turma-nome"><strong>${escapar(aula.disciplina)}</strong></div>
                <span>${escapar(aula.data)} · ${escapar(aula.periodo)} (${escapar(aula.trimestre)})</span>
                <span>V: ${doisDigitos(pQtd)} | F: ${doisDigitos(fQtd)}</span>
                <strong>${doisDigitos(percAula)}%</strong>
            `;
            histSecao.appendChild(item);
        });
    }

    filtroDisciplina?.addEventListener('change', atualizar);
    filtroTrimestre?.addEventListener('change', atualizar);
    atualizar();
}

/* ---------------- 4. RELATÓRIOS INDIVIDUAIS ---------------- */
function abrirTurmaIndividual(disciplina) {
    const estado = carregarEstado();
    const secaoAlunos = document.getElementById('alunos-turma-individual');
    const secaoFicha = document.getElementById('ficha-academica-individual');
    if (!secaoAlunos) return;

    if (secaoFicha) {
        secaoFicha.style.display = 'none';
        secaoFicha.innerHTML = '';
    }
    secaoAlunos.style.display = 'block';

    const alunos = estado.alunos.filter(a => a.disciplina === disciplina);
    if (alunos.length === 0) {
        secaoAlunos.innerHTML = `<p class="mensagem-sem-alunos">Nenhum aluno em ${escapar(disciplina)}.</p>`;
        return;
    }

    secaoAlunos.innerHTML = `
        <div class="cabecalho-lista-alunos">
            <h3>${escapar(disciplina)}</h3>
            <p style="color:#a5a5b5; font-size:13px; margin-top:5px;">Clique num aluno para ver a ficha.</p>
        </div>
        <div class="lista-alunos-individual">
            ${alunos.map(a => `
                <div class="aluno-card-individual" style="cursor:pointer;" onclick="abrirFichaIndividual(${a.id})">
                    <div class="aluno-avatar-individual">${escapar(a.nome.charAt(0).toUpperCase())}</div>
                    <div class="dados-aluno-individual">
                        <h3>${escapar(a.nome)}</h3>
                        <p>N.º ${escapar(a.numero)} · ${escapar(a.disciplina)}</p>
                    </div>
                    <span class="seta">→</span>
                </div>
            `).join('')}
        </div>
    `;
    secaoAlunos.scrollIntoView({ behavior: 'smooth' });
}

function abrirFichaIndividual(alunoId) {
    const estado = carregarEstado();
    const secaoFicha = document.getElementById('ficha-academica-individual');
    const aluno = estado.alunos.find(a => a.id === alunoId);
    if (!secaoFicha || !aluno) return;

    secaoFicha.style.display = 'block';

    let presencas = 0;
    let faltas = 0;
    let linhasHtml = '';

    [...estado.aulas]
        .filter(a => a.disciplina === aluno.disciplina)
        .reverse()
        .forEach(aula => {
            const reg = aula.presencas.find(p => p.alunoId === aluno.id);
            if (!reg) return;
            const presente = reg.estado === 'V';
            if (presente) presencas++;
            else faltas++;

            linhasHtml += `
                <div class="linha-historico-individual">
                    <div>
                        <strong>${escapar(aula.data)} · ${escapar(aula.periodo)}</strong>
                        <p>${escapar(aula.trimestre)}</p>
                    </div>
                    <span class="${presente ? 'estado-presente' : 'estado-falta'}">
                        ${presente ? 'Presente (V)' : 'Falta (F)'}
                    </span>
                </div>
            `;
        });

    const total = presencas + faltas;
    const assiduidade = total > 0 ? Math.round((presencas / total) * 100) : 0;

    secaoFicha.innerHTML = `
        <div class="ficha-aluno-individual">
            <div class="ficha-cabecalho">
                <div class="ficha-avatar">${escapar(aluno.nome.charAt(0).toUpperCase())}</div>
                <div>
                    <span class="etiqueta-individual">FICHA INDIVIDUAL</span>
                    <h2>${escapar(aluno.nome)}</h2>
                    <p>${escapar(aluno.disciplina)} · N.º ${escapar(aluno.numero)}</p>
                </div>
            </div>

            <div class="ficha-indicadores">
                <div class="indicador-individual"><span>Aulas</span><h3>${doisDigitos(total)}</h3></div>
                <div class="indicador-individual"><span>Presenças</span><h3>${doisDigitos(presencas)}</h3></div>
                <div class="indicador-individual"><span>Faltas</span><h3>${doisDigitos(faltas)}</h3></div>
                <div class="indicador-individual"><span>Assiduidade</span><h3>${doisDigitos(assiduidade)}%</h3></div>
            </div>

            <div class="historico-individual">
                <h3>Histórico</h3>
                <div id="lista-historico-individual">
                    ${linhasHtml || '<p>Sem registos para este aluno.</p>'}
                </div>
            </div>
        </div>
    `;
    secaoFicha.scrollIntoView({ behavior: 'smooth' });
}

/* ---------------- SERVICE WORKER (PWA) ---------------- */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => {
            console.error('Erro ao registar Service Worker:', err);
        });
    });
}
