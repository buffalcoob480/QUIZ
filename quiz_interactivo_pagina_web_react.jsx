import { useMemo, useState, useEffect } from "react";
import { Check, X, RotateCcw, Trophy, Clock } from "lucide-react";

// Puedes pegar este componente en un proyecto React/Vite/Next.
// Estilos: usa Tailwind por defecto en este entorno de vista previa.
// Tip: Cambia el contenido de `QUESTIONS` para personalizar el quiz.

const QUESTIONS = [
  {
    id: 1,
    prompt: "¿Cuál es el planeta más grande del sistema solar?",
    options: ["Marte", "Júpiter", "Saturno", "Urano"],
    correctIndex: 1,
    explanation:
      "Júpiter es el planeta más grande: su diámetro es ~11 veces el de la Tierra.",
  },
  {
    id: 2,
    prompt: "¿Qué propiedad mide la unidad 'Newton'?",
    options: ["Energía", "Potencia", "Fuerza", "Trabajo"],
    correctIndex: 2,
    explanation:
      "El newton (N) es la unidad del SI para fuerza: 1 N = 1 kg·m/s².",
  },
  {
    id: 3,
    prompt: "¿Quién pintó 'La noche estrellada'?",
    options: ["Claude Monet", "Leonardo da Vinci", "Vincent van Gogh", "Pablo Picasso"],
    correctIndex: 2,
    explanation:
      "Van Gogh pintó 'La noche estrellada' en 1889 mientras estaba en Saint-Rémy.",
  },
  {
    id: 4,
    prompt: "¿Qué lenguaje se ejecuta en el navegador para interactividad?",
    options: ["Python", "Java", "C#", "JavaScript"],
    correctIndex: 3,
    explanation:
      "JavaScript es el lenguaje estándar soportado por todos los navegadores.",
  },
  {
    id: 5,
    prompt: "¿Cuál es la capital de México?",
    options: ["Guadalajara", "Monterrey", "Ciudad de México", "Puebla"],
    correctIndex: 2,
    explanation:
      "La capital es Ciudad de México (CDMX).",
  },
];

function useCountdown(seconds, isRunning, onFinish) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  useEffect(() => {
    if (!isRunning) return;
    setTimeLeft(seconds); // reset al iniciar cada pregunta
  }, [seconds, isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft <= 0) {
      onFinish?.();
      return;
    }
    const t = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, isRunning, onFinish]);

  return timeLeft;
}

