const botaoIniciar = document.getElementById("button-iniciar");
const botaoEnviar = document.getElementById("botao-enviar");
const botaoReset = document.getElementById("botao-reset");
const difFacil = document.getElementById("dif-facil");
const difMedio = document.getElementById("dif-medio");
const difDificil = document.getElementById("dif-dificil");

const divInstrucoes = document.getElementById("div-instrucoes");
const divDificuldade = document.getElementById("div-dificuldade");
const divJogo = document.getElementById("div-jogo");

const inputNumber = document.getElementById("input-number");
const mensagemSpan = document.getElementById("span-chances");
const spanSanidade = document.getElementById("span-sanidade");
const historicoChute = document.getElementById("hist-chute");

let numeroSecreto, tentativasRestantes, maxNumero, penalidadeErro;
let historico = [];
let sanidade = 100;
let jogoAtivo = false;

// Configurações extraídas do contexto do projeto [cite: 7, 8, 9]
const CONFIG = {
    FACIL: { limite: 100, tentativas: 7 },
    MEDIO: { limite: 150, tentativas: 5 },
    DIFICIL: { limite: 300, tentativas: 3 }
};

function iniciarJogo(modo) {
    const config = CONFIG[modo];
    maxNumero = config.limite;
    tentativasRestantes = config.tentativas;
    numeroSecreto = Math.floor(Math.random() * maxNumero) + 1;
    penalidadeErro = 100 / tentativasRestantes; // Cálculo de sanidade [cite: 19]

    sanidade = 100;
    historico = [];
    jogoAtivo = true;

    divDificuldade.classList.add("d-none");
    divJogo.classList.remove("d-none");

    atualizarUI(`Escolha um número entre 1 e ${maxNumero}.`);
    atualizarSanidadeUI();
}

function atualizarSanidadeUI() {
    let status = "";
    let cor = "#aaa";

    // Feedback psicológico baseado na sanidade [cite: 21, 22, 23, 24]
    if (sanidade >= 70) { status = "calmo"; cor = "#4caf50"; }
    else if (sanidade >= 40) { status = "tensão"; cor = "#ff9800"; }
    else if (sanidade >= 1) {
        status = "perigo"; cor = "#f44336";
        document.body.classList.add("tela-perigo"); // Ativa apenas pulso de cor suave
    } else {
        status = "colapso"; cor = "#ff0000";
        document.body.classList.remove("tela-perigo");
    }

    spanSanidade.innerHTML = `Sanidade: <span style="color: ${cor}">${Math.round(sanidade)}% [${status}]</span>`;
}

function atualizarUI(feedback) {
    mensagemSpan.innerText = `Chances: ${tentativasRestantes} | ${feedback}`;
    // Atualiza o histórico com o array já preenchido
    historicoChute.innerText = historico.length > 0
        ? `Histórico: ${historico.join(" - ")}`
        : "Histórico: Vazio";
}

function processarChute() {
    if (!jogoAtivo) return;
    const valorRaw = inputNumber.value.trim();
    const chute = parseInt(valorRaw);

    if (valorRaw === "" || isNaN(chute)) return;

    if (chute < 0) {
        alert("Por favor, coloque somente números positivos.");
        inputNumber.value = "";
        return;
    }

    historico.push(chute);

    if (chute === numeroSecreto) {
        jogoAtivo = false;
        atualizarUI("Acertou!");
        mensagemSpan.innerHTML = `<span style="color: #00ff00">Sobreviveu. O número era ${numeroSecreto}.</span>`;
        botaoEnviar.disabled = true;
    } else {
        tentativasRestantes--;
        sanidade = Math.max(0, sanidade - penalidadeErro);

        if (sanidade <= 0 || tentativasRestantes <= 0) {
            jogoAtivo = false;
            sanidade = 0;
            atualizarUI("Fim de jogo.");
            mensagemSpan.innerHTML = `<span style="color: #ff0000">O número era ${numeroSecreto}.</span>`;
            botaoEnviar.disabled = true;
        } else {
            // --- LÓGICA DE PROXIMIDADE ADICIONADA AQUI ---
            const distancia = Math.abs(chute - numeroSecreto);
            let dicaProximidade = "";

            // Define "perto" como uma distância menor ou igual a 10 (ajustável)
            if (distancia <= (maxNumero * 0.05)) {
                dicaProximidade = " (Está quente!)";
            }

            const feedbackBase = chute > numeroSecreto ? "Muito ALTO" : "Muito BAIXO";
            atualizarUI(feedbackBase + dicaProximidade);
            // --------------------------------------------
        }
    }

    atualizarSanidadeUI();
    inputNumber.value = "";
    inputNumber.focus();
}

// Eventos de interface
botaoIniciar.onclick = () => { divInstrucoes.classList.add("d-none"); divDificuldade.classList.remove("d-none"); };
difFacil.onclick = () => iniciarJogo('FACIL');
difMedio.onclick = () => iniciarJogo('MEDIO');
difDificil.onclick = () => iniciarJogo('DIFICIL');

botaoEnviar.onclick = processarChute;

// Reset completo conforme requisito [cite: 15]
botaoReset.onclick = () => location.reload();

inputNumber.addEventListener("keypress", (e) => {
    if (e.key === "Enter") processarChute();
});