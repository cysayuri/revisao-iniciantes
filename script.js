// ==========================================================================
// EFEITOS SONOROS SINTETIZADOS (Web Audio API)
// ==========================================================================
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(type) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'correct') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(261.63, now); // C4
      osc.frequency.setValueAtTime(329.63, now + 0.08); // E4
      osc.frequency.setValueAtTime(392.00, now + 0.16); // G4
      osc.frequency.setValueAtTime(523.25, now + 0.24); // C5
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.25);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'victory') {
      const notes = [196.00, 261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // G3, C4, E4, G4, C5, E5, G5
      notes.forEach((freq, idx) => {
        const oscNode = ctx.createOscillator();
        const gainNode = ctx.createGain();
        oscNode.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscNode.type = 'sine';
        oscNode.frequency.setValueAtTime(freq, now + idx * 0.1);
        gainNode.gain.setValueAtTime(0.12, now + idx * 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.1 + 0.2);
        
        oscNode.start(now + idx * 0.1);
        oscNode.stop(now + idx * 0.1 + 0.2);
      });
    }
  } catch (e) {
    console.log("Áudio não suportado ou bloqueado: ", e);
  }
}

// ==========================================================================
// ESTADO GLOBAL DO JOGO
// ==========================================================================
let currentCase = 1;
let score = 0;

// Caso 1 Solutions
const case1Solutions = {
  A: 'div',
  B: 'img',
  C: 'h1',
  D: 'p'
};
let case1Completed = false;

// Caso 2 State
let c2Q1Answered = false;
let c2Q2Answered = false;
let c2Q3Answered = false;
let case2Completed = false;

// Caso 3 State
let c3Q1Answered = false;
let c3Q2Answered = false;
let c3Q3Answered = false;
let case3Completed = false;

// Caso 4 State
const labStyles = {
  'bg-color': false,
  'text-color': false,
  'sizes': false,
  'border-red': false,
  'border-radius': false,
  'spacing': false
};
let case4Completed = false;


// ==========================================================================
// SISTEMA DE NAVEGAÇÃO E PROGRESSO
// ==========================================================================
function advanceCase(caseNum) {
  playSound('click');
  
  // Ocultar caso atual
  document.getElementById(`case-${currentCase}`).classList.remove('active');
  
  // Atualizar variável
  currentCase = caseNum;
  
  // Mostrar caso novo
  document.getElementById(`case-${currentCase}`).classList.add('active');
  
  // Atualizar cabeçalho
  document.getElementById('current-case-num').innerText = currentCase;
  
  const fillPercent = ((currentCase) / 4) * 100;
  document.getElementById('header-progress-fill').style.width = `${fillPercent}%`;
}

function updateScore(points) {
  score += points;
  document.getElementById('global-score').innerText = score;
}

// ==========================================================================
// LOGICA CASO 1: ANATOMIA DO CAVALEIRO
// ==========================================================================
function checkCase1Answers() {
  const keys = ['A', 'B', 'C', 'D'];
  let allCorrect = true;

  keys.forEach(key => {
    const select = document.getElementById(`select-box-${key}`);
    const selectGroup = select.closest('.select-group');
    const blueprintBlock = document.getElementById(`bp-${key}`);
    const selectedValue = select.value;
    const correctValue = case1Solutions[key];

    if (!selectedValue) {
      allCorrect = false;
      return;
    }

    if (selectedValue === correctValue) {
      selectGroup.classList.add('correct-select');
      selectGroup.classList.remove('wrong-select');
      
      // Destacar o bloco correspondente no blueprint
      blueprintBlock.className = `blueprint-block block-${correctValue} highlight-${correctValue}`;
    } else {
      selectGroup.classList.add('wrong-select');
      selectGroup.classList.remove('correct-select');
      
      // Remover destaque
      blueprintBlock.className = `blueprint-block block-${correctValue}`;
      allCorrect = false;
    }
  });

  if (allCorrect && !case1Completed) {
    case1Completed = true;
    updateScore(40);
    playSound('correct');
    
    // Habilitar botão de avanço
    const nextBtn = document.getElementById('btn-next-case1');
    nextBtn.classList.remove('disabled');
    nextBtn.removeAttribute('disabled');
    
    document.getElementById('case1-status').innerHTML = "<strong>Status:</strong> Esqueleto decifrado! 🏆 +40 pts";
    document.getElementById('case1-status').style.color = 'var(--green)';
  } else if (!allCorrect) {
    // Se o usuário errou algo após ter completado
    if (case1Completed) {
      case1Completed = false;
      updateScore(-40);
    }
    const nextBtn = document.getElementById('btn-next-case1');
    nextBtn.classList.add('disabled');
    nextBtn.setAttribute('disabled', 'true');
    
    document.getElementById('case1-status').innerText = "Status: Aguardando análise...";
    document.getElementById('case1-status').style.color = 'var(--text-muted)';
  }
}

