// ---- Parse Grammar ----
function parseGrammar(text) {
  try {
    const obj = JSON.parse(text);
    const G = {};
    for (const A of Object.keys(obj)) {
      const arr = obj[A];
      if (!Array.isArray(arr))
        throw new Error(`تولیدهای ${A} باید درون آرایه باشند`);
      G[A] = arr.map(r => r.trim());
    }    
    return G;
  } catch (e) {
    throw new Error("خطا در ساختار JSON: " + e.message);
  }
}

function symbolsOf(prod) {
  if (prod === "ε" || prod === "epsilon") return [];
  return prod.split(/\s+/).filter(s => s.length > 0);
}

// ---- Compute FIRST ----
function computeFIRST(G) {
  const FIRST = {};
// ---- Compute FOLLOW ----
function computeFOLLOW(G, FIRST, startSymbol) {
  const nonterms = Object.keys(G);
  const FOLLOW = {};
  for (const A of nonterms) FOLLOW[A] = new Set();
  FOLLOW[startSymbol].add("$");

  let changed = true;
  while (changed) {
    changed = false;
    for (const A of nonterms) {
      for (const prod of G[A]) {
        const symbols = symbolsOf(prod);
        for (let i = 0; i < symbols.length; i++) {
          const B = symbols[i];
          if (!nonterms.includes(B)) continue;

          let restFirst = new Set();
          let nullable = true;
          for (let j = i + 1; j < symbols.length; j++) {
            const X = symbols[j];
            if (nonterms.includes(X)) {
              for (const t of FIRST[X]) if (t !== "ε") restFirst.add(t);
              if (!FIRST[X].has("ε")) {
                nullable = false;
                break;
              }
            } else {
              restFirst.add(X);
              nullable = false;
              break;
            }
          }

          for (const t of restFirst)
            if (!FOLLOW[B].has(t)) {
              FOLLOW[B].add(t);
              changed = true;
            }

          if (nullable) {
            for (const t of FOLLOW[A])
              if (!FOLLOW[B].has(t)) {
                FOLLOW[B].add(t);
                changed = true;
              }
          }
        }
      }
    }
  }
  return FOLLOW;
}

  const nonterms = Object.keys(G);
  for (const A of nonterms) FIRST[A] = new Set();  

  let changed = true;
  while (changed) {
    changed = false;
    for (const A of nonterms) {
      for (const prod of G[A]) {
        if (prod === "ε") {
          if (!FIRST[A].has("ε")) {
            FIRST[A].add("ε");
            changed = true;
          }
          continue;
        }
        const symbols = symbolsOf(prod);
        let addEpsilon = true;
        for (const X of symbols) {
          if (nonterms.includes(X)) {
            for (const t of FIRST[X])
              if (t !== "ε" && !FIRST[A].has(t)) {
                FIRST[A].add(t);
                changed = true;
              }
            if (!FIRST[X].has("ε")) {
              addEpsilon = false;
              break;
            }
          } else {
            if (!FIRST[A].has(X)) {
              FIRST[A].add(X);
              changed = true;
            }
            addEpsilon = false;
            break;
          }
        }
        if (addEpsilon && !FIRST[A].has("ε")) {
          FIRST[A].add("ε");
          changed = true;
        }
      }
    }
  }
  return FIRST;
}

// ---- Compute FOLLOW ----
function computeFOLLOW(G, FIRST, startSymbol) {
  const nonterms = Object.keys(G);
  const FOLLOW = {};
  for (const A of nonterms) FOLLOW[A] = new Set();
  FOLLOW[startSymbol].add("$");

  let changed = true;
  while (changed) {
    changed = false;
    for (const A of nonterms) {
      for (const prod of G[A]) {
        const symbols = symbolsOf(prod);
        for (let i = 0; i < symbols.length; i++) {
          const B = symbols[i];
          if (!nonterms.includes(B)) continue;

          let restFirst = new Set();
          let nullable = true;
          for (let j = i + 1; j < symbols.length; j++) {
            const X = symbols[j];
            if (nonterms.includes(X)) {
              for (const t of FIRST[X]) if (t !== "ε") restFirst.add(t);
              if (!FIRST[X].has("ε")) {
                nullable = false;
                break;
              }
            } else {
              restFirst.add(X);
              nullable = false;
              break;
            }
          }

          for (const t of restFirst)
            if (!FOLLOW[B].has(t)) {
              FOLLOW[B].add(t);
              changed = true;
            }

          if (nullable) {
            for (const t of FOLLOW[A])
              if (!FOLLOW[B].has(t)) {
                FOLLOW[B].add(t);
                changed = true;
              }
          }
        }
      }
    }
  }
  return FOLLOW;
}

// ---- Helpers ----
function prettySet(obj) {
  return Object.keys(obj)
    .map(k => `${k} = { ${Array.from(obj[k]).join(", ")} }`)
    .join("\n");
}

// ---- UI ----
const grammarInput = document.getElementById("grammarInput");
const computeBtn = document.getElementById("computeBtn");
const firstOut = document.getElementById("firstOut");
const followOut = document.getElementById("followOut");
const resultsArea = document.getElementById("resultsArea");
const message = document.getElementById("message");

computeBtn.addEventListener("click", () => {
  try {
    const G = parseGrammar(grammarInput.value);
    const start = Object.keys(G)[0];
    const FIRST = computeFIRST(G);
    const FOLLOW = computeFOLLOW(G, FIRST, start);
    firstOut.textContent = prettySet(FIRST);
    followOut.textContent = prettySet(FOLLOW);
    resultsArea.style.display = "grid";
    message.textContent = "محاسبه با موفقیت انجام شد ✅";
  } catch (e) {
    message.textContent = e.message;
    resultsArea.style.display = "none";
  }
});
