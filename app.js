// ===== Telegram WebApp =====
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#0f172a');
  tg.setBackgroundColor('#0f172a');
}

// ===== DATA =====
const commaSentences = [
  {
    words: ["Я", "знаю", "что", "завтра", "будет", "контрольная"],
    commasAfter: [1] // после "знаю"
  },
  {
    words: ["Если", "будет", "хорошая", "погода", "мы", "пойдём", "в", "парк"],
    commasAfter: [3]
  },
  {
    words: ["Книга", "которую", "ты", "дал", "мне", "очень", "интересная"],
    commasAfter: [0, 4]
  },
  {
    words: ["Он", "сказал", "что", "придёт", "поздно", "потому", "что", "занят"],
    commasAfter: [1, 4]
  },
  {
    words: ["Когда", "я", "вернулся", "домой", "все", "уже", "спали"],
    commasAfter: [3]
  },
  {
    words: ["Мне", "нравится", "человек", "который", "умеет", "слушать"],
    commasAfter: [2]
  },
  {
    words: ["Она", "спросила", "где", "мы", "будем", "встречаться"],
    commasAfter: [1]
  },
  {
    words: ["Несмотря", "на", "то", "что", "было", "поздно", "он", "продолжал", "работать"],
    commasAfter: [5]
  }
];

const unionQuestions = [
  {
    sentence: "Я хочу, ___ ты пришёл вовремя.",
    options: ["что", "чтобы", "если", "который"],
    correct: 1
  },
  {
    sentence: "Это дом, ___ построили в прошлом году.",
    options: ["что", "чтобы", "который", "если"],
    correct: 2
  },
  {
    sentence: "___ будет дождь, мы останемся дома.",
    options: ["Что", "Чтобы", "Если", "Который"],
    correct: 2
  },
  {
    sentence: "Он не знал, ___ делать дальше.",
    options: ["что", "чтобы", "если", "когда"],
    correct: 0
  },
  {
    sentence: "Я приду, ___ закончу уроки.",
    options: ["что", "чтобы", "когда", "который"],
    correct: 2
  },
  {
    sentence: "Скажи мне, ___ ты думаешь об этом.",
    options: ["что", "чтобы", "если", "который"],
    correct: 0
  }
];

const typeQuestions = [
  {
    sentence: "Я видел фильм, который получил премию.",
    options: ["Определительное", "Изъяснительное", "Обстоятельственное"],
    correct: 0
  },
  {
    sentence: "Он сказал, что опоздает.",
    options: ["Определительное", "Изъяснительное", "Обстоятельственное"],
    correct: 1
  },
  {
    sentence: "Если ты позвонишь, я приду.",
    options: ["Определительное", "Изъяснительное", "Обстоятельственное"],
    correct: 2
  },
  {
    sentence: "Когда наступила осень, листья пожелтели.",
    options: ["Определительное", "Изъяснительное", "Обстоятельственное"],
    correct: 2
  },
  {
    sentence: "Мне подарили книгу, какую я давно хотел.",
    options: ["Определительное", "Изъяснительное", "Обстоятельственное"],
    correct: 0
  },
  {
    sentence: "Учитель спросил, кто выполнил задание.",
    options: ["Определительное", "Изъяснительное", "Обстоятельственное"],
    correct: 1
  }
];

// ===== STATE =====
const state = {
  comma: { index: 0, selected: new Set(), score: 0, total: 0, checked: false },
  union: { index: 0, selected: null, score: 0, total: 0, checked: false },
  types: { index: 0, selected: null, score: 0, total: 0, checked: false },
  survey: null
};

// ===== NAVIGATION =====
document.querySelectorAll('.menu-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const section = btn.dataset.section;
    showSection(section);
    if (section === 'quiz-comma') renderComma();
    if (section === 'quiz-union') renderUnion();
    if (section === 'quiz-types') renderTypes();
    if (section === 'results') renderResults();
  });
});

document.querySelectorAll('.back-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.getElementById('menu').style.display = 'flex';
  });
});