// ==========================================================================
// LOGICA CASO 2: AS ARMADURAS DA GUARDA REAL
// ==========================================================================
function answerC2Q1(choice) {
  if (c2Q1Answered) return;
  
  const options = document.querySelectorAll('#c2-q1 .btn-option-game');
  
  if (choice === '.') {
    c2Q1Answered = true;
    playSound('correct');
    
    // Atualiza opções
    options.forEach(btn => {
      if (btn.innerText.includes('.')) btn.classList.add('correct');
    });
    
    // Preenche blank
    const blank = document.getElementById('case2-blank1');
    blank.innerText = '.';
    blank.classList.add('correct');
    
    // Avança para próxima pergunta do caso
    setTimeout(() => {
      document.getElementById('c2-q1').classList.add('hidden');
      document.getElementById('c2-q2').classList.remove('hidden');
    }, 1200);
  } else {
    playSound('wrong');
    options.forEach(btn => {
      if (btn.innerText.includes(choice)) btn.classList.add('wrong');
    });
  }
}

function answerC2Q2(choice) {
  if (c2Q2Answered) return;
  
  const options = document.querySelectorAll('#c2-q2 .btn-option-game');
  
  if (choice === 'class') {
    c2Q2Answered = true;
    playSound('correct');
    
    options.forEach(btn => {
      if (btn.innerText.includes('class')) btn.classList.add('correct');
    });
    
    // Atualiza o código dos guardas no preview
    document.getElementById('code-bob').innerText = '<div class="guarda-azul">';
    document.getElementById('code-mel').innerText = '<div class="guarda-azul">';
    
    setTimeout(() => {
      document.getElementById('c2-q2').classList.add('hidden');
      document.getElementById('c2-q3').classList.remove('hidden');
    }, 1200);
  } else {
    playSound('wrong');
    options.forEach(btn => {
      if (btn.innerText.includes(choice)) btn.classList.add('wrong');
    });
  }
}

function answerC2Q3(choice) {
  if (c2Q3Answered) return;
  
  const options = document.querySelectorAll('#c2-q3 .btn-option-game');
  
  if (choice === 'internal') {
    c2Q3Answered = true;
    case2Completed = true;
    playSound('victory');
    
    options.forEach(btn => {
      if (btn.innerText.includes('interno')) btn.classList.add('correct');
    });
    
    // Aplica o uniforme (azul, padding, etc) nos guardas
    document.getElementById('squad-alien-1').classList.add('class-applied');
    document.getElementById('squad-alien-2').classList.add('class-applied');
    
    updateScore(30);
    
    // Habilitar botão de avanço
    const nextBtn = document.getElementById('btn-next-case2');
    nextBtn.classList.remove('disabled');
    nextBtn.removeAttribute('disabled');
    
    document.getElementById('case2-status').innerHTML = "<strong>Status:</strong> Armaduras restauradas! 🏆 +30 pts";
    document.getElementById('case2-status').style.color = 'var(--green)';
  } else {
    playSound('wrong');
    options.forEach(btn => {
      if (btn.innerText.includes(choice) || (choice === 'border' && btn.innerText.includes('borda')) || (choice === 'external' && btn.innerText.includes('Afastar'))) {
        btn.classList.add('wrong');
      }
    });
  }
}


