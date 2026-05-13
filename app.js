const bank = window.QUESTION_BANK;
const questions = bank.questions;
const storageKey = "aws-aip-c01-mock-state-v2";

const state = loadState();
let timerId = null;

const els = {
  answeredCount: document.querySelector("#answeredCount"),
  flaggedCount: document.querySelector("#flaggedCount"),
  timer: document.querySelector("#timer"),
  practiceMode: document.querySelector("#practiceMode"),
  examMode: document.querySelector("#examMode"),
  questionGrid: document.querySelector("#questionGrid"),
  category: document.querySelector("#category"),
  questionTitle: document.querySelector("#questionTitle"),
  stem: document.querySelector("#stem"),
  options: document.querySelector("#options"),
  feedback: document.querySelector("#feedback"),
  flagBtn: document.querySelector("#flagBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  submitBtn: document.querySelector("#submitBtn"),
  prevBtn: document.querySelector("#prevBtn"),
  nextBtn: document.querySelector("#nextBtn"),
  checkBtn: document.querySelector("#checkBtn"),
  resultModal: document.querySelector("#resultModal"),
  scoreLine: document.querySelector("#scoreLine"),
  resultDetail: document.querySelector("#resultDetail"),
  reviewWrongBtn: document.querySelector("#reviewWrongBtn"),
  closeModalBtn: document.querySelector("#closeModalBtn"),
};

function loadState() {
  const fallback = {
    current: 0,
    mode: "practice",
    startedAt: Date.now(),
    elapsedBefore: 0,
    answers: {},
    flagged: {},
    revealed: {},
    submitted: false,
    filter: "all",
  };

  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(storageKey) || "{}") };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function currentElapsed() {
  return state.elapsedBefore + Math.floor((Date.now() - state.startedAt) / 1000);
}

function formatTime(totalSeconds) {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function isMulti(question) {
  return question.answer.length > 1;
}

function sameAnswer(selected, correct) {
  return selected.length === correct.length && selected.every((key) => correct.includes(key));
}

function selectedFor(question) {
  return state.answers[question.number] || [];
}

function setMode(mode) {
  state.mode = mode;
  state.elapsedBefore = currentElapsed();
  state.startedAt = Date.now();
  state.revealed = mode === "exam" ? {} : state.revealed;
  els.practiceMode.classList.toggle("active", mode === "practice");
  els.examMode.classList.toggle("active", mode === "exam");
  saveState();
  render();
}

function toggleOption(key) {
  if (state.submitted) return;
  const question = questions[state.current];
  const selected = selectedFor(question);
  if (isMulti(question)) {
    state.answers[question.number] = selected.includes(key)
      ? selected.filter((item) => item !== key)
      : [...selected, key].sort();
  } else {
    state.answers[question.number] = selected.includes(key) ? [] : [key];
  }
  if (state.mode === "practice") {
    state.revealed[question.number] = true;
  }
  saveState();
  render();
}

function revealCurrent() {
  const question = questions[state.current];
  state.revealed[question.number] = true;
  saveState();
  render();
}

function score() {
  const wrong = [];
  let correct = 0;
  for (const question of questions) {
    const ok = sameAnswer(selectedFor(question), question.answer);
    if (ok) correct += 1;
    else wrong.push(question.number);
  }
  return { correct, wrong, percent: Math.round((correct / questions.length) * 100) };
}

function submitExam() {
  Object.fromEntries(questions.map((question) => [question.number, true]));
  state.submitted = true;
  state.revealed = Object.fromEntries(questions.map((question) => [question.number, true]));
  saveState();
  const result = score();
  els.scoreLine.textContent = `${result.percent}%`;
  els.resultDetail.textContent = `答对 ${result.correct} / ${questions.length} 题，错题 ${result.wrong.length} 道，用时 ${formatTime(currentElapsed())}。`;
  els.resultModal.classList.remove("hidden");
  render();
}

function resetAll() {
  if (!confirm("确认清空当前答题记录？")) return;
  Object.assign(state, {
    current: 0,
    mode: "practice",
    startedAt: Date.now(),
    elapsedBefore: 0,
    answers: {},
    flagged: {},
    revealed: {},
    submitted: false,
    filter: "all",
  });
  saveState();
  render();
}

function setFilter(filter) {
  state.filter = filter;
  saveState();
  renderGrid();
}

function move(delta) {
  state.current = Math.min(questions.length - 1, Math.max(0, state.current + delta));
  saveState();
  render();
}

function renderGrid() {
  const result = score();
  const wrongSet = new Set(result.wrong);
  els.questionGrid.innerHTML = "";
  questions.forEach((question, index) => {
    const selected = selectedFor(question);
    const isWrong = state.submitted && wrongSet.has(question.number);
    const isFlagged = Boolean(state.flagged[question.number]);
    const show =
      state.filter === "all" ||
      (state.filter === "unanswered" && selected.length === 0) ||
      (state.filter === "flagged" && isFlagged) ||
      (state.filter === "wrong" && isWrong);
    if (!show) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "question-dot";
    button.textContent = question.number;
    button.title = `第 ${question.number} 题`;
    button.classList.toggle("current", index === state.current);
    button.classList.toggle("answered", selected.length > 0);
    button.classList.toggle("flagged", isFlagged);
    button.classList.toggle("wrong", isWrong);
    button.addEventListener("click", () => {
      state.current = index;
      saveState();
      render();
    });
    els.questionGrid.appendChild(button);
  });

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === state.filter);
  });
}

