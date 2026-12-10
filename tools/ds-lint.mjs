#!/usr/bin/env node
// Проверка правил дизайн-системы. Без зависимостей, Node 18+; работает в Windows, macOS и Linux.
// Общий инструмент для Cline и Claude Code (правила: .clinerules/design-system.md, DESIGN-SYSTEM.md §3).
//
//   node tools/ds-lint.mjs              проверить src/components, src/layouts, src/pages (и examples/pages, если есть)
//                                       и сверить длительности и цвета в tokens.json и src/styles/global.css
//   node tools/ds-lint.mjs <файлы|папки> проверить только их
//   node tools/ds-lint.mjs --hook       режим хука Claude Code (PostToolUse): путь берётся из JSON на stdin
//
// Код выхода: 0 — нарушений нет; 1 — есть нарушения (обычный режим); 2 — есть нарушения (режим хука:
// Claude Code показывает текст ошибки агенту, и тот исправляет файл).
//
// Строки, которые целиком являются комментарием (//, /*, *, <!--, {/*), не проверяются.

import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCOPE = ["src/components", "src/layouts", "src/pages", "examples/pages"];
const EXT = new Set([".astro", ".ts", ".tsx", ".js", ".mjs", ".css"]);
const UTILITY_PREFIXES =
  "btn|type|grid|frame|field|alert|chip|badge|tab|rule|nav|link|container|section|scrim|glass|mesh|slide|aspect|bg|text|border|rounded|gap|px|py|mx|my|h|w|max-w|z";

const RULES = [
  {
    id: "hex-и-[…]",
    text: "Цвет числом, произвольное значение Tailwind или px/# в style=\"…\". Используйте токены (var(--…), утилиты из global.css).",
    test: (line) => /#[0-9a-fA-F]{3,8}\b|\[[0-9.]+(px|rem|em)\]|style="[^"]*(px|#)/.test(line),
  },
  {
    id: "px",
    text: "px запрещены (кроме 0px и атрибута sizes). Отступы ритма — токены, геометрия компонента — rem.",
    test: (line) => !line.includes("sizes=") && /(^|[^0-9.a-zA-Z_-])([1-9][0-9]*|[0-9]*\.[0-9]+)px\b/.test(line),
  },
  {
    id: "длительность-числом",
    only: ".astro",
    text: "Длительность или задержка числом (ms, s). Используйте var(--duration-…), var(--stagger-…), var(--…-delay); нужного нет — сначала токен.",
    test: (line) => /(^|[^0-9.a-zA-Z_-])([1-9][0-9]*|[0-9]*\.[0-9]+)(ms|s)\b/.test(line),
  },
  {
    id: "класс-из-частей",
    text: "Имя утилиты собрано из частей (например btn-${variant}): Tailwind его не найдёт. Пишите имя целиком (карта вариантов, как в Button.astro).",
    test: (line) => new RegExp("(^|[\\s\"'`{(])(" + UTILITY_PREFIXES + ")-\\$\\{").test(line),
  },
];

const isComment = (line) => /^\s*(\/\/|\/\*|\*|<!--|\{\/\*)/.test(line);
const rel = (p) => relative(ROOT, p).split(sep).join("/");

function inScope(abs) {
  const r = rel(abs);
  return !r.startsWith("..") && SCOPE.some((d) => r === d || r.startsWith(d + "/")) && EXT.has(extname(abs));
}

function walk(abs, out) {
  if (!existsSync(abs)) return out;
  const st = statSync(abs);
  if (st.isFile()) {
    if (EXT.has(extname(abs))) out.push(abs);
    return out;
  }
  for (const name of readdirSync(abs)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    walk(join(abs, name), out);
  }
  return out;
}

function lintFile(abs) {
  const found = [];
  const lines = readFileSync(abs, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (isComment(line)) return;
    for (const rule of RULES) {
      if (rule.only && extname(abs) !== rule.only) continue;
      if (rule.test(line)) found.push({ file: rel(abs), line: i + 1, rule, src: line.trim().slice(0, 140) });
    }
  });
  return found;
}