// ==========================================================================
// LOGICA CASO 3: O REI DO CASTELO (ID)
// ==========================================================================
function answerC3Q1(choice) {
  if (c3Q1Answered) return;
  
  const options = document.querySelectorAll('#c3-q1 .btn-option-game');
  
  if (choice === '#') {
    c3Q1Answered = true;
    playSound('correct');
    
    options.forEach(btn => {
      if (btn.innerText.includes('#')) btn.classList.add('correct');
    });
    
    // Preenche blank
    const blank = document.getElementById('case3-blank1');
    blank.innerText = '#';
    blank.classList.add('correct');
    
    setTimeout(() => {
      document.getElementById('c3-q1').classList.add('hidden');
      document.getElementById('c3-q2').classList.remove('hidden');
    }, 1200);
  } else {
    playSound('wrong');
    options.forEach(btn => {
      if (btn.innerText.includes(choice)) btn.classList.add('wrong');
    });
  }
}

function answerC3Q2(choice) {
  if (c3Q2Answered) return;
  
  const options = document.querySelectorAll('#c3-q2 .btn-option-game');
  
  if (choice === 'round') {
    c3Q2Answered = true;
    playSound('correct');
    
    options.forEach(btn => {
      if (btn.innerText.includes('redondos')) btn.classList.add('correct');
    });
    
    setTimeout(() => {
      document.getElementById('c3-q2').classList.add('hidden');
      document.getElementById('c3-q3').classList.remove('hidden');
    }, 1200);
  } else {
    playSound('wrong');
    options.forEach(btn => {
      if (btn.innerText.includes(choice) || (choice === 'color' && btn.innerText.includes('amarelo')) || (choice === 'hide' && btn.innerText.includes('Esconder'))) {
        btn.classList.add('wrong');
      }
    });
  }
}

function answerC3Q3(choice) {
  if (c3Q3Answered) return;
  
  const options = document.querySelectorAll('#c3-q3 .btn-option-game');
  
  if (choice === 'size') {
    c3Q3Answered = true;
    case3Completed = true;
    playSound('victory');
    
    options.forEach(btn => {
      if (btn.innerText.includes('largura')) btn.classList.add('correct');
    });
    
    // Aplica o tamanho grande e borda dourada ao rei
    document.getElementById('squad-king').classList.add('king-styled');
    
    updateScore(30);
    
    // Habilitar botão de avanço
    const nextBtn = document.getElementById('btn-next-case3');
    nextBtn.classList.remove('disabled');
    nextBtn.removeAttribute('disabled');
    
    document.getElementById('case3-status').innerHTML = "<strong>Status:</strong> Rei Arthur configurado com sucesso! 🏆 +30 pts";
    document.getElementById('case3-status').style.color = 'var(--green)';
  } else {
    playSound('wrong');
    options.forEach(btn => {
      if (btn.innerText.includes(choice) || (choice === 'margin' && btn.innerText.includes('lado de fora')) || (choice === 'font' && btn.innerText.includes('letra'))) {
        btn.classList.add('wrong');
      }
    });
  }
}