function showSection(id) {
  document.getElementById('menu').style.display = 'none';
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

// ===== COMMA QUIZ =====
function renderComma() {
  const s = state.comma;
  const data = commaSentences[s.index];
  s.selected = new Set();
  s.checked = false;

  const container = document.getElementById('comma-container');
  container.innerHTML = `
    <div class="progress"><div class="progress-bar" style="width:${(s.index / commaSentences.length) * 100}%"></div></div>
    <p class="hint">Предложение ${s.index + 1} из ${commaSentences.length}</p>
    <div class="sentence-box" id="sentence">
      ${data.words.map((w, i) => `<span class="word" data-idx="${i}">${w}</span>`).join(' ')}
    </div>
  `;

  document.getElementById('comma-feedback').classList.add('hidden');
  document.getElementById('comma-check').disabled = false;
  document.getElementById('comma-next').disabled = true;

  document.querySelectorAll('.word').forEach(el => {
    el.addEventListener('click', () => {
      if (s.checked) return;
      const idx = parseInt(el.dataset.idx);
      if (s.selected.has(idx)) {
        s.selected.delete(idx);
        el.classList.remove('has-comma');
      } else {
        s.selected.add(idx);
        el.classList.add('has-comma');
      }
    });
  });
}

document.getElementById('comma-check').addEventListener('click', () => {
  const s = state.comma;
  if (s.checked) return;
  s.checked = true;
  s.total++;

  const data = commaSentences[s.index];
  const correct = new Set(data.commasAfter);
  let ok = true;

  document.querySelectorAll('.word').forEach(el => {
    const idx = parseInt(el.dataset.idx);
    const has = s.selected.has(idx);
    const should = correct.has(idx);
    el.classList.remove('has-comma');
    if (has && should) {
      el.classList.add('correct-comma');
    } else if (has && !should) {
      el.classList.add('wrong-comma');
      ok = false;
    } else if (!has && should) {
      el.classList.add('correct-comma'); // показываем правильное место
      ok = false;
    }
  });

  if (ok && s.selected.size === correct.size) {
    s.score++;
    showFeedback('comma-feedback', true, 'Отлично! Все запятые на месте.');
  } else {
    showFeedback('comma-feedback', false, 'Есть ошибки. Правильные места подсвечены зелёным.');
  }

  document.getElementById('comma-check').disabled = true;
  document.getElementById('comma-next').disabled = false;
});

document.getElementById('comma-next').addEventListener('click', () => {
  state.comma.index++;
  if (state.comma.index >= commaSentences.length) {
    state.comma.index = 0;
    showFeedback('comma-feedback', true, `Раунд завершён! Правильно: ${state.comma.score} из ${state.comma.total}`);
    setTimeout(() => showSection('results') || renderResults(), 1500);
  } else {
    renderComma();
  }
});

// ===== UNION QUIZ =====
function renderUnion() {
  const s = state.union;
  const data = unionQuestions[s.index];
  s.selected = null;
  s.checked = false;

  const container = document.getElementById('union-container');
  container.innerHTML = `
    <div class="progress"><div class="progress-bar" style="width:${(s.index / unionQuestions.length) * 100}%"></div></div>
    <p class="hint">Вопрос ${s.index + 1} из ${unionQuestions.length}</p>
    <div class="question-box">
      <div class="question-text">${data.sentence}</div>
      <div class="options">
        ${data.options.map((opt, i) => `
          <button class="option" data-idx="${i}">${opt}</button>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('union-feedback').classList.add('hidden');
  document.getElementById('union-check').disabled = false;
  document.getElementById('union-next').disabled = true;

  document.querySelectorAll('#union-container .option').forEach(el => {
    el.addEventListener('click', () => {
      if (s.checked) return;
      document.querySelectorAll('#union-container .option').forEach(o => o.classList.remove('selected'));
      el.classList.add('selected');
      s.selected = parseInt(el.dataset.idx);
    });
  });
}

document.getElementById('union-check').addEventListener('click', () => {
  const s = state.union;
  if (s.checked || s.selected === null) return;
  s.checked = true;
  s.total++;

  const data = unionQuestions[s.index];
  const options = document.querySelectorAll('#union-container .option');

  options.forEach((el, i) => {
    if (i === data.correct) el.classList.add('correct');
    if (i === s.selected && i !== data.correct) el.classList.add('wrong');
  });

  if (s.selected === data.correct) {
    s.score++;
    showFeedback('union-feedback', true, 'Верно!');
  } else {
    showFeedback('union-feedback', false, `Неверно. Правильный ответ: «${data.options[data.correct]}»`);
  }

  document.getElementById('union-check').disabled = true;
  document.getElementById('union-next').disabled = false;
});

document.getElementById('union-next').addEventListener('click', () => {
  state.union.index++;
  if (state.union.index >= unionQuestions.length) {
    state.union.index = 0;
    setTimeout(() => { showSection('results'); renderResults(); }, 800);
  } else {
    renderUnion();
  }
});

// ===== TYPES QUIZ =====
function renderTypes() {
  const s = state.types;
  const data = typeQuestions[s.index];
  s.selected = null;
  s.checked = false;

  const container = document.getElementById('types-container');
  container.innerHTML = `
    <div class="progress"><div class="progress-bar" style="width:${(s.index / typeQuestions.length) * 100}%"></div></div>
    <p class="hint">Вопрос ${s.index + 1} из ${typeQuestions.length}</p>
    <div class="question-box">
      <div class="question-text">${data.sentence}</div>
      <div class="options">
        ${data.options.map((opt, i) => `
          <button class="option" data-idx="${i}">${opt}</button>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('types-feedback').classList.add('hidden');
  document.getElementById('types-check').disabled = false;
  document.getElementById('types-next').disabled = true;

  document.querySelectorAll('#types-container .option').forEach(el => {
    el.addEventListener('click', () => {
      if (s.checked) return;
      document.querySelectorAll('#types-container .option').forEach(o => o.classList.remove('selected'));
      el.classList.add('selected');
      s.selected = parseInt(el.dataset.idx);
    });
  });
}

document.getElementById('types-check').addEventListener('click', () => {
  const s = state.types;
  if (s.checked || s.selected === null) return;
  s.checked = true;
  s.total++;

  const data = typeQuestions[s.index];
  const options = document.querySelectorAll('#types-container .option');

  options.forEach((el, i) => {
    if (i === data.correct) el.classList.add('correct');
    if (i === s.selected && i !== data.correct) el.classList.add('wrong');
  });

  if (s.selected === data.correct) {
    s.score++;
    showFeedback('types-feedback', true, 'Правильно!');
  } else {
    showFeedback('types-feedback', false, `Неверно. Это ${data.options[data.correct].toLowerCase()} придаточное.`);
  }

  document.getElementById('types-check').disabled = true;
  document.getElementById('types-next').disabled = false;
});

document.getElementById('types-next').addEventListener('click', () => {
  state.types.index++;
  if (state.types.index >= typeQuestions.length) {
    state.types.index = 0;
    setTimeout(() => { showSection('results'); renderResults(); }, 800);
  } else {
    renderTypes();
  }
});

// ===== SURVEY =====
document.getElementById('survey-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const difficulties = form.difficulties.value.trim();
  const errors = [...form.querySelectorAll('input[name="errors"]:checked')].map(c => c.value);
  const clarity = form.clarity.value;
  const schemes = form.schemes.value;

  state.survey = { difficulties, errors, clarity, schemes };

  document.getElementById('survey-thanks').classList.remove('hidden');
  form.style.display = 'none';
});

