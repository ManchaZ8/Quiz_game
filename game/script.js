//Definição do canvas
const canvas = document.getElementById("quizCanvas");
const ctx = canvas.getContext("2d");
canvas.style.animation = "fadeInUp 1.5s ease forwards";
//
class Quiz {
  constructor(phases) {
    //definindo propriedades que serão usadas no script
    this.phases = phases;
    this.currentPhaseIndex = 0;
    this.current = 0;
    this.score = 0;
    this.errors = 0;
    this.startTime = Date.now();
    this.timer = null;
    this.questionAnswered = false;
    this.loadPhase();
  }
  //
  renderQuestion() {
    clearInterval(this.timer);
    this.questionAnswered = false;
    //
    const q = this.questions[this.current];
    if (!q) {
      this.currentPhaseIndex++;
      if (this.currentPhaseIndex < this.phases.length) {
        this.loadPhase();
      } else {
        return this.showResults();
      }
      return;
    }
    //
    this.fadeCanvas(() => {
      this.drawQuestion(q);
      this.startTimer(q.timeLimit || 10000); // padrão: 10s se não especificado
    });
  }
  //Carrega os dados da fase atual (perguntas, tempo).
  //Mostra o nome da fase e depois desenha a primeira pergunta.
  loadPhase() {
    this.currentPhase = this.phases[this.currentPhaseIndex];
    this.questions = this.currentPhase.questions;
    this.timePerQuestion = this.currentPhase.timeLimit;
    this.current = 0;
    //
    this.showPhaseTransition(() => {
      this.renderQuestion();
    });
  }
  //Limpa o canvas, exibe o nome da fase, e espera 2 segundos antes de continuar.
  showPhaseTransition(callback) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "50px 'Pixelify Sans'";
    ctx.fillStyle = "#00FF99";
    ctx.fillText(this.currentPhase.name, 150, 300);