// ==========================================================================
// LOGICA CASO 4: A MASMORRA DO REINO (CAPTURA DO MAGO)
// ==========================================================================
function applyLabStyle(propName) {
  playSound('click');
  
  const btn = document.querySelector(`.btn-tool-game[data-prop="${propName}"]`);
  const jailCell = document.getElementById('jail-cell');
  
  // Alternar estado
  labStyles[propName] = !labStyles[propName];
  
  // Atualiza visual do botão
  if (labStyles[propName]) {
    btn.classList.add('applied');
  } else {
    btn.classList.remove('applied');
  }
  
  // Mapeamento de classe CSS dinâmica no DOM da cela
  const styleClasses = {
    'bg-color': 'jail-black-bg',
    'text-color': 'jail-green-text',
    'sizes': 'jail-size-200',
    'border-red': 'jail-border-red',
    'border-radius': 'jail-radius-15',
    'spacing': 'jail-spacing'
  };
  
  const targetClass = styleClasses[propName];
  
  if (labStyles[propName]) {
    jailCell.classList.add(targetClass);
  } else {
    jailCell.classList.remove(targetClass);
  }
  
  // Contar quantos estilos foram aplicados
  let count = 0;
  for (let key in labStyles) {
    if (labStyles[key]) count++;
  }
  
  // Atualizar contador e status
  document.getElementById('lab-counter').innerText = count;
  
  if (count === 6) {
    case4Completed = true;
    playSound('victory');
    
    // Atualizar visual do mago capturado
    document.getElementById('jail-hacker').innerText = "🔒 🧙‍♂️ 🔒";
    document.getElementById('jail-status-text').innerText = "CELA SELADA - RUNAS ATIVAS!";
    
    // Habilitar botão de finalização
    const nextBtn = document.getElementById('btn-next-case4');
    nextBtn.classList.remove('disabled');
    nextBtn.removeAttribute('disabled');
    
    document.getElementById('case4-status').innerHTML = "<strong>Status:</strong> Mago trancado! Salve o reino! 🏆";
    document.getElementById('case4-status').style.color = 'var(--green)';
  } else {
    case4Completed = false;
    document.getElementById('jail-hacker').innerText = "🧙‍♂️";
    document.getElementById('jail-status-text').innerText = "Masmorra aberta e sem energia";
    
    const nextBtn = document.getElementById('btn-next-case4');
    nextBtn.classList.add('disabled');
    nextBtn.setAttribute('disabled', 'true');
    
    document.getElementById('case4-status').innerHTML = `Runas ativadas: <span id="lab-counter">${count}</span> de 6`;
    document.getElementById('case4-status').style.color = 'var(--text-muted)';
  }
}

// ==========================================================================
// VITÓRIA E REINÍCIO
// ==========================================================================
function finishGame() {
  playSound('victory');
  
  // Exibir nota final
  document.getElementById('final-score-val').innerText = score;
  
  // Determinar distintivo
  const badgeVal = document.getElementById('final-badge-val');
  if (score >= 100) {
    badgeVal.innerText = "Medalha de Ouro 🌟";
    badgeVal.style.color = 'var(--gold)';
  } else if (score >= 70) {
    badgeVal.innerText = "Medalha de Prata 🥈";
    badgeVal.style.color = '#94a3b8';
  } else {
    badgeVal.innerText = "Medalha de Bronze 🥉";
    badgeVal.style.color = '#b45309';
  }
  
  // Mostrar modal
  document.getElementById('victory-modal').classList.remove('hidden');
}

