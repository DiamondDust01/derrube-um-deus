/* O juiz. Recebe envelopes lacrados (pelos pontos de encontro das salas ou por uma issue), refaz cada luta e atualiza banidos.json e placar.json.
   Só bane com duas lutas diferentes provadas contra o mesmo aparelho, e no máximo 20 por dia. Quem denuncia não consegue inventar uma prova:
   ela só vale com a assinatura do próprio aparelho acusado. Para perdoar alguém, tire a linha de banidos.json e ponha o nome em juiz/perdoados.json.
   Um recorde só entra no placar se a luta, refeita com os comandos, termina em vitória naquele tempo. Para tirar uma linha do placar, ponha a
   etiqueta dela (o quinto campo da linha) em juiz/apagados.json. As regras do jogo vêm cifradas em juiz.bin; a chave é o segredo CHAVE_DO_JUIZ do repositório. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib'), auditor = require('./auditor.js');
const AQUI = __dirname, RAIZ = path.join(AQUI, '..'), POR_DIA = 20, POR_VEZ = 300, DIA = 864e5, TEMPO = 7 * 6e4, POR_CORREIO = 100, TETO_DO_MES = 4e6;
const le = (f, p) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return p; } };

function abre(segredo) {
  const s = JSON.parse(Buffer.from(segredo.trim(), 'base64').toString()), b = fs.readFileSync(path.join(AQUI, 'juiz.bin')), d = crypto.createDecipheriv('aes-256-gcm', Buffer.from(s.pacote, 'hex'), b.subarray(0, 12)); d.setAuthTag(b.subarray(-16));
  const R = {}; new Function('RAIZ_PRIVADA', 'self', zlib.inflateRawSync(Buffer.concat([d.update(b.subarray(12, -16)), d.final()])).toString('utf8'))(R, globalThis);
  return Object.assign(R['juiz'], { chave: s.chave, publica: s.publica });
}
/** Recolhe as provas guardadas nos relés, juntando as partes. */
async function dosReles(J, desde, reles) {
  const partes = new Map(), caixa = await J.caixa(J.publica);
  await Promise.all(reles.map(u => new Promise(ok => {
    let w; const fim = () => { clearTimeout(t); try { w.close(); } catch (e) { /* já fechado */ } ok(); }, t = setTimeout(fim, 15000);
    try { w = new WebSocket(u); } catch (e) { return fim(); }
    w.onopen = () => w.send(JSON.stringify(['REQ', 'p', { kinds: [4817], '#t': [caixa], since: Math.floor(desde / 1000), limit: 500 }])); w.onerror = w.onclose = fim;
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m[0] === 'EOSE') return fim(); if (m[0] !== 'EVENT' || !m[2] || typeof m[2].content !== 'string' || m[2].content.length > 40000) return;
      try { const o = JSON.parse(m[2].content), n = o.n | 0, i = o.i | 0; if (!/^[0-9a-f]{16}$/.test(o.p) || n < 1 || n > 60 || i < 0 || i >= n || typeof o.x !== 'string' || partes.size > 2000) return; const k = m[2].pubkey + o.p + n, q = partes.get(k) || { n, l: [] }; q.l[i] = o.x; partes.set(k, q); } catch (x) { /* lixo */ } };
  })));
  return [...partes.values()].filter(q => q.l.filter(x => x).length === q.n).map(q => q.l.join(''));
}
/** As issues abertas que trazem uma prova. */
const API = (process.env.GITHUB_API_URL || 'https://api.github.com') + '/repos/' + process.env.GITHUB_REPOSITORY;
const gh = (rota, o) => fetch(API + rota, Object.assign({ headers: { authorization: 'Bearer ' + process.env.GITHUB_TOKEN, accept: 'application/vnd.github+json', 'user-agent': 'juiz' } }, o)).then(r => (r.ok ? r.json() : null)).catch(() => null);
async function dasIssues() { if (!process.env.GITHUB_TOKEN || !process.env.GITHUB_REPOSITORY) return []; const l = await gh('/issues?state=open&per_page=50'); return (l || []).filter(x => !x.pull_request && typeof x.body === 'string' && x.body.includes('PROVA1.')).map(x => ({ n: x.number, t: x.body, autor: (x.user && x.user.login) || '' })); }
async function responde(n, texto) { await gh(`/issues/${n}/comments`, { method: 'POST', body: JSON.stringify({ body: texto }) }); await gh(`/issues/${n}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) }); }

/** Julga uma lista de envelopes. Muda `casos`, `banidos` e `placar`; devolve o veredito de cada um. `apagados`: etiquetas que não aparecem. */
async function julga(J, provas, casos, banidos, perdoados, agora, placar, apagados, cartas, verificados, autores) {
  const r = [], comeco = Date.now(); let feitas = 0;
  for (let i = 0; i < provas.length; i++) {
    const t = provas[i], autor = Array.isArray(autores) ? (autores[i] || '') : '';
    const h = crypto.createHash('sha256').update(t).digest('hex').slice(0, 24); if (casos.vistos.includes(h)) { r.push('repetida'); continue; }
    if (feitas++ >= POR_VEZ || Date.now() - comeco > TEMPO) { r.push('fica para a próxima'); continue; }
    const limite = Date.now() + 45000; let v = { culpado: false, motivo: 'dados' };
    try {
      const p = await J.deslacra(t, J.chave), folga = () => { if (Date.now() > limite) throw new Error('demorou demais'); };
      if (ehComentario(p)) { if (cartas && cartas.length < POR_CORREIO) { cartas.push(/PROVA1\.[A-Za-z0-9+/=]+/.exec(t)[0]); v = { culpado: false, motivo: 'comentario' }; } else { r.push('fica para a próxima'); continue; } }
      else if (verificados && auditor.ehVinculo(p)) { const q = await auditor.processaVinculo(p, autor, verificados, banidos, agora); v = { culpado: false, motivo: q.ok ? 'vinculado' : 'vinculo: ' + q.motivo }; }
      else if (verificados && auditor.ehRevoga(p)) { const q = await auditor.processaRevoga(p, autor, verificados, agora); v = { culpado: false, motivo: q.ok ? 'revogado' : 'vinculo: ' + q.motivo }; }
      else if (p && placar && J.eh(p)) { const q = await J.recorde(p, folga, agora); v = { culpado: false, motivo: q.ok ? J.poe(placar.l[q.lista] || (placar.l[q.lista] = []), q.linha) : 'recorde: ' + q.motivo }; }
      else if (p) v = await J.julga(p, folga);
    } catch (e) { v = { culpado: false, motivo: 'dados' }; }
    casos.vistos.push(h); if (casos.vistos.length > 4000) casos.vistos.splice(0, 1000);
    if (v.culpado) { const c = casos.casos[v.id] || (casos.casos[v.id] = { z: v.z, L: [], dia: agora }); if (!c.L.includes(v.L)) c.L.push(v.L); c.z = v.z; }
    r.push(v.culpado ? 'culpado' : v.motivo);
  }
  const ja = new Set(banidos.l.map(x => x[0])); let hoje = banidos.l.filter(x => agora - x[2] < DIA).length;
  for (const id in casos.casos) { const c = casos.casos[id]; if (c.L.length < 2 || ja.has(id) || perdoados.includes(id) || hoje >= POR_DIA) continue; banidos.l.push([id, c.z, agora, 'luta alterada']); banidos.em = agora; hoje++; }
  for (const id in casos.casos) if (casos.casos[id].L.length < 2 && agora - casos.casos[id].dia > 180 * DIA) delete casos.casos[id];       // uma luta só, velha: esquece
  if (verificados) auditor.audita(verificados, banidos, agora);
  if (placar) {
    const fora = new Set(apagados || []); for (const x of banidos.l) fora.add(await J.etiqueta(x[0]));
    for (const k of J.listas) placar.l[k] = (placar.l[k] || []).filter(l => !fora.has(l[4]));
  }
  return r;
}
/** Um comentário de quem joga (js/rede/opiniao.js). O juiz só confere que é um e guarda o envelope fechado, como chegou. */
const ehComentario = p => Array.isArray(p) && p[0] === 'comentario' && p[1] === 1 && typeof p[3] === 'string' && p[3].length > 0 && p[3].length <= 1500 && JSON.stringify(p).length < 8000;
/** Um arquivo por mês em comentarios/, uma linha por envelope: comprimido e cifrado. O dono abre com node ferramentas/comentarios.js. */
function guardaCartas(cartas, agora, pasta) {
  if (!cartas.length) return; fs.mkdirSync(pasta, { recursive: true }); const f = path.join(pasta, new Date(agora).toISOString().slice(0, 7) + '.txt'), ha = fs.existsSync(f) ? fs.statSync(f).size : 0;
  if (ha < TETO_DO_MES) fs.appendFileSync(f, cartas.join('\n') + '\n');
}
module.exports = { abre, julga, dosReles, guardaCartas };
if (require.main !== module) return;

(async () => {
  if (!process.env.CHAVE_DO_JUIZ) { console.log('Falta o segredo CHAVE_DO_JUIZ no repositório. Nada foi julgado.'); return; }
  const J = abre(process.env.CHAVE_DO_JUIZ), fB = path.join(RAIZ, 'banidos.json'), fC = path.join(AQUI, 'casos.json'), fV = path.join(RAIZ, 'verificados.json'), agora = Date.now();
  const banidos = le(fB, { v: 1, em: 0, l: [] }), casos = Object.assign({ v: 1, em: 0, vistos: [], casos: {} }, le(fC, {})), perdoados = le(path.join(AQUI, 'perdoados.json'), []), fP = path.join(RAIZ, 'placar.json'), placar = le(fP, { v: 1, em: 0, l: {} }), verificados = Object.assign(auditor.vazio(agora), le(fV, {})), antes = [JSON.stringify(banidos), JSON.stringify(casos), JSON.stringify(placar.l), JSON.stringify(verificados)];
  const issues = await dasIssues(), reles = process.env.RELES ? process.env.RELES.split(' ') : J.reles, soltas = await dosReles(J, Math.max(agora - 20 * DIA, casos.em - DIA), reles);
  const cartas = [], r = await julga(J, [...issues.map(x => x.t), ...soltas], casos, banidos, perdoados, agora, placar, le(path.join(AQUI, 'apagados.json'), []), cartas, verificados, issues.map(x => x.autor)), conta = {}; guardaCartas(cartas, agora, path.join(RAIZ, 'comentarios')); for (const x of r) conta[x] = (conta[x] || 0) + 1;
  const FALA = { comentario: 'Recebido e guardado. Obrigado por ajudar o jogo.', vinculado: 'Conta verificada e chave vinculada com segurança. Se houver título oficial para esta conta, ele já foi registrado.', revogado: 'Vínculo revogado com sucesso.', culpado: 'Prova confirmada: a luta foi alterada nesse aparelho. Obrigado. O banimento vem quando houver duas lutas provadas.', inocente: 'A luta bate com os comandos. Não houve trapaça.', repetida: 'Essa prova já foi julgada.', versao: 'Essa prova é de outra versão do jogo e não pode mais ser refeita.', entrou: 'Luta conferida: o tempo entrou no placar.', somou: 'Luta conferida: o nome entrou na linha do grupo.', pior: 'Luta conferida, mas este aparelho já tem um tempo melhor nessa lista.', fora: 'Luta conferida, mas o tempo não alcança os cem melhores.' };
  for (let i = 0; i < issues.length; i++) if (r[i] !== 'fica para a próxima') await responde(issues[i].n, FALA[r[i]] || (r[i].startsWith('vinculo: ') ? 'Pedido de vínculo recusado (' + r[i].slice(9) + '). Gere um novo envelope no jogo e tente novamente.' : 'A prova está incompleta ou foi alterada.'));
  if (JSON.stringify(casos) !== antes[1] || agora - casos.em > 7 * DIA) { casos.em = agora; fs.writeFileSync(fC, JSON.stringify(casos)); } if (JSON.stringify(banidos) !== antes[0]) fs.writeFileSync(fB, JSON.stringify(banidos));
  if (!placar.em || JSON.stringify(placar.l) !== antes[2]) { placar.em = agora; fs.writeFileSync(fP, JSON.stringify(placar)); }
  if (!verificados.em || JSON.stringify(verificados) !== antes[3]) fs.writeFileSync(fV, JSON.stringify(verificados));
  console.log(`${r.length} envelopes:`, JSON.stringify(conta), `| banidos: ${banidos.l.length} | verificados: ${Object.keys(verificados.chaves).length}`); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
