// Rewrites the rows between the PR-STATUS markers in README.md with the live
// state of each pull request (integrado / em análise / fechado).
// Usage: GITHUB_TOKEN=... node scripts/update-pr-status.mjs
import { readFileSync, writeFileSync } from 'fs';

const README = 'README.md';
const START = '<!-- PR-STATUS:start -->';
const END = '<!-- PR-STATUS:end -->';

// AncientBeast has its own live badges in the README, so it is not listed here.
const PRS = [
	{ project: 'Ant Design', repo: 'ant-design/ant-design', number: 60002, work: 'Tradução pt-BR (textos de acessibilidade que faltavam e correções) e QA de PRs e bugs na versão 6, com medições publicadas nas issues' },
	{ project: 'Bruno', repo: 'usebruno/bruno', number: 9959, work: 'Botão de copiar do "Generate Code" aparecendo só ao passar o mouse' },
	{ project: 'Flowise', repo: 'FlowiseAI/Flowise', number: 6580, work: 'Menu lateral sincronizado com a rota ao clicar no logo' },
	{ project: 'task_manager', repo: 'Navashub/task_manager', number: 18, work: 'Paginação nos endpoints de tarefas e usuários' },
];

const headers = {
	Accept: 'application/vnd.github+json',
	Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
};

async function statusOf({ repo, number }) {
	const res = await fetch(`https://api.github.com/repos/${repo}/pulls/${number}`, { headers });
	if (!res.ok) throw new Error(`${repo}#${number}: HTTP ${res.status}`);
	const pr = await res.json();
	if (pr.merged) return '✅ Integrado';
	if (pr.state === 'open') return '🔍 Em análise';
	return '❌ Fechado';
}

const rows = [];
for (const pr of PRS) {
	const label = await statusOf(pr);
	const url = `https://github.com/${pr.repo}/pull/${pr.number}`;
	rows.push(`| **[${pr.project}](https://github.com/${pr.repo})** | ${pr.work} | [${label}](${url}) |`);
}

const readme = readFileSync(README, 'utf8');
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from === -1 || to === -1 || to < from) {
	throw new Error('markers not found in README.md');
}
const block = [START, ...rows].join('\n') + '\n';
writeFileSync(README, readme.slice(0, from) + block + readme.slice(to));
console.log(rows.join('\n'));
