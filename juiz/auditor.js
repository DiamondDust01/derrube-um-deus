/* O auditor: bot que verifica vínculos de conta GitHub, assinaturas ECDSA P-256, revogações e títulos reservados.
   Nenhuma senha ou token entra no jogo. O jogador prova que é dono da chave do aparelho (assinando com a chave
   não-exportável do D.Guarda) E prova que é dono da conta GitHub (abrindo uma Issue com a própria conta — o campo
   issue.user.login vem direto da API autenticada do GitHub, impossível de falsificar). */
'use strict';
const crypto = require('crypto'), { webcrypto } = crypto;

const DONO = 'DiamondDust01';
const TITULOS_RESERVADOS = Object.freeze({
  criador: Object.freeze([DONO]),
});
const JANELA_TS = 24 * 3600 * 1000;      // vínculo vale por 24 h após gerado
const FOLGA_FUTURO = 5 * 60 * 1000;      // tolerância de relógio: 5 min
const MAX_NONCES = 5000;
const MAX_CHAVES = 10000;
const RE_ID = /^[0-9a-f]{32}$/;
const RE_NONCE = /^[0-9a-f]{32}$/;
const RE_GH = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i;
const CURVA = { name: 'ECDSA', namedCurve: 'P-256' };
const ASSINA = { name: 'ECDSA', hash: 'SHA-256' };

const hex = b => Buffer.from(b).toString('hex');
const deB64 = t => Buffer.from(t, 'base64');
const idDePub = pub => {
  try {
    const b = deB64(pub);
    if (b.length !== 65 || b[0] !== 4) return '';
    return crypto.createHash('sha256').update(b).digest('hex').slice(0, 32);
  } catch (e) { return ''; }
};
const fraseVinculo = o => ['DUD-VINCULO', 'v1', o.gh, o.id, o.pub, o.ts, o.nonce].join('|');
const fraseRevoga = o => ['DUD-REVOGA', 'v1', o.gh, o.id, o.ts, o.nonce].join('|');

async function confereAssinatura(texto, sigB64, pubB64) {
  try {
    const pub = deB64(pubB64), sig = deB64(sigB64);
    if (pub.length !== 65 || pub[0] !== 4 || sig.length < 60 || sig.length > 80) return false;
    const k = await webcrypto.subtle.importKey('raw', pub, CURVA, false, ['verify']);
    return await webcrypto.subtle.verify(ASSINA, k, sig, new TextEncoder().encode(texto));
  } catch (e) { return false; }
}

const reservadoPara = (titulo, gh) => {
  const lista = TITULOS_RESERVADOS[titulo];
  if (!lista) return false;
  const g = String(gh || '').toLowerCase();
  return lista.some(u => u.toLowerCase() === g);
};
const titulosOficiaisDe = gh => Object.keys(TITULOS_RESERVADOS).filter(t => reservadoPara(t, gh));

/** Estrutura vazia e válida de verificados.json. */
function vazio(agora) {
  return {
    v: 1,
    em: agora || 0,
    chaves: {},
    reservados: { criador: [DONO] },
    nonces: [],
    integridade: '',
  };
}

/** Hash determinístico SHA-256 sobre as chaves e títulos reservados (permite detectar adulteração). */
function calculaIntegridade(verificados) {
  const chavesOrdenadas = {};
  for (const id of Object.keys(verificados.chaves || {}).sort()) {
    const e = verificados.chaves[id];
    chavesOrdenadas[id] = {
      gh: e.gh,
      pub: e.pub,
      titulos: [...(e.titulos || [])].sort(),
      desde: e.desde,
    };
  }
  const resOrdenado = {};
  for (const k of Object.keys(TITULOS_RESERVADOS).sort()) resOrdenado[k] = [...TITULOS_RESERVADOS[k]];
  return crypto.createHash('sha256').update(JSON.stringify({ v: 1, chaves: chavesOrdenadas, reservados: resOrdenado })).digest('hex');
}

