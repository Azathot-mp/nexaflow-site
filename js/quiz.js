// =========================================================
// NexaFlow Quiz - Lógica completa de diagnóstico e captura
// =========================================================

// ⚠️ ALTERE AQUI quando fizer deploy no Render:
// Ex: const API_URL = 'https://nexaflow-api.onrender.com';
const API_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:5000'
    : 'https://nexaflow-api.onrender.com'; // <- cole a URL do Render aqui


const TOTAL_STEPS = 10;
let currentStep = 1;
let answers = {};

// Inicia o quiz
function startQuiz() {
    document.getElementById('screen-welcome').classList.remove('active');
    const quizScreen = document.getElementById('screen-quiz');
    quizScreen.style.display = 'flex';
    quizScreen.classList.add('active');
    showStep(1);
}

// Mostra um step específico
function showStep(step) {
    document.querySelectorAll('.quiz-step').forEach(s => s.classList.remove('active'));
    const target = document.querySelector(`.quiz-step[data-step="${step}"]`);
    if (target) target.classList.add('active');
    updateProgress(step);
}

// Atualiza a barra de progresso
function updateProgress(step) {
    const pct = ((step - 1) / TOTAL_STEPS) * 100;
    document.getElementById('quiz-progress').style.width = pct + '%';
    document.getElementById('quiz-step-label').textContent = `Passo ${step} de ${TOTAL_STEPS}`;
}

// Avança para o próximo step
function nextStep() {
    collectCurrentAnswers();
    if (currentStep < TOTAL_STEPS) {
        currentStep++;
        showStep(currentStep);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Coleta as respostas do step atual
function collectCurrentAnswers() {
    const step = document.querySelector(`.quiz-step[data-step="${currentStep}"]`);
    if (!step) return;

    // Seleção única (option-cards sem .multi-select)
    const container = step.querySelector('.options-grid');
    if (container && !container.classList.contains('multi-select')) {
        const selected = container.querySelector('.option-card.selected');
        if (selected) {
            answers[selected.dataset.field] = selected.dataset.value;
        }
    }

    // Multi-select
    if (container && container.classList.contains('multi-select')) {
        const selecteds = container.querySelectorAll('.option-card.selected');
        const field = selecteds.length > 0 ? selecteds[0].dataset.field : 'dores';
        answers[field] = Array.from(selecteds).map(s => s.dataset.value).join(' | ');
    }

    // Textareas
    step.querySelectorAll('.quiz-textarea').forEach(ta => {
        if (ta.dataset.field && ta.value.trim()) {
            answers[ta.dataset.field] = ta.value.trim();
        }
    });

    // Inputs de texto
    step.querySelectorAll('.quiz-input').forEach(input => {
        if (input.dataset.field && input.value.trim()) {
            answers[input.dataset.field] = input.value.trim();
        }
    });
}

// Submete o quiz ao servidor e/ou localStorage
async function submitQuiz() {
    collectCurrentAnswers();

    // Validação dos campos de contato
    const required = ['nome', 'email', 'whatsapp'];
    for (const field of required) {
        if (!answers[field]) {
            alert(`Por favor, preencha o campo "${field}" para continuar.`);
            return;
        }
    }

    // Adiciona timestamp e fonte
    answers['timestamp'] = new Date().toISOString();
    answers['origem'] = 'Quiz NexaFlow';
    answers['score'] = calcularScore();

    // 1. Salva no LocalStorage (garante mesmo sem servidor)
    const allLeads = JSON.parse(localStorage.getItem('nexaflow_leads') || '[]');
    allLeads.push(answers);
    localStorage.setItem('nexaflow_leads', JSON.stringify(allLeads));

    // 2. Tenta enviar ao servidor Flask local (porta 5000)
    try {
        await fetch(`${API_URL}/api/lead`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(answers)
        });
    } catch (e) {
        // Servidor offline é OK — dados já estão no localStorage
        console.log('Servidor offline. Dados salvos localmente.');
    }

    // 3. Mostra tela de conclusão
    document.getElementById('screen-quiz').classList.remove('active');
    document.getElementById('screen-quiz').style.display = 'none';
    const doneSc = document.getElementById('screen-done');
    doneSc.style.display = 'flex';
    doneSc.classList.add('active');
}

// Calcula um score de qualificação do lead (0-100)
function calcularScore() {
    let score = 0;

    const faturamentoMap = {
        'Até R$ 30 mil': 10,
        'R$ 30k a R$ 100k': 30,
        'R$ 100k a R$ 500k': 60,
        'Acima de R$ 500k': 90
    };
    score += faturamentoMap[answers.faturamento] || 0;

    const equipeMap = {
        'Só eu mesmo': 5,
        '2 a 5 pessoas': 15,
        '6 a 15 pessoas': 30,
        'Mais de 15': 50
    };
    score += (equipeMap[answers.equipe_comercial] || 0) * 0.4;

    // Dores: mais dores selecionadas = mais urgência
    const doresCount = (answers.dores || '').split(' | ').filter(Boolean).length;
    score += doresCount * 5;

    return Math.min(Math.round(score), 100);
}

// =========================================================
// Lógica de clique das option-cards (seleção única e multi)
// =========================================================
document.addEventListener('DOMContentLoaded', () => {

    // Seleção única
    document.querySelectorAll('.options-grid:not(.multi-select) .option-card').forEach(card => {
        card.addEventListener('click', () => {
            const grid = card.closest('.options-grid');
            grid.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            // Mostrar input "outro" se existir
            if (card.dataset.value === 'Outro') {
                const comp = document.getElementById('setor-outro');
                if (comp) comp.style.display = 'block';
            }
        });
    });

    // Multi-select
    document.querySelectorAll('.options-grid.multi-select .option-card').forEach(card => {
        card.addEventListener('click', () => {
            card.classList.toggle('selected');
        });
    });
});