export default function QuizInteractivo() {
  const [order] = useState(() =>
    QUESTIONS.map((_, i) => i).sort(() => Math.random() - 0.5)
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]); // {qid, correct, choice}
  const [finished, setFinished] = useState(false);
  const [perQuestionTime] = useState(20); // segundos por pregunta
  const current = useMemo(() => QUESTIONS[order[index]], [index, order]);

  const timeLeft = useCountdown(
    perQuestionTime,
    !finished && index < QUESTIONS.length && selected === null,
    () => handleAutoNext()
  );

  const progress = Math.round(((index) / QUESTIONS.length) * 100);

  function handleSelectOption(optIndex) {
    if (selected !== null || finished) return;
    setSelected(optIndex);
    const isCorrect = optIndex === current.correctIndex;
    setScore((s) => (isCorrect ? s + 1 : s));
    setAnswers((arr) => [
      ...arr,
      { qid: current.id, correct: isCorrect, choice: optIndex },
    ]);
  }

  function handleNext() {
    if (index + 1 < QUESTIONS.length) {
      setIndex(index + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  function handleAutoNext() {
    // Si se acaba el tiempo y no eligió nada, marcar incorrecto y pasar
    if (selected === null && !finished) {
      setAnswers((arr) => [
        ...arr,
        { qid: current.id, correct: false, choice: null },
      ]);
      if (index + 1 < QUESTIONS.length) {
        setIndex((i) => i + 1);
      } else {
        setFinished(true);
      }
    }
  }

  function handleRestart() {
    window.location.reload();
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-white text-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <header className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Quiz Interactivo</h1>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Trophy className="w-4 h-4" />
            <span>Puntaje: {score}/{QUESTIONS.length}</span>
          </div>
        </header>

        {/* Barra de progreso */}
        <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-slate-800 transition-all duration-500"
            style={{ width: `${finished ? 100 : progress}%` }}
            aria-label="Progreso"
          />
        </div>

        {/* Tarjeta principal */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-6">
          {!finished ? (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">
                    Pregunta {index + 1} de {QUESTIONS.length}
                  </p>
                  <h2 className="text-lg sm:text-xl font-semibold mb-3">
                    {current.prompt}
                  </h2>
                </div>
                <div className="flex items-center gap-1 text-slate-600" title="Tiempo restante">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm tabular-nums">{timeLeft}s</span>
                </div>
              </div>

              <div className="grid gap-3 mt-4">
                {current.options.map((opt, i) => {
                  const isChosen = selected === i;
                  const isCorrect = i === current.correctIndex;
                  const showFeedback = selected !== null;

                  const base =
                    "w-full text-left px-4 py-3 rounded-xl border transition-all focus:outline-none";

                  const neutral =
                    "bg-white border-slate-200 hover:border-slate-400 active:scale-[.99]";

                  const correct =
                    "bg-emerald-50 border-emerald-600 text-emerald-900";
                  const incorrect = "bg-rose-50 border-rose-600 text-rose-900";

                  let styles = neutral;
                  if (showFeedback && isCorrect) styles = correct;
                  if (showFeedback && isChosen && !isCorrect) styles = incorrect;

                  return (
                    <button
                      key={i}
                      className={`${base} ${styles}`}
                      onClick={() => handleSelectOption(i)}
                      disabled={selected !== null}
                      aria-pressed={isChosen}
                    >
                      <span className="font-medium">{String.fromCharCode(65 + i)}.</span>{" "}
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Feedback inmediato */}
              {selected !== null && (
                <div className="mt-4">
                  {selected === current.correctIndex ? (
                    <div className="flex items-start gap-2 text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                      <Check className="w-5 h-5 mt-0.5" />
                      <div>
                        <p className="font-semibold">¡Correcto!</p>
                        <p className="text-sm text-emerald-900/80">{current.explanation}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3">
                      <X className="w-5 h-5 mt-0.5" />
                      <div>
                        <p className="font-semibold">Respuesta incorrecta</p>
                        <p className="text-sm text-rose-900/80">
                          {current.explanation} La opción correcta es {" "}
                          <strong>{String.fromCharCode(65 + current.correctIndex)}</strong>.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white hover:opacity-90 active:scale-[.98]"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center mb-3">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold mb-1">¡Resultados!</h2>
              <p className="text-slate-600 mb-6">
                Obtuviste <span className="font-semibold">{score}</span> de {QUESTIONS.length}
                {" "}correctas.
              </p>

              {/* Resumen */}
              <div className="text-left grid gap-3 mb-6">
                {QUESTIONS.map((q, qi) => {
                  const a = answers.find((x) => x.qid === q.id);
                  const isCorrect = a?.correct;
                  const chosen = a?.choice;
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-xl border ${
                        isCorrect
                          ? "bg-emerald-50 border-emerald-200"
                          : "bg-rose-50 border-rose-200"
                      }`}
                    >
                      <p className="font-medium mb-1">{qi + 1}. {q.prompt}</p>
                      <p className="text-sm">
                        Tu respuesta: {chosen !== null && chosen !== undefined ? (
                          <strong>{String.fromCharCode(65 + chosen)}. {q.options[chosen]}</strong>
                        ) : (
                          <em>No contestada</em>
                        )}
                        {" · "}
                        Correcta: <strong>{String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}</strong>
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50"
                >
                  <RotateCcw className="w-4 h-4" /> Reiniciar
                </button>
              </div>
            </div>
          )}
        </div>

        <footer className="mt-4 text-center text-xs text-slate-500">
          Hecho con ❤️ · Personaliza las preguntas en el arreglo <code>QUESTIONS</code>
        </footer>
      </div>
    </div>
  );
}
