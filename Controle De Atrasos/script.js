class ControleAtrasos {
    constructor() {
        this.horarioLimite = '07:10';
        this.dados = this.carregarDados();
        this.dataHoje = this.getDataHoje();
        this.inicializar();
    }

    inicializar() {
        this.atualizarData();
        this.definirHorarioAtual();
        this.renderizarLista();
        this.atualizarEstatisticas();
        this.bindEvents();
    }

    getDataHoje() {
        return new Date().toISOString().split('T')[0];
    }

    atualizarData() {
        document.getElementById('dataHoje').textContent = 
            new Date().toLocaleDateString('pt-BR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }).toUpperCase();
    }

    definirHorarioAtual() {
        const agora = new Date();
        document.getElementById('horarioChegada').value = 
            agora.toTimeString().slice(0, 5);
    }

    bindEvents() {
        // Formulário
        document.getElementById('formAtraso').addEventListener('submit', 
            (e) => this.registrarAtraso(e));

        // Filtros
        document.querySelectorAll('.filtro-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.aplicarFiltro(e));
        });

        // Relatório
        document.getElementById('btnRelatorio').addEventListener('click', 
            () => this.gerarRelatorio());
    }

    registrarAtraso(e) {
        e.preventDefault();
        
        const nome = document.getElementById('nomeAluno').value.trim();
        const turma = document.getElementById('turma').value;
        const horario = document.getElementById('horarioChegada').value;

        if (!nome || !turma || !horario) return;

        // Verificar se já passou do horário limite
        if (this.ehAtraso(horario)) {
            const atraso = {
                id: Date.now(),
                nome,
                turma,
                horario,
                data: this.dataHoje
            };

            // Adicionar ao array do dia atual
            if (!this.dados[this.dataHoje]) {
                this.dados[this.dataHoje] = [];
            }
            this.dados[this.dataHoje].push(atraso);

            this.salvarDados();
            this.renderizarLista();
            this.atualizarEstatisticas();

            // Limpar formulário
            this.limparFormulario();
            
            // Feedback visual
            this.mostrarSucesso('Atraso registrado com sucesso!');
        } else {
            alert('Horário informado não é considerado atraso (antes das 07:10)');
        }
    }

    ehAtraso(horario) {
        return horario > this.horarioLimite;
    }

    limparFormulario() {
        document.getElementById('formAtraso').reset();
        this.definirHorarioAtual();
    }

    renderizarLista() {
        const lista = document.getElementById('listaAtrasos');
        const atrasosHoje = this.dados[this.dataHoje] || [];
        const filtroAtivo = document.querySelector('.filtro-btn.active').dataset.filtro;

        if (atrasosHoje.length === 0) {
            lista.innerHTML = '<p class="vazia" id="listaVazia">Nenhum aluno atrasado registrado hoje.</p>';
            return;
        }

        lista.innerHTML = atrasosHoje.map(atraso => {
            if (filtroAtivo === 'turma') {
                return `
                    <div class="aluno-item turmas">
                        <div>
                            <div class="aluno-nome">${atraso.nome}</div>
                            <div class="aluno-horario">${atraso.horario}</div>
                        </div>
                        <div class="aluno-turma">${atraso.turma}</div>
                    </div>
                `;
            } else {
                return `
                    <div class="aluno-item">
                        <div class="aluno-nome">${atraso.nome}</div>
                        <div class="aluno-turma">${atraso.turma}</div>
                        <div class="aluno-horario">${atraso.horario}</div>
                        <div><i class="fas fa-check-circle" style="color: #28a745;"></i></div>
                    </div>
                `;
            }
        }).join('');
    }

    atualizarEstatisticas() {
        const total = (this.dados[this.dataHoje] || []).length;
        document.getElementById('totalAtrasos').textContent = total;
    }

    aplicarFiltro(e) {
        document.querySelectorAll('.filtro-btn').forEach(btn => 
            btn.classList.remove('active'));
        e.target.classList.add('active');
        this.renderizarLista();
    }

    gerarRelatorio() {
        const atrasosHoje = this.dados[this.dataHoje] || [];
        
        if (atrasosHoje.length === 0) {
            alert('Nenhum dado para exportar!');
            return;
        }

        // Criar CSV
        const csv = [
            ['Nome', 'Turma', 'Horário', 'Data'],
            ...atrasosHoje.map(a => [a.nome, a.turma, a.horario, a.data])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

        // Download
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `atrasos_${this.dataHoje}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    mostrarSucesso(mensagem) {
        // Toast simples
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed; top: 20px; right: 20px; background: #28a745;
            color: white; padding: 15px 25px; border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 1000;
            font-weight: 600;
        `;
        toast.textContent = mensagem;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 3000);
    }

    carregarDados() {
        try {
            const dados = localStorage.getItem('atrasosEscola');
            return dados ? JSON.parse(dados) : {};
        } catch {
            return {};
        }
    }

    salvarDados() {
        localStorage.setItem('atrasosEscola', JSON.stringify(this.dados));
    }
}

// Inicializar aplicativo
document.addEventListener('DOMContentLoaded', () => {
    new ControleAtrasos();
});