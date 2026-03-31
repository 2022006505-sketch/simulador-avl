import { useState, useRef, useCallback, useEffect } from "react";

class AVLNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1;
    this.x = 0;
    this.y = 0;
  }
}

function getH(n) {
  return n ? n.height : 0;
}
function getBal(n) {
  return n ? getH(n.left) - getH(n.right) : 0;
}
function updH(n) {
  if (n) n.height = 1 + Math.max(getH(n.left), getH(n.right));
}

function rotR(y) {
  const x = y.left;
  const T = x.right;
  x.right = y;
  y.left = T;
  updH(y);
  updH(x);
  return x;
}
function rotL(x) {
  const y = x.right;
  const T = y.left;
  y.left = x;
  x.right = T;
  updH(x);
  updH(y);
  return y;
}

function cloneT(n) {
  if (!n) return null;
  const c = new AVLNode(n.value);
  c.height = n.height;
  c.left = cloneT(n.left);
  c.right = cloneT(n.right);
  return c;
}

function insertUn(node, val, steps) {
  if (!node) {
    steps.push({ t: "insert", msg: `✅ Inserindo o número ${val} aqui.` });
    return new AVLNode(val);
  }
  if (val < node.value) {
    steps.push({ t: "compare", msg: `🔍 ${val} < ${node.value} → vamos para a esquerda` });
    node.left = insertUn(node.left, val, steps);
  } else if (val > node.value) {
    steps.push({ t: "compare", msg: `🔍 ${val} > ${node.value} → vamos para a direita` });
    node.right = insertUn(node.right, val, steps);
  } else {
    steps.push({ t: "error", msg: `⚠️ O número ${val} já existe!` });
    return node;
  }
  updH(node);
  return node;
}

function findUn(n) {
  if (!n) return null;
  const l = findUn(n.left);
  if (l) return l;
  const r = findUn(n.right);
  if (r) return r;
  if (Math.abs(getBal(n)) > 1) return n;
  return null;
}

function detectRot(n, val) {
  const b = getBal(n);
  if (b > 1 && val < n.left.value) return "LL";
  if (b < -1 && val > n.right.value) return "RR";
  if (b > 1 && val > n.left.value) return "LR";
  if (b < -1 && val < n.right.value) return "RL";
  return null;
}

function rebalAll(n) {
  if (!n) return null;
  n.left = rebalAll(n.left);
  n.right = rebalAll(n.right);
  updH(n);
  const b = getBal(n);
  if (b > 1 && getBal(n.left) >= 0) return rotR(n);
  if (b > 1 && getBal(n.left) < 0) {
    n.left = rotL(n.left);
    return rotR(n);
  }
  if (b < -1 && getBal(n.right) <= 0) return rotL(n);
  if (b < -1 && getBal(n.right) > 0) {
    n.right = rotR(n.right);
    return rotL(n);
  }
  return n;
}

function findMin(n) {
  while (n.left) n = n.left;
  return n;
}

function removeUn(node, val, steps) {
  if (!node) {
    steps.push({ t: "error", msg: `⚠️ Número ${val} não encontrado!` });
    return null;
  }
  if (val < node.value) {
    steps.push({ t: "compare", msg: `🔍 ${val} < ${node.value} → esquerda` });
    node.left = removeUn(node.left, val, steps);
  } else if (val > node.value) {
    steps.push({ t: "compare", msg: `🔍 ${val} > ${node.value} → direita` });
    node.right = removeUn(node.right, val, steps);
  } else {
    steps.push({ t: "found", msg: `🎯 Encontrado ${val}! Removendo...` });
    if (!node.left || !node.right) {
      return node.left || node.right;
    }
    const s = findMin(node.right);
    steps.push({ t: "info", msg: `🔄 Substituindo por sucessor ${s.value}` });
    node.value = s.value;
    node.right = removeUn(node.right, s.value, steps);
  }
  updH(node);
  return node;
}

function findUnRem(n) {
  if (!n) return null;
  if (Math.abs(getBal(n)) > 1) return n;
  const l = findUnRem(n.left);
  if (l) return l;
  return findUnRem(n.right);
}

function detectRotRem(n) {
  const b = getBal(n);
  if (b > 1 && getBal(n.left) >= 0) return "LL";
  if (b > 1 && getBal(n.left) < 0) return "LR";
  if (b < -1 && getBal(n.right) <= 0) return "RR";
  if (b < -1 && getBal(n.right) > 0) return "RL";
  return null;
}