// ===== RESULTS =====
function renderResults() {
  const c = state.comma;
  const u = state.union;
  const t = state.types;

  const commaPct = c.total ? Math.round((c.score / c.total) * 100) : 0;
  const unionPct = u.total ? Math.round((u.score / u.total) * 100) : 0;
  const typesPct = t.total ? Math.round((t.score / t.total) * 100) : 0;

  const totalAnswered = c.total + u.total + t.total;
  const totalCorrect = c.score + u.score + t.score;
  const totalPct = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const box = document.getElementById('results-box');
  box.innerHTML = `
    <p><strong>Запятые:</strong> ${c.score} из ${c.total} (${commaPct}%)</p>
    <p><strong>Союзы:</strong> ${u.score} из ${u.total} (${unionPct}%)</p>
    <p><strong>Типы придаточных:</strong> ${t.score} из ${t.total} (${typesPct}%)</p>
    <hr style="border-color:var(--border);margin:12px 0">
    <p style="font-size:1.2rem"><strong>Общий результат: ${totalPct}%</strong></p>
    ${state.survey ? '<p style="color:var(--success);margin-top:8px">✓ Анкета заполнена</p>' : '<p style="color:var(--muted);margin-top:8px">Анкета ещё не заполнена</p>'}
  `;

  const sendBtn = document.getElementById('send-results');
  if (totalAnswered > 0 || state.survey) {
    sendBtn.classList.remove('hidden');
  } else {
    sendBtn.classList.add('hidden');
  }
}

document.getElementById('send-results').addEventListener('click', () => {
  const c = state.comma;
  const u = state.union;
  const t = state.types;
  const totalAnswered = c.total + u.total + t.total;
  const totalCorrect = c.score + u.score + t.score;
  const totalPct = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const payload = {
    comma_score: c.total ? Math.round((c.score / c.total) * 100) : 0,
    union_score: u.total ? Math.round((u.score / u.total) * 100) : 0,
    types_score: t.total ? Math.round((t.score / t.total) * 100) : 0,
    total_score: totalPct,
    comma_detail: `${c.score}/${c.total}`,
    union_detail: `${u.score}/${u.total}`,
    types_detail: `${t.score}/${t.total}`,
    survey: state.survey
  };

  if (tg && tg.sendData) {
    tg.sendData(JSON.stringify(payload));
    tg.close();
  } else {
    // Для тестирования вне Telegram
    alert('Данные готовы к отправке:\n' + JSON.stringify(payload, null, 2));
    console.log(payload);
  }
});

// ===== HELPERS =====
function showFeedback(id, success, text) {
  const el = document.getElementById(id);
  el.className = 'feedback ' + (success ? 'success' : 'error');
  el.textContent = text;
  el.classList.remove('hidden');
}
