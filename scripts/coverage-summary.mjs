import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

const metrics = [
  ["statements", "Statements"],
  ["branches", "Branches"],
  ["functions", "Functions"],
  ["lines", "Lines"],
];

const summary = JSON.parse(
  await readFile(
    new URL("../coverage/coverage-summary.json", import.meta.url),
    "utf8",
  ),
);
const sourceRoot = path.resolve(import.meta.dirname, "../src");

function layerOf(file) {
  const parts = path.relative(sourceRoot, file).split(path.sep);
  return parts.length > 1 ? parts[0] : "(raiz)";
}

function emptyTotals() {
  return Object.fromEntries(
    metrics.map(([metric]) => [metric, { covered: 0, total: 0 }]),
  );
}

const layers = new Map();
for (const [file, coverage] of Object.entries(summary)) {
  if (file === "total") continue;
  const layer = layerOf(file);
  const totals = layers.get(layer) ?? emptyTotals();
  for (const [metric] of metrics) {
    totals[metric].covered += coverage[metric].covered;
    totals[metric].total += coverage[metric].total;
  }
  layers.set(layer, totals);
}

function percent({ covered, total }) {
  return total === 0 ? "—" : `${((100 * covered) / total).toFixed(1)}%`;
}

function row(name, totals) {
  const cells = metrics.map(([metric]) => percent(totals[metric]));
  return `| ${name} | ${cells.join(" | ")} |`;
}

const markdown = [
  "## Cobertura de código",
  "",
  `| Camada | ${metrics.map(([, label]) => label).join(" | ")} |`,
  `|---|${metrics.map(() => "---:").join("|")}|`,
  ...[...layers]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([layer, totals]) => row(`\`${layer}\``, totals)),
  row("**Total**", summary.total),
  "",
  "",
].join("\n");

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
} else {
  process.stdout.write(markdown);
}