function renderQuestion() {
  const question = questions[state.current];
  const selected = selectedFor(question);
  const revealed = state.revealed[question.number] || state.submitted;

  els.category.textContent = question.category;
  els.questionTitle.textContent = `第 ${question.number} 题 / ${questions.length}${isMulti(question) ? " · 多选" : " · 单选"}`;
  els.stem.textContent = question.stem;
  els.flagBtn.classList.toggle("active", Boolean(state.flagged[question.number]));
  els.flagBtn.style.color = state.flagged[question.number] ? "var(--warn)" : "";
  els.prevBtn.disabled = state.current === 0;
  els.nextBtn.disabled = state.current === questions.length - 1;
  els.checkBtn.classList.toggle("hidden", state.mode === "practice" || (state.mode === "exam" && !state.submitted));

  els.options.innerHTML = "";
  question.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.classList.toggle("selected", selected.includes(option.key));
    if (revealed) {
      button.classList.toggle("correct", question.answer.includes(option.key));
      button.classList.toggle("incorrect", selected.includes(option.key) && !question.answer.includes(option.key));
    }
    button.innerHTML = `<span class="option-key">${option.key}</span><span>${option.text}</span>`;
    button.addEventListener("click", () => toggleOption(option.key));
    els.options.appendChild(button);
  });

  if (revealed) {
    const selectedText = selected.length ? selected.join(" ") : "未作答";
    const zhExplanation = question.zhExplanation || "中文解析还没有生成。可以先参考下方英文原文。";
    els.feedback.innerHTML = `
      <strong>正确答案：${question.answer.join(" ")}；你的答案：${selectedText}</strong>
      <div>${zhExplanation}</div>
      <details>
        <summary>英文原文解析</summary>
        <p>${question.explanation}</p>
      </details>
    `;
    els.feedback.classList.remove("hidden");
  } else {
    els.feedback.classList.add("hidden");
  }
}

function renderStats() {
  const answered = questions.filter((question) => selectedFor(question).length > 0).length;
  const flagged = Object.values(state.flagged).filter(Boolean).length;
  els.answeredCount.textContent = answered;
  els.flaggedCount.textContent = flagged;
  els.timer.textContent = formatTime(currentElapsed());
  els.practiceMode.classList.toggle("active", state.mode === "practice");
  els.examMode.classList.toggle("active", state.mode === "exam");
}

function render() {
  renderStats();
  renderGrid();
  renderQuestion();
}

els.practiceMode.addEventListener("click", () => setMode("practice"));
els.examMode.addEventListener("click", () => setMode("exam"));
els.prevBtn.addEventListener("click", () => move(-1));
els.nextBtn.addEventListener("click", () => move(1));
els.checkBtn.addEventListener("click", revealCurrent);
els.submitBtn.addEventListener("click", submitExam);
els.resetBtn.addEventListener("click", resetAll);
els.flagBtn.addEventListener("click", () => {
  const question = questions[state.current];
  state.flagged[question.number] = !state.flagged[question.number];
  saveState();
  render();
});
els.closeModalBtn.addEventListener("click", () => els.resultModal.classList.add("hidden"));
els.reviewWrongBtn.addEventListener("click", () => {
  state.filter = "wrong";
  const firstWrong = score().wrong[0];
  if (firstWrong) state.current = questions.findIndex((question) => question.number === firstWrong);
  els.resultModal.classList.add("hidden");
  saveState();
  render();
});
document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

timerId = setInterval(renderStats, 1000);
render();