function assignPos(n, d, l, r) {
  if (!n) return;
  const m = (l + r) / 2;
  n.x = m;
  n.y = d * 85 + 55;
  assignPos(n.left, d + 1, l, m);
  assignPos(n.right, d + 1, m, r);
}

function collect(n, ns = [], es = []) {
  if (!n) return { ns, es };
  ns.push(n);
  if (n.left) {
    es.push({ f: n, t: n.left });
    collect(n.left, ns, es);
  }
  if (n.right) {
    es.push({ f: n, t: n.right });
    collect(n.right, ns, es);
  }
  return { ns, es };
}

function tDepth(n) {
  if (!n) return 0;
  return 1 + Math.max(tDepth(n.left), tDepth(n.right));
}

const TEAM = ["Maria Eduarda", "Flavio Henrique", "Giuliana Corrêa", "Maximus Saulo", "Renatta Santiago"];

const ROT_INFO = {
  LL: { name: "Rotação LL", desc: "A árvore ficou pesada na esquerda da esquerda. Giramos para a DIREITA." },
  RR: { name: "Rotação RR", desc: "A árvore ficou pesada na direita da direita. Giramos para a ESQUERDA." },
  LR: { name: "Rotação LR", desc: "Primeiro gira esquerda no filho, depois gira direita no nó." },
  RL: { name: "Rotação RL", desc: "Primeiro gira direita no filho, depois gira esquerda no nó." },
};

const LEARN = [
  { t: "O que é AVL?", d: "Árvore binária de busca que se mantém equilibrada usando rotações. Inventada por Adelson-Velsky e Landis em 1962." },
  { t: "Para que serve?", d: "Buscar, inserir e remover dados rapidamente em tempo O(log n). Sempre equilibrada!" },
  { t: "Onde é usada?", d: "Bancos de dados, sistemas de arquivos, compiladores, jogos — qualquer lugar que precise de busca rápida." },
  { t: "Balanceamento", d: "Se a árvore ficar torta vira uma lista lenta. O balanceamento mantém os dois lados com alturas parecidas." },
  { t: "LL", d: "Inserção na esquerda da esquerda → rotação simples à direita." },
  { t: "RR", d: "Inserção na direita da direita → rotação simples à esquerda." },
  { t: "LR", d: "Esquerda-Direita → rotação dupla (esquerda no filho + direita no nó)." },
  { t: "RL", d: "Direita-Esquerda → rotação dupla (direita no filho + esquerda no nó)." },
];