const ehVinculo = p => !!p && typeof p === 'object' && !Array.isArray(p) && p.tipo === 'vinculo' && p.v === 1;
const ehRevoga = p => !!p && typeof p === 'object' && !Array.isArray(p) && p.tipo === 'revoga' && p.v === 1;

function validaEnvelopeComum(p, autorGh, verificados, agora) {
  if (typeof autorGh !== 'string' || !RE_GH.test(autorGh)) return 'autor';
  if (typeof p.gh !== 'string' || !RE_GH.test(p.gh)) return 'github';
  if (p.gh.toLowerCase() !== autorGh.toLowerCase()) return 'identidade';
  if (typeof p.id !== 'string' || !RE_ID.test(p.id)) return 'id';
  if (typeof p.nonce !== 'string' || !RE_NONCE.test(p.nonce)) return 'nonce';
  if (!Number.isInteger(p.ts) || p.ts < agora - JANELA_TS || p.ts > agora + FOLGA_FUTURO) return 'prazo';
  if (typeof p.a !== 'string' || p.a.length < 60 || p.a.length > 200) return 'assinatura';
  if (Array.isArray(verificados.nonces) && verificados.nonces.includes(p.nonce)) return 'repetido';
  return null;
}

/** Processa um pedido de vínculo de conta GitHub + chave do aparelho.
    Devolve { ok: true, motivo: 'vinculado', id, gh, titulos } ou { ok: false, motivo }. */
async function processaVinculo(p, autorGh, verificados, banidos, agora) {
  if (!ehVinculo(p)) return { ok: false, motivo: 'dados' };
  const erro = validaEnvelopeComum(p, autorGh, verificados, agora);
  if (erro) return { ok: false, motivo: erro };
  if (typeof p.pub !== 'string' || idDePub(p.pub) !== p.id) return { ok: false, motivo: 'chave' };
  const ban = new Set(((banidos && banidos.l) || []).map(x => x[0]));
  if (ban.has(p.id)) return { ok: false, motivo: 'banido' };
  if (!await confereAssinatura(fraseVinculo(p), p.a, p.pub)) return { ok: false, motivo: 'assinatura' };

  verificados.chaves = verificados.chaves || {};
  verificados.nonces = verificados.nonces || [];
  const ghNorm = autorGh.toLowerCase();
  const existente = verificados.chaves[p.id];
  if (existente && String(existente.gh).toLowerCase() !== ghNorm) return { ok: false, motivo: 'chave-em-uso' };

  // 1 conta GitHub = 1 chave ativa: ao vincular nova chave, revoga a antiga automaticamente
  for (const [oldId, entry] of Object.entries(verificados.chaves)) {
    if (oldId !== p.id && entry && String(entry.gh).toLowerCase() === ghNorm) delete verificados.chaves[oldId];
  }
  if (Object.keys(verificados.chaves).length >= MAX_CHAVES && !verificados.chaves[p.id]) return { ok: false, motivo: 'limite' };

  const titulos = titulosOficiaisDe(autorGh);
  verificados.chaves[p.id] = { gh: autorGh, pub: p.pub, titulos, desde: agora };
  verificados.nonces.push(p.nonce);
  if (verificados.nonces.length > MAX_NONCES) verificados.nonces.splice(0, verificados.nonces.length - MAX_NONCES);
  verificados.em = agora;
  verificados.reservados = { criador: [DONO] };
  verificados.integridade = calculaIntegridade(verificados);
  return { ok: true, motivo: 'vinculado', id: p.id, gh: autorGh, titulos };
}