function restartReviewGame() {
  playSound('click');
  
  // Resetar estados
  score = 0;
  case1Completed = false;
  c2Q1Answered = false;
  c2Q2Answered = false;
  c2Q3Answered = false;
  case2Completed = false;
  c3Q1Answered = false;
  c3Q2Answered = false;
  c3Q3Answered = false;
  case3Completed = false;
  
  for (let key in labStyles) {
    labStyles[key] = false;
  }
  case4Completed = false;
  
  // Ocultar modal
  document.getElementById('victory-modal').classList.add('hidden');
  
  // Atualizar visual do DOM
  document.getElementById('global-score').innerText = '0';
  document.getElementById('current-case-num').innerText = '1';
  document.getElementById('header-progress-fill').style.width = '25%';
  
  // Resetar Caso 1
  document.getElementById('select-box-A').value = '';
  document.getElementById('select-box-B').value = '';
  document.getElementById('select-box-C').value = '';
  document.getElementById('select-box-D').value = '';
  
  const keys = ['A', 'B', 'C', 'D'];
  keys.forEach(key => {
    const select = document.getElementById(`select-box-${key}`);
    select.closest('.select-group').className = 'select-group';
    document.getElementById(`bp-${key}`).className = `blueprint-block block-${case1Solutions[key]}`;
  });
  
  const btnNext1 = document.getElementById('btn-next-case1');
  btnNext1.classList.add('disabled');
  btnNext1.setAttribute('disabled', 'true');
  document.getElementById('case1-status').innerText = 'Status: Aguardando análise...';
  document.getElementById('case1-status').style.color = 'var(--text-muted)';
  
  // Resetar Caso 2
  document.getElementById('case2-blank1').innerText = '___';
  document.getElementById('case2-blank1').className = 'hl-blank';
  document.getElementById('code-bob').innerText = '<div>';
  document.getElementById('code-mel').innerText = '<div>';
  document.getElementById('squad-alien-1').className = 'small-alien-card';
  document.getElementById('squad-alien-2').className = 'small-alien-card';
  
  document.getElementById('c2-q1').classList.remove('hidden');
  document.getElementById('c2-q2').classList.add('hidden');
  document.getElementById('c2-q3').classList.add('hidden');
  
  document.querySelectorAll('[id^="c2-q"] .btn-option-game').forEach(btn => {
    btn.className = 'btn-option-game';
  });
  
  const btnNext2 = document.getElementById('btn-next-case2');
  btnNext2.classList.add('disabled');
  btnNext2.setAttribute('disabled', 'true');
  document.getElementById('case2-status').innerText = 'Status: Identificando classes...';
  document.getElementById('case2-status').style.color = 'var(--text-muted)';
  
  // Resetar Caso 3
  document.getElementById('case3-blank1').innerText = '___';
  document.getElementById('case3-blank1').className = 'hl-blank';
  document.getElementById('squad-king').className = 'small-alien-card';
  
  document.getElementById('c3-q1').classList.remove('hidden');
  document.getElementById('c3-q2').classList.add('hidden');
  document.getElementById('c3-q3').classList.add('hidden');
  
  document.querySelectorAll('[id^="c3-q"] .btn-option-game').forEach(btn => {
    btn.className = 'btn-option-game';
  });
  
  const btnNext3 = document.getElementById('btn-next-case3');
  btnNext3.classList.add('disabled');
  btnNext3.setAttribute('disabled', 'true');
  document.getElementById('case3-status').innerText = 'Status: Analisando liderança...';
  document.getElementById('case3-status').style.color = 'var(--text-muted)';
  
  // Resetar Caso 4
  document.getElementById('jail-cell').className = 'hacker-jail';
  document.getElementById('jail-hacker').innerText = '🧙‍♂️';
  document.getElementById('jail-status-text').innerText = 'Masmorra aberta e sem energia';
  document.getElementById('lab-counter').innerText = '0';
  
  document.querySelectorAll('.btn-tool-game').forEach(b => {
    b.className = 'btn-tool-game';
  });
  
  const btnNext4 = document.getElementById('btn-next-case4');
  btnNext4.classList.add('disabled');
  btnNext4.setAttribute('disabled', 'true');
  document.getElementById('case4-status').innerHTML = 'Runas ativadas: <span id="lab-counter">0</span> de 6';
  document.getElementById('case4-status').style.color = 'var(--text-muted)';
  
  // Ir para caso 1
  advanceCase(1);
}

// Inicializar ao carregar o documento
window.addEventListener('DOMContentLoaded', () => {
  // Ajuste de progresso inicial
  document.getElementById('header-progress-fill').style.width = '25%';
});