// Сверка tokens.json и global.css: длительности и цвета палитры должны совпадать
function tokenSync() {
  const tokensPath = join(ROOT, "tokens.json");
  const cssPath = join(ROOT, "src/styles/global.css");
  if (!existsSync(tokensPath) || !existsSync(cssPath)) return [];
  const problems = [];
  let tokens;
  try {
    tokens = JSON.parse(readFileSync(tokensPath, "utf8"));
  } catch (e) {
    return [`tokens.json не читается как JSON: ${e.message}`];
  }
  const css = readFileSync(cssPath, "utf8");
  const cssVar = (name) => {
    const m = css.match(new RegExp(`${name.replace(/[-]/g, "\\-")}:\\s*([^;]+);`));
    return m ? m[1].trim() : null;
  };
  for (const [key, tok] of Object.entries(tokens?.primitive?.duration ?? {})) {
    if (key.startsWith("$")) continue;
    const want = `${tok.$value.value}${tok.$value.unit}`;
    const got = cssVar(`--duration-${key}`) ?? cssVar(`--${key}`);
    if (got !== want) problems.push(`длительность ${key}: tokens.json ${want}, global.css ${got ?? "нет переменной"}`);
  }
  const walkColors = (node, path) => {
    for (const [k, v] of Object.entries(node ?? {})) {
      if (k.startsWith("$")) continue;
      if (v && v.$type === "color" && v.$value?.hex) {
        const name = `--palette-${[...path, k].join("-")}`;
        const got = cssVar(name);
        if (!got || got.toLowerCase() !== v.$value.hex.toLowerCase())
          problems.push(`цвет ${[...path, k].join(".")}: tokens.json ${v.$value.hex}, global.css ${got ?? "нет переменной " + name}`);
      } else if (v && typeof v === "object") walkColors(v, [...path, k]);
    }
  };
  walkColors(tokens?.primitive?.color, []);
  return problems;
}

function print(found, write) {
  for (const f of found) write(`${f.file}:${f.line}  [${f.rule.id}] ${f.rule.text}\n    ${f.src}\n`);
}

async function hookMode() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  let input;
  try {
    input = JSON.parse(raw || "{}");
  } catch {
    process.exit(0);
  }
  const filePath = input?.tool_input?.file_path;
  if (!filePath) process.exit(0);
  const abs = resolve(input.cwd ?? ROOT, filePath);
  const r = rel(abs);

  // Изменён токен: напомнить о синхронизации (не ошибка, текст попадает в контекст агента)
  if (r === "tokens.json" || r === "src/styles/global.css") {
    const problems = tokenSync();
    if (problems.length) {
      process.stderr.write(
        `ds-lint: tokens.json и src/styles/global.css расходятся. Исправьте второй файл и добавьте запись в CHANGELOG.md (процедура .claude/skills/ds-token/SKILL.md):\n- ${problems.join("\n- ")}\n`,
      );
      process.exit(2);
    }
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PostToolUse",
          additionalContext: `Изменён ${r}. Если значение токена новое или другое — обновите парный файл (tokens.json ↔ global.css), блок @source inline для новой утилиты и CHANGELOG.md.`,
        },
      }),
    );
    process.exit(0);
  }

  if (!existsSync(abs) || !inScope(abs)) process.exit(0);
  const found = lintFile(abs);
  if (!found.length) process.exit(0);
  process.stderr.write(`ds-lint: в ${r} нарушены правила дизайн-системы. Исправьте эти строки:\n`);
  print(found, (s) => process.stderr.write(s));
  process.exit(2);
}

function cliMode(args) {
  const targets = args.length ? args.map((a) => resolve(process.cwd(), a)) : SCOPE.map((d) => join(ROOT, d));
  const files = targets.flatMap((t) => walk(t, []));
  const found = files.flatMap(lintFile);
  const sync = args.length ? [] : tokenSync();
  print(found, (s) => process.stdout.write(s));
  if (sync.length) process.stdout.write(`Расхождения tokens.json и src/styles/global.css:\n- ${sync.join("\n- ")}\n`);
  const total = found.length + sync.length;
  process.stdout.write(total ? `\nНарушений: ${total} (файлов проверено: ${files.length})\n` : `Нарушений нет (файлов проверено: ${files.length})\n`);
  process.exit(total ? 1 : 0);
}

const args = process.argv.slice(2);
if (args.includes("--hook")) await hookMode();
else cliMode(args);