    setTimeout(callback, 2000); // Espera 2s antes de continuar
  }
  //
  drawQuestion(q) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "36px 'Pixelify Sans', sans-serif";
    ctx.fillStyle = "#00FF99";
    ctx.fillText(`Pergunta ${this.current + 1}`, 30, 50);
    ctx.fillStyle = "#FFFFFF";
    this.wrapText(q.question, 30, 100, 820, 32);
    //
    q.options.forEach((opt, i) => {
      const y = 300 + i * 60;
      ctx.fillStyle = "#9C27B0";
      ctx.fillRect(25, y - 40, 820, 50);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`${String.fromCharCode(97 + i)}) ${opt}`, 40, y);
    });
    //
    canvas.onclick = (e) => this.checkClick(e, q);
  }
  //
  checkClick(e, q) {
    //Impede múltiplos cliques.
    //Calcula qual alternativa foi clicada com base na posição y.
    if (this.questionAnswered) return;
    const y = e.offsetY;
    const idx = Math.floor((y - 260) / 60);

    // Proteção contra cliques fora das alternativas
    if (idx < 0 || idx >= q.options.length) {
      return; // ignora o clique
    }
    this.questionAnswered = true;
    clearInterval(this.timer);
    canvas.onclick = null;
    //Verifica se a resposta está certa e atualiza score/erros.
    //Avança para próxima pergunta após 300ms.
    const isCorrect = q.correct === idx;
    if (isCorrect) this.score++;
    else this.errors++;
    this.current++;
    setTimeout(() => this.renderQuestion(), 300);
  }
  //Conta o tempo decorrido.
  //Atualiza a barra e o texto do tempo.
  startTimer(time) {
    this.remainingTime = time;
    this.timerStart = Date.now();
    //
    this.timer = setInterval(() => {
      const elapsed = Date.now() - this.timerStart;
      this.remainingTime = Math.max(0, time - elapsed);
      //
      this.renderQuestionUI(); // chama atualização do timer na tela
      //Se tempo acabar sem resposta → conta como erro e avança.
      if (this.remainingTime <= 0) {
        clearInterval(this.timer);
        if (!this.questionAnswered) {
          this.errors++;
          this.questionAnswered = true;
          this.current++;
          this.renderQuestion();
        }
      }
    }, 100);
  }
  //Cancela o timer anterior.
  //Se a pergunta não existe mais, avança a fase ou termina o jogo.
  renderQuestionUI() {
    const q = this.questions[this.current];
    if (!q) return;
    //
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Pergunta
    ctx.font = "50px 'Pixelify Sans', sans-serif";
    ctx.fillStyle = "#00FF99";
    ctx.fillText(`Pergunta ${this.current + 1}`, 30, 50);
    //
    ctx.fillStyle = "#FFFFFF";
    this.wrapText(q.question, 30, 100, 820, 32);
    // Alternativas
    q.options.forEach((opt, i) => {
      const y = 300 + i * 60;
      ctx.fillStyle = "#9C27B0";
      ctx.fillRect(25, y - 40, 820, 50);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`${String.fromCharCode(97 + i)}) ${opt}`, 40, y);
    });
    // Timer numérico
    const seconds = (this.remainingTime / 1000).toFixed(1);
    ctx.fillStyle = "#FFEB3B";
    ctx.font = "36px 'Pixelify Sans'";
    ctx.fillText(`Tempo restante: ${seconds}s`, 500, 50);
    // Barra de tempo
    const full = q.timeLimit || 10000;
    const pct = this.remainingTime / full;
    ctx.fillStyle = "#555";
    ctx.fillRect(30, 560, 840, 20); // fundo da barra
    ctx.fillStyle = pct > 0.25 ? "#00FF99" : "#FF3333"; // alerta se restando pouco
    ctx.fillRect(30, 560, 840 * pct, 20); // parte cheia
  }
  //Exibe a tela final com acertos, erros e tempo total de jogo.
  showResults() {
    const total = ((Date.now() - this.startTime) / 1000).toFixed(1);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "32px 'Pixelify Sans'";
    ctx.fillStyle = "#00FF99";
    ctx.fillText("Fim do Jogo!", 340, 100);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(`Acertos: ${this.score}`, 340, 180);
    ctx.fillText(`Erros: ${this.errors}`, 340, 230);
    ctx.fillText(`Tempo total: ${total}s`, 340, 280);
    //
    canvas.onclick = null;
  }
  //
  fadeCanvas(callback) {
    canvas.style.opacity = 0;
    setTimeout(() => {
      callback();
      canvas.style.animation = "fadeInUp 1.5s ease forwards";
      canvas.style.opacity = 1;
    }, 300);
  }
  //
  wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    for (let i = 0; i < words.length; i++) {
      let testLine = line + words[i] + " ";
      let testWidth = ctx.measureText(testLine).width;
      if (testWidth > maxWidth && i > 0) {
        ctx.fillText(line, x, y);
        line = words[i] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  }
}
//Perguntas como array
const phases = [
  {
    name: "🎮 FASE 1: Clássicos Famosos",
    questions: [
      {
        question: "Qual é o nome do encanador famoso da Nintendo?",
        options: ["Luigi", "Wario", "Mario", "Yoshi"],
        correct: 2,
        timeLimit: 20000,
      },
      {
        question: "Em que jogo você coleta argolas douradas?",
        options: [
          "Crash Bandicoot",
          "Sonic the Hedgehog",
          "Mega Man",
          "Pac-Man",
        ],
        correct: 1,
        timeLimit: 20000,
      },
      {
        question: "Em Tetris, o que você deve fazer para ganhar pontos?",
        options: [
          "Acertar inimigos",
          "Formar linhas horizontais completas",
          "Coletar moedas",
          "Correr até o fim da fase",
        ],
        correct: 1,
        timeLimit: 20000,
      },
      {
        question: "Qual é o nome do inimigo principal do Mario?",
        options: ["Bowser", "Donkey Kong", "Waluigi", "Koopa Troopa"],
        correct: 0,
        timeLimit: 20000,
      },
      {
        question: "Qual personagem corre super rápido?",
        options: ["Sonic ", "Donkey Kong", "Link", "Kirby"],
        correct: 0,
        timeLimit: 20000,
      },
      {
        question: "Qual jogo se passa em labirintos e envolve comer pontos? ",
        options: ["Bomberman", "Pac-Man", "Space Invaders", "Metroid"],
        correct: 1,
        timeLimit: 20000,
      },
      {
        question: "Quem é o rival de Sonic, com corpo preto e vermelho?",
        options: ["Metal Sonic", "Shadow the Hedgehog", "Tails", "Knuckles"],
        correct: 1,
        timeLimit: 20000,
      },
      {
        question: "Qual item Mario usa para crescer?",
        options: ["Estrela", "Flor de fogo", "Cogumelo", "Pena"],
        correct: 2,
        timeLimit: 20000,
      },
      {
        question: "Em que console o Mario apareceu pela primeira vez?",
        options: [
          "Super Nintendo",
          "NES",
          "Arcade (Donkey Kong)",
          "Nintendo 64",
        ],
        correct: 2,
        timeLimit: 20000,
      },
      {
        question: "Que personagem usa uma espada em Hyrule?",
        options: ["Zelda", "Ganon", "Link", "Marth"],
        correct: 2,
        timeLimit: 20000,
      },
    ],
  },
  //
  {
    name: "🕹️ FASE 2: Detalhes dos Jogos",
    questions: [
      {
        question: "Qual o nome do irmão de Mario que veste verde?",
        options: ["Yoshi", "Wario", "Luigi", "Bowser Jr."],
        correct: 2,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual é o nome do criador do Tetris?",
        options: [
          "Shigeru Miyamoto",
          "Alexey Pajitnov",
          "Hideo Kojima",
          "Gabe Newell",
        ],
        correct: 1,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Em Sonic, quem é o cientista vilão?",
        options: ["Dr. Robotnik", "Dr. Wily", "Dr. Cortex", "Dr. Neo"],
        correct: 0,
        timeLimit: 15000, // 10 segundos
      },
      {
        question:
          "O que acontece se você encostar em um fantasma no Pac-Man sem power-up?",
        options: [
          "Ganha pontos",
          "Perde uma vida",
          "Fica mais rápido",
          "Congela o tempo",
        ],
        correct: 0,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual é o objetivo de Tetris?",
        options: [
          "Subir os blocos",
          "Quebrar todos os blocos",
          "Sobreviver o maior tempo possível",
          "Coletar moedas",
        ],
        correct: 2,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual personagem de Zelda você controla?",
        options: ["Zelda", "Ganondorf", "Link", "Epona"],
        correct: 2,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual é o nome da princesa que Mario sempre resgata?",
        options: ["Daisy", "Zelda", "Peach", "Rosalina"],
        correct: 2,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual jogo é famoso por sua tela escura e Metroidvania?",
        options: ["Castlevania", "Bomberman", "Contra", "F-Zero"],
        correct: 0,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual desses jogos foi famoso no Game Boy?",
        options: ["Pong", "Tetris", "DOOM", "GTA"],
        correct: 1,
        timeLimit: 15000, // 10 segundos
      },
      {
        question: "Qual personagem voa usando seu corpo redondo e cor-de-rosa?",
        options: ["Kirby", "Yoshi", "Pikachu", "Megaman"],
        correct: 0,
        timeLimit: 15000, // 10 segundos
      },
    ],
  },
  {
    name: "👾 FASE 3: Curiosidades e Desafios;",
    questions: [
      {
        question: "Qual fase bônus famosa aparece em Sonic 2?",
        options: [
          "Labirinto",
          "Corrida em túnel 3D",
          "Bolhas d'água",
          "Deserto",
        ],
        correct: 1,
        timeLimit: 10000, // 10 segundos
      },
      {
        question: "Qual inimigo de Mario usa um casco azul com asas?",
        options: ["Goomba", "Bowser Jr.", "Casco Azul", "Boo"],
        correct: 2,
        timeLimit: 10000, // 10 segundos
      },
      {
        question:
          "No Zelda original, o que você recebe ao entrar na primeira caverna?",
        options: ["Um escudo", "Uma poção", "Uma espada", "Um mapa"],
        correct: 2,
        timeLimit: 10000, // 10 segundos
      },
      {
        question: "Qual personagem foi criado antes de Mario?",
        options: ["Yoshi", "Donkey Kong", "Luigi", "Bowser"],
        correct: 1,
        timeLimit: 10000, // 10 segundos
      },
      {
        question: "Em Pac-Man, qual o nome de um dos fantasmas?",
        options: ["Pinky", "Winky", "Grumpy", "Chompy"],
        correct: 0,
        timeLimit: 10000, // 10 segundos
      },
      {
        question:
          "Qual jogo usava um sistema de “códigos de senha” para continuar?",
        options: ["Zelda", "Metroid", "Mario 3", "Sonic CD"],
        correct: 1,
        timeLimit: 10000, // 10 segundos
      },
      {
        question: "Qual jogo clássico inspirou o termo “Metroidvania”?",
        options: ["Castlevania", "Mega Man", "Contra", "Kid Icarus"],
        correct: 0,
        timeLimit: 10000, // 10 segundos
      },
      {
        question:
          "Qual jogo teve a “música tema” mais reconhecível da história dos games?",
        options: ["Sonic", "Mario Bros", "Pong", "Tetris"],
        correct: 1,
        timeLimit: 10000, // 10 segundos
      },
      {
        question:
          "Qual console teve a primeira aparição de The Legend of Zelda?",
        options: ["Super Nintendo", "Game Boy", "NES", "Nintendo 64"],
        correct: 2,
        timeLimit: 10000, // 10 segundos
      },
      {
        question: "O que a estrela faz em Mario",
        options: [
          "Dá uma vida extra",
          "Deixa invencível",
          "Diminui o personagem",
          "Dá mais moedas",
        ],
        correct: 1,
        timeLimit: 10000, // 10 segundos
      },
    ],
  },
];
//Inicia a class para realizar todas as funções e definições dela
new Quiz(phases);