export default function App() {
  const [scr, setScr] = useState("home");
  const [root, setRoot] = useState(null);
  const [inp, setInp] = useState("");
  const [hist, setHist] = useState([]);
  const [msgs, setMsgs] = useState([{ t: "info", msg: "👋 Bem-vindo! Digite um número e clique Inserir." }]);
  const [selNode, setSelNode] = useState(null);
  const [dark, setDark] = useState(true);
  const [showLearn, setShowLearn] = useState(false);
  const [learnIdx, setLearnIdx] = useState(0);
  const [score, setScore] = useState({ ok: 0, fail: 0 });
  const [quiz, setQuiz] = useState(null);
  const [qResult, setQResult] = useState(null);
  const [confetti, setConfetti] = useState(false);
  const [particles, setParticles] = useState([]);
  const msgRef = useRef(null);

  useEffect(() => {
    if (msgRef.current) msgRef.current.scrollTop = msgRef.current.scrollHeight;
  }, [msgs]);
  useEffect(() => {
    if (confetti) {
      const t = setTimeout(() => setConfetti(false), 4500);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [confetti]);

  useEffect(() => {
    if (!confetti) {
      setParticles([]);
      return;
    }
    const cols = ["#f59e0b", "#ef4444", "#22c55e", "#3b82f6", "#a78bfa", "#f472b6", "#38bdf8"];
    setParticles(
      Array.from({ length: 60 }, (_, i) => ({
        i,
        x: Math.random() * 100,
        dl: Math.random() * 2,
        dur: 2 + Math.random() * 2,
        c: cols[i % cols.length],
        sz: 6 + Math.random() * 8,
        rot: Math.random() * 360,
        shape: Math.random() > 0.5 ? "50%" : "2px",
      })),
    );
  }, [confetti]);

  const addMsg = (arr) => setMsgs((p) => [...p, ...arr]);

  const doInsert = useCallback(() => {
    if (quiz) return;
    const v = parseInt(inp, 10);
    if (isNaN(v)) {
      addMsg([{ t: "error", msg: "⚠️ Digite um número válido!" }]);
      return;
    }
    const steps = [];
    if (!root) steps.push({ t: "insert", msg: `🌱 Árvore vazia! ${v} será a raiz.` });
    const nr = insertUn(root ? cloneT(root) : null, v, steps);
    setRoot(nr);
    setHist((p) => [...p, { a: "+", v }]);
    addMsg(steps);
    setInp("");
    const un = findUn(nr);
    if (un) {
      const rot = detectRot(un, v);
      if (rot) {
        setQuiz({ rot, node: un.value });
        addMsg([
          { t: "unbal", msg: `🚨 NÓ ${un.value} DESBALANCEADO! Fator = ${getBal(un)}` },
          { t: "quiz", msg: "🧠 DESAFIO: Qual rotação corrigir?" },
        ]);
      }
    }
  }, [inp, root, quiz]);

  const doRemove = useCallback(() => {
    if (quiz) return;
    const v = parseInt(inp, 10);
    if (isNaN(v)) {
      addMsg([{ t: "error", msg: "⚠️ Digite um número válido!" }]);
      return;
    }
    const steps = [];
    const nr = removeUn(root ? cloneT(root) : null, v, steps);
    setRoot(nr);
    setHist((p) => [...p, { a: "-", v }]);
    addMsg(steps);
    setInp("");
    const un = findUnRem(nr);
    if (un) {
      const rot = detectRotRem(un);
      if (rot) {
        setQuiz({ rot, node: un.value });
        addMsg([
          { t: "unbal", msg: `🚨 NÓ ${un.value} DESBALANCEADO após remoção!` },
          { t: "quiz", msg: "🧠 DESAFIO: Qual rotação corrigir?" },
        ]);
      }
    }
  }, [inp, root, quiz]);

  const answer = useCallback(
    (ans) => {
      const correct = ans === quiz.rot;
      if (correct) {
        setQResult("ok");
        setConfetti(true);
        setScore((p) => ({ ...p, ok: p.ok + 1 }));
        addMsg([
          { t: "correct", msg: `🎉🍫 PARABÉNS! Você acertou! ${ROT_INFO[quiz.rot].name}! Você ganhou um CHOCOLATE BIZ! 🍫` },
          { t: "rot", msg: `⚡ ${ROT_INFO[quiz.rot].desc}` },
        ]);
      } else {
        setQResult("fail");
        setScore((p) => ({ ...p, fail: p.fail + 1 }));
        addMsg([
          { t: "wrong", msg: `😔 Não foi dessa vez! A correta era: ${ROT_INFO[quiz.rot].name}` },
          { t: "rot", msg: `⚡ ${ROT_INFO[quiz.rot].desc}` },
        ]);
      }
      setTimeout(() => {
        setRoot((p) => rebalAll(cloneT(p)));
        setQuiz(null);
        setQResult(null);
        addMsg([{ t: "info", msg: "✅ Árvore equilibrada! Continue inserindo." }]);
      }, 2800);
    },
    [quiz],
  );

  const doReset = () => {
    setRoot(null);
    setHist([]);
    setSelNode(null);
    setQuiz(null);
    setQResult(null);
    setScore({ ok: 0, fail: 0 });
    setMsgs([{ t: "info", msg: "🔄 Resetado! Comece de novo." }]);
  };

  if (scr === "home")
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0f172a, #1e293b, #0f172a)",
          fontFamily: "'Segoe UI', Tahoma, sans-serif",
          color: "#f1f5f9",
          padding: 20,
          textAlign: "center",
        }}
      >
        <div style={{ animation: "fi .8s ease-out" }}>
          <div style={{ fontSize: 56, marginBottom: 8 }}>🌳</div>
          <div style={{ fontSize: 14, letterSpacing: 5, color: "#38bdf8", fontWeight: 700, marginBottom: 6 }}>GRUPO 7</div>
          <h1
            style={{
              fontSize: "clamp(24px,5vw,46px)",
              margin: "0 0 6px",
              fontWeight: 900,
              background: "linear-gradient(90deg,#38bdf8,#a78bfa,#f472b6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Simulador de Árvore AVL
          </h1>
          <p style={{ fontSize: "clamp(12px,2.5vw,16px)", color: "#94a3b8", margin: "0 0 28px" }}>
            Aprendendo Estruturas de Dados de forma divertida
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginBottom: 32 }}>
            {TEAM.map((n, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(56,189,248,0.1)",
                  border: "1px solid rgba(56,189,248,0.25)",
                  borderRadius: 10,
                  padding: "7px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  animation: `fi ${0.4 + i * 0.1}s ease-out`,
                }}
              >
                {n}
              </div>
            ))}
          </div>
          <button
            onClick={() => setScr("sim")}
            style={{
              background: "linear-gradient(135deg,#38bdf8,#818cf8)",
              color: "#fff",
              border: "none",
              borderRadius: 14,
              padding: "14px 44px",
              fontSize: 18,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(56,189,248,.3)",
            }}
          >
            🚀 Iniciar Simulação
          </button>
        </div>
        <style>{`@keyframes fi{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}`}</style>
      </div>
    );

  const dp = tDepth(root);
  const sw = Math.max(600, Math.pow(2, dp) * 75);
  const sh = Math.max(250, dp * 85 + 110);
  if (root) assignPos(root, 0, 0, sw);
  const { ns: nodes, es: edges } = root ? collect(root) : { ns: [], es: [] };
  const bg = dark ? "#0f172a" : "#f1f5f9";
  const pbg = dark ? "#1e293b" : "#fff";
  const tc = dark ? "#e2e8f0" : "#1e293b";
  const bc = dark ? "rgba(56,189,248,.12)" : "rgba(100,116,139,.12)";

  const ncol = (n) => {
    if (Math.abs(getBal(n)) > 1) return "#ef4444";
    if (quiz && n.value === quiz.node) return "#ef4444";
    return dark ? "#38bdf8" : "#3b82f6";
  };

  return (
    <div style={{ minHeight: "100vh", background: bg, fontFamily: "'Segoe UI', Tahoma, sans-serif", color: tc }}>
      {confetti && (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, overflow: "hidden" }}>
          {particles.map((p) => (
            <div
              key={p.i}
              style={{
                position: "absolute",
                left: `${p.x}%`,
                top: -20,
                width: p.sz,
                height: p.sz * 1.4,
                borderRadius: p.shape,
                background: p.c,
                animation: `cf ${p.dur}s ${p.dl}s ease-in forwards`,
                transform: `rotate(${p.rot}deg)`,
              }}
            />
          ))}
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          padding: "8px 14px",
          background: pbg,
          borderBottom: `1px solid ${bc}`,
          gap: 6,
        }}
      >
        <span
          style={{
            fontWeight: 900,
            fontSize: 16,
            background: "linear-gradient(90deg,#38bdf8,#a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          🌳 AVL Simulator
        </span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>
            <span style={{ color: "#22c55e" }}>✅{score.ok}</span> <span style={{ color: "#ef4444" }}>❌{score.fail}</span>
          </span>
          <button onClick={() => setShowLearn(true)} style={bs(dark, "#8b5cf6")}>
            📚
          </button>
          <button onClick={() => setDark(!dark)} style={bs(dark, "#64748b")}>
            {dark ? "☀️" : "🌙"}
          </button>
          <button onClick={() => setScr("home")} style={bs(dark, "#64748b")}>
            🏠
          </button>
        </div>
      </div>

      {quiz && !qResult && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: pbg,
              borderRadius: 22,
              padding: 28,
              maxWidth: 440,
              width: "100%",
              border: "3px solid #f59e0b",
              boxShadow: "0 0 50px rgba(245,158,11,.3)",
              textAlign: "center",
              animation: "qb .5s ease-out",
              color: tc,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 6 }}>🚨</div>
            <h2 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 6px", color: "#f59e0b" }}>Árvore Desbalanceada!</h2>
            <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 4 }}>
              Nó <b style={{ color: "#ef4444", fontSize: 18 }}>{quiz.node}</b> com fator fora do limite!
            </p>
            <p style={{ fontSize: 16, fontWeight: 800, marginBottom: 18 }}>🧠 Qual rotação devemos fazer?</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {["LL", "RR", "LR", "RL"].map((r) => (
                <button
                  key={r}
                  onClick={() => answer(r)}
                  style={{
                    background: dark ? "#334155" : "#f1f5f9",
                    border: `2px solid ${dark ? "#475569" : "#cbd5e1"}`,
                    borderRadius: 12,
                    padding: "12px 8px",
                    fontSize: 16,
                    fontWeight: 800,
                    cursor: "pointer",
                    color: tc,
                    transition: "all .15s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#38bdf8";
                    e.currentTarget.style.transform = "scale(1.05)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = dark ? "#475569" : "#cbd5e1";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <div>Rotação {r}</div>
                  <div style={{ fontSize: 10, fontWeight: 500, color: "#94a3b8", marginTop: 2 }}>
                    {r === "LL"
                      ? "Simples Direita"
                      : r === "RR"
                        ? "Simples Esquerda"
                        : r === "LR"
                          ? "Dupla Esq→Dir"
                          : "Dupla Dir→Esq"}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {qResult && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: pbg,
              borderRadius: 22,
              padding: 32,
              maxWidth: 420,
              width: "100%",
              border: `3px solid ${qResult === "ok" ? "#22c55e" : "#ef4444"}`,
              boxShadow: `0 0 50px ${qResult === "ok" ? "rgba(34,197,94,.3)" : "rgba(239,68,68,.3)"}`,
              textAlign: "center",
              animation: "qb .4s ease-out",
              color: tc,
            }}
          >
            {qResult === "ok" ? (
              <>
                <div style={{ fontSize: 64, marginBottom: 8 }}>🎉🍫</div>
                <h2 style={{ fontSize: 26, fontWeight: 900, margin: "0 0 8px", color: "#22c55e" }}>PARABÉNS!</h2>
                <p style={{ fontSize: 18, fontWeight: 800, color: "#f59e0b", marginBottom: 6 }}>
                  Você ganhou um CHOCOLATE BIZ! 🍫
                </p>
                <p style={{ fontSize: 13, color: "#94a3b8" }}>
                  Rotação correta: <b style={{ color: "#22c55e" }}>{quiz?.rot}</b>. Equilibrando...
                </p>
              </>
            ) : (
              <>
                <div style={{ fontSize: 64, marginBottom: 8 }}>😔</div>
                <h2 style={{ fontSize: 24, fontWeight: 900, margin: "0 0 8px", color: "#ef4444" }}>Não foi dessa vez!</h2>
                <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                  Resposta correta: <b style={{ color: "#38bdf8" }}>Rotação {quiz?.rot}</b>
                </p>
                <p style={{ fontSize: 13, color: "#94a3b8" }}>{ROT_INFO[quiz?.rot]?.desc}</p>
                <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>Na próxima você acerta! 💪</p>
              </>
            )}
          </div>
        </div>
      )}

      {showLearn && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={() => setShowLearn(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: pbg,
              borderRadius: 18,
              padding: 24,
              maxWidth: 500,
              width: "100%",
              border: `1px solid ${bc}`,
              maxHeight: "80vh",
              overflow: "auto",
              color: tc,
            }}
          >
            <h2 style={{ fontWeight: 900, margin: "0 0 12px", fontSize: 20 }}>📚 Aprendizado</h2>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 12 }}>
              {LEARN.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setLearnIdx(i)}
                  style={{
                    background: i === learnIdx ? "#38bdf8" : dark ? "#334155" : "#e2e8f0",
                    color: i === learnIdx ? "#fff" : tc,
                    border: "none",
                    borderRadius: 7,
                    padding: "4px 10px",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {c.t}
                </button>
              ))}
            </div>
            <h3 style={{ margin: "0 0 4px", color: "#38bdf8", fontSize: 16 }}>{LEARN[learnIdx].t}</h3>
            <p style={{ lineHeight: 1.6, fontSize: 13 }}>{LEARN[learnIdx].d}</p>
            <button onClick={() => setShowLearn(false)} style={{ ...bs(dark, "#38bdf8"), marginTop: 12 }}>
              Fechar
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", minHeight: "calc(100vh - 45px)" }}>
        <div
          style={{
            width: 270,
            minWidth: 250,
            padding: 10,
            background: pbg,
            borderRight: `1px solid ${bc}`,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            overflowY: "auto",
            maxHeight: "calc(100vh - 45px)",
          }}
        >
          <div style={panel(dark, bc)}>
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 6, color: "#38bdf8" }}>⌨️ Controles</div>
            <input
              type="number"
              value={inp}
              onChange={(e) => setInp(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !quiz && doInsert()}
              placeholder="Digite um número..."
              disabled={!!quiz}
              style={{
                width: "100%",
                padding: "8px 10px",
                borderRadius: 8,
                border: `2px solid ${bc}`,
                background: dark ? "#0f172a" : "#f8fafc",
                color: tc,
                fontSize: 15,
                fontWeight: 700,
                outline: "none",
                boxSizing: "border-box",
                marginBottom: 6,
                opacity: quiz ? 0.5 : 1,
              }}
            />
            <div style={{ display: "flex", gap: 4 }}>
              <button onClick={doInsert} disabled={!!quiz} style={{ ...ab("#22c55e"), opacity: quiz ? 0.5 : 1 }}>
                ➕ Inserir
              </button>
              <button onClick={doRemove} disabled={!!quiz} style={{ ...ab("#ef4444"), opacity: quiz ? 0.5 : 1 }}>
                ➖ Remover
              </button>
              <button onClick={doReset} style={ab("#64748b")}>
                🔄
              </button>
            </div>
          </div>

          <div style={{ ...panel(dark, bc), flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 4, color: "#a78bfa" }}>🎓 Professor Virtual</div>
            <div ref={msgRef} style={{ flex: 1, overflowY: "auto", maxHeight: 280, display: "flex", flexDirection: "column", gap: 4 }}>
              {msgs.slice(-30).map((m, i) => {
                const colors = {
                  correct: ["rgba(34,197,94,.15)", "#22c55e"],
                  wrong: ["rgba(239,68,68,.15)", "#ef4444"],
                  rot: ["rgba(245,158,11,.15)", "#f59e0b"],
                  error: ["rgba(239,68,68,.1)", "#ef4444"],
                  unbal: ["rgba(239,68,68,.12)", "#ef4444"],
                  quiz: ["rgba(168,85,247,.12)", "#a855f7"],
                  insert: ["rgba(34,197,94,.1)", "#22c55e"],
                  found: ["rgba(34,197,94,.1)", "#22c55e"],
                };
                const c = colors[m.t] || [dark ? "rgba(56,189,248,.05)" : "rgba(59,130,246,.05)", "#38bdf8"];
                return (
                  <div
                    key={i}
                    style={{
                      padding: "5px 8px",
                      borderRadius: 8,
                      fontSize: 11,
                      lineHeight: 1.5,
                      fontWeight: 500,
                      background: c[0],
                      borderLeft: `3px solid ${c[1]}`,
                    }}
                  >
                    {m.msg}
                  </div>
                );
              })}
            </div>
          </div>

          {selNode && (
            <div style={panel(dark, bc)}>
              <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 2, color: "#f472b6" }}>🔍 Nó {selNode.value}</div>
              <div style={{ fontSize: 12 }}>
                Altura: <b>{selNode.height}</b> | FB:{" "}
                <b style={{ color: Math.abs(getBal(selNode)) > 1 ? "#ef4444" : "#22c55e" }}>{getBal(selNode)}</b>
              </div>
              <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
                FB = altura esquerda − altura direita. Se |FB| {">"} 1, precisa rotação!
              </div>
            </div>
          )}

          <div style={panel(dark, bc)}>
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 4, color: "#facc15" }}>📋 Histórico</div>
            {hist.length === 0 ? (
              <div style={{ fontSize: 11, color: "#94a3b8" }}>Vazio</div>
            ) : (
              <div style={{ maxHeight: 100, overflowY: "auto", display: "flex", flexWrap: "wrap", gap: 3 }}>
                {hist.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: 11,
                      padding: "2px 7px",
                      borderRadius: 5,
                      fontWeight: 700,
                      background: h.a === "+" ? "rgba(34,197,94,.1)" : "rgba(239,68,68,.1)",
                      color: h.a === "+" ? "#22c55e" : "#ef4444",
                    }}
                  >
                    {h.a}
                    {h.v}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ ...panel(dark, bc), textAlign: "center" }}>
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 4, color: "#f472b6" }}>🏆 Placar</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#22c55e" }}>{score.ok}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>Acertos 🍫</div>
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#ef4444" }}>{score.fail}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>Erros</div>
              </div>
            </div>
          </div>

          <div style={panel(dark, bc)}>
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 4 }}>🎨 Legenda</div>
            {[
              ["#38bdf8", "Balanceado"],
              ["#ef4444", "Desbalanceado"],
              ["#facc15", "Altura"],
            ].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, marginBottom: 2 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
                {l}
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: 12, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {!root ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                opacity: 0.5,
              }}
            >
              <div style={{ fontSize: 56 }}>🌱</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>Árvore vazia</div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Digite um número para começar!</div>
            </div>
          ) : (
            <svg width={sw} height={sh} viewBox={`0 0 ${sw} ${sh}`} style={{ maxWidth: "100%", height: "auto" }}>
              <defs>
                <filter id="gl">
                  <feGaussianBlur stdDeviation="3" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="sh">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity=".2" />
                </filter>
              </defs>
              {edges.map((e, i) => {
                const dx = e.t.x - e.f.x;
                const dy = e.t.y - e.f.y;
                const len = Math.sqrt(dx * dx + dy * dy);
                if (len === 0) return null;
                const nx = dx / len;
                const ny = dy / len;
                const mx = e.f.x + dx * 0.5;
                const my = e.f.y + dy * 0.5;
                return (
                  <g key={`e${i}`}>
                    <line
                      x1={e.f.x}
                      y1={e.f.y}
                      x2={e.t.x}
                      y2={e.t.y}
                      stroke={dark ? "#475569" : "#94a3b8"}
                      strokeWidth={2.5}
                    />
                    <polygon
                      points={`${mx - ny * 4},${my + nx * 4} ${mx + nx * 7},${my + ny * 7} ${mx + ny * 4},${my - nx * 4}`}
                      fill={dark ? "#64748b" : "#94a3b8"}
                    />
                  </g>
                );
              })}
              {nodes.map((n, i) => {
                const b = getBal(n);
                const col = ncol(n);
                const isSel = selNode && selNode.value === n.value;
                const isUn = Math.abs(b) > 1;
                return (
                  <g key={i} style={{ cursor: "pointer" }} onClick={() => setSelNode(n)}>
                    {isUn && (
                      <circle cx={n.x} cy={n.y} r={36} fill="none" stroke="#ef4444" strokeWidth={2} opacity={0.4}>
                        <animate attributeName="r" values="28;38;28" dur="1.2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values=".4;0;.4" dur="1.2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={28}
                      fill={dark ? "#1e293b" : "#fff"}
                      stroke={col}
                      strokeWidth={isSel ? 4 : 2.5}
                      filter={isSel ? "url(#gl)" : "url(#sh)"}
                    />
                    <text
                      x={n.x}
                      y={n.y + 1}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={col}
                      fontSize={15}
                      fontWeight={800}
                      fontFamily="monospace"
                    >
                      {String(n.value).padStart(4, "0")}
                    </text>
                    <text x={n.x - 34} y={n.y - 18} textAnchor="end" fill="#facc15" fontSize={13} fontWeight={800} fontStyle="italic">
                      {n.height}
                    </text>
                    <text x={n.x} y={n.y + 43} textAnchor="middle" fill={isUn ? "#ef4444" : "#94a3b8"} fontSize={10} fontWeight={700}>
                      fb={b}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fi{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes qb{0%{opacity:0;transform:scale(.8)}50%{transform:scale(1.03)}100%{opacity:1;transform:scale(1)}}
        @keyframes cf{0%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#475569;border-radius:2px}
        input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
        input[type=number]{-moz-appearance:textfield}
      `}</style>
    </div>
  );
}

function panel(dark, bc) {
  return { background: dark ? "#1e293b" : "#fff", borderRadius: 12, padding: 10, border: `1px solid ${bc}` };
}
function bs(dark, c) {
  return {
    background: dark ? `${c}22` : `${c}18`,
    color: dark ? "#e2e8f0" : "#1e293b",
    border: `1px solid ${c}44`,
    borderRadius: 8,
    padding: "5px 10px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  };
}
function ab(c) {
  return {
    background: c,
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "7px 12px",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
    flex: 1,
    minWidth: 60,
  };
}
