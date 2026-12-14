// Plugin entry. The UI fetches the spec and sends it here. This side reads and writes the Figma file.
import { takeSnapshot, syncFromCode } from './figma.js';
import { compare, summarize } from './compare.js';
import { buildProposal, describeChange } from './propose.js';

const PROPOSAL_FORM = 'https://github.com/jc575/design-system-ai-demo/issues/new?template=token-proposal.yml';

figma.showUI(__html__, { width: 460, height: 560, themeColors: true });

figma.ui.onmessage = async (msg) => {
  try {
    if (msg.type === 'snapshot') {
      const snap = await takeSnapshot({ compact: true });
      figma.ui.postMessage({ type: 'snapshot', snapshot: snap });
    }
    if (msg.type === 'audit') {
      const snap = await takeSnapshot();
      const findings = compare(msg.spec, snap);
      figma.ui.postMessage({ type: 'audit', findings, summary: summarize(findings), specHash: msg.spec.hash, snapshotHash: snap.syncedHash });
    }
    if (msg.type === 'propose') {
      // Figma to code: list what the designer changed against the published spec. Nothing in the file changes.
      const snap = await takeSnapshot();
      const proposal = buildProposal(msg.spec, snap, { note: msg.note || '' });
      figma.ui.postMessage({ type: 'propose', proposal, lines: proposal.changes.map(describeChange) });
    }
    if (msg.type === 'open-form') figma.openExternal(PROPOSAL_FORM);
    if (msg.type === 'sync') {
      const result = await syncFromCode(msg.spec, { dryRun: !msg.apply });
      if (msg.apply) {
        figma.root.setSharedPluginData('ds.parity', 'syncedHash', msg.spec.hash);
        await logSync(msg.spec, result);
      }
      figma.ui.postMessage({ type: 'sync', result, applied: !!msg.apply });
    }
  } catch (e) {
    figma.ui.postMessage({ type: 'error', message: String(e && e.message ? e.message : e) });
  }
};

/** One line in the file's Changelog page per applied sync, so the history lives where designers look. */
async function logSync(spec, result) {
  const page = figma.root.children.find((p) => p.name === '↪ Changelog');
  if (!page) return;
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  let log = page.findOne((n) => n.type === 'TEXT' && n.name === 'Sync log');
  if (!log) { log = figma.createText(); log.name = 'Sync log'; log.characters = 'Sync log'; log.x = 0; log.y = 800; page.appendChild(log); }
  log.characters += `\n${new Date().toISOString().slice(0, 10)}  code ${spec.hash} (v${spec.version}): ${result.created} created, ${result.updated} updated`;
}