/** Processa um pedido assinado de revogação de vínculo. */
async function processaRevoga(p, autorGh, verificados, agora) {
  if (!ehRevoga(p)) return { ok: false, motivo: 'dados' };
  const erro = validaEnvelopeComum(p, autorGh, verificados, agora);
  if (erro) return { ok: false, motivo: erro };
  verificados.chaves = verificados.chaves || {};
  const entry = verificados.chaves[p.id];
  if (!entry || String(entry.gh).toLowerCase() !== autorGh.toLowerCase()) return { ok: false, motivo: 'nao-encontrado' };
  if (!await confereAssinatura(fraseRevoga(p), p.a, entry.pub)) return { ok: false, motivo: 'assinatura' };

  delete verificados.chaves[p.id];
  verificados.nonces = verificados.nonces || [];
  verificados.nonces.push(p.nonce);
  if (verificados.nonces.length > MAX_NONCES) verificados.nonces.splice(0, verificados.nonces.length - MAX_NONCES);
  verificados.em = agora;
  verificados.integridade = calculaIntegridade(verificados);
  return { ok: true, motivo: 'revogado', id: p.id, gh: autorGh };
}

/** Audita todo o registro verificados.json:
    - remove chaves banidas
    - valida formato e hash pub -> id
    - remove duplicatas de login GitHub (mantém a mais recente)
    - garante que nenhum título reservado fique fora da whitelist imutável
    - recalcula o hash de integridade SHA-256 */
function audita(verificados, banidos, agora) {
  const relatorio = [];
  let alterado = false;
  if (!verificados || verificados.v !== 1 || typeof verificados.chaves !== 'object' || Array.isArray(verificados.chaves)) {
    return { alterado: false, relatorio: ['estrutura-invalida'] };
  }
  const ban = new Set(((banidos && banidos.l) || []).map(x => x[0]));
  const porGh = new Map();

  for (const [id, entry] of Object.entries(verificados.chaves)) {
    if (!RE_ID.test(id) || !entry || typeof entry !== 'object') {
      delete verificados.chaves[id]; relatorio.push(`removido-formato:${id}`); alterado = true; continue;
    }
    if (ban.has(id)) {
      delete verificados.chaves[id]; relatorio.push(`removido-banido:${id}`); alterado = true; continue;
    }
    if (typeof entry.gh !== 'string' || !RE_GH.test(entry.gh) || typeof entry.pub !== 'string' || idDePub(entry.pub) !== id) {
      delete verificados.chaves[id]; relatorio.push(`removido-chave-invalida:${id}`); alterado = true; continue;
    }
    const desde = Number.isFinite(entry.desde) ? entry.desde : 0;
    const ghNorm = entry.gh.toLowerCase();
    const prev = porGh.get(ghNorm);
    if (prev) {
      if (desde > prev.desde) {
        delete verificados.chaves[prev.id]; relatorio.push(`dedup-gh:${prev.id}`); porGh.set(ghNorm, { id, desde });
      } else {
        delete verificados.chaves[id]; relatorio.push(`dedup-gh:${id}`);
      }
      alterado = true;
      continue;
    }
    porGh.set(ghNorm, { id, desde });

    // Garante títulos reservados estritamente conforme a whitelist imutável
    const esperados = titulosOficiaisDe(entry.gh);
    const atuais = Array.isArray(entry.titulos) ? entry.titulos : [];
    const limpos = [...new Set([...atuais.filter(t => !TITULOS_RESERVADOS[t] || reservadoPara(t, entry.gh)), ...esperados])].sort();
    if (JSON.stringify([...atuais].sort()) !== JSON.stringify(limpos)) {
      entry.titulos = limpos; relatorio.push(`titulos-ajustados:${id}`); alterado = true;
    }
  }

  const resEsperado = { criador: [DONO] };
  if (JSON.stringify(verificados.reservados) !== JSON.stringify(resEsperado)) {
    verificados.reservados = resEsperado; alterado = true;
  }
  const hash = calculaIntegridade(verificados);
  if (verificados.integridade !== hash) {
    verificados.integridade = hash; alterado = true;
  }
  if (alterado && agora) verificados.em = agora;
  return { alterado, relatorio };
}

module.exports = {
  DONO,
  TITULOS_RESERVADOS,
  JANELA_TS,
  vazio,
  idDePub,
  fraseVinculo,
  fraseRevoga,
  confereAssinatura,
  calculaIntegridade,
  titulosOficiaisDe,
  ehVinculo,
  ehRevoga,
  processaVinculo,
  processaRevoga,
  audita,
  hex,
};
