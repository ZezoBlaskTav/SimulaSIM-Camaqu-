import {
  AUDITORIA_MINUTA,
  AuditoriaMinutaItem,
  GRAVIDADE_FAIXAS,
  Gravidade,
  INFRACOES_ART_129,
  InfracaoDecreto,
  TemaInfracao,
} from './decretoData';
import { LeiArtigo, parseLei2775Text } from './lei2775Data';

export type NormaTipo = 'minuta_decreto' | 'decreto_vigente' | 'lei' | 'norma_complementar';

export const NORMA_TIPO_LABELS: Record<NormaTipo, string> = {
  minuta_decreto: 'Minuta de Decreto',
  decreto_vigente: 'Decreto Vigente',
  lei: 'Lei (Municipal / Estadual / Federal)',
  norma_complementar: 'Instrução Normativa / Portaria',
};

export interface NormativeParameters {
  totalArtigos: number;
  tetoPequenoPorteM2: number;
  tetoMicroqueijariaLitros: number;
  prazoDefesaDiasUteis: number;
  prazoContraprovaHoras: number;
  valorMinUrm: number;
  valorMaxUrm: number;
  faixasUrm: Record<Gravidade, { min: number; max: number; incisos: string }>;
  prazoTransicaoAnos: number;
  transicaoDispositivos: string;
  decretoRevogado: string;
}

export interface NormaDocumento {
  id: string;
  titulo: string;
  tipo: NormaTipo;
  numeroAno: string;
  dataVersao: string;
  esfera: 'Municipal' | 'Estadual' | 'Federal';
  origemArquivo: string;
  pdfUrl?: string;
  textoIntegral: string;
  builtIn?: boolean;
  baselineKind?: 'minuta_2026_12_01' | 'minuta_2026_11_27' | 'custom';
  criadoEm: string;
  atualizadoEm: string;
  numPaginas?: number;
  artigos: LeiArtigo[];
  infracoesExtraidas: InfracaoDecreto[];
  auditoriaExtraida: AuditoriaMinutaItem[];
  parametros: NormativeParameters;
  notasResumo?: string;
}

export interface ArticleDiffEntry {
  numero: number;
  rotulo: string;
  status: 'adicionado' | 'removido' | 'alterado';
  textoAnterior: string;
  textoNovo: string;
}

export const ACERVO_DOCS_STORAGE_KEY = 'simulasim_acervo_docs_v1';
export const ACTIVE_DECRETO_STORAGE_KEY = 'simulasim_active_decreto_id_v1';
export const ACTIVE_LEIS_STORAGE_KEY = 'simulasim_active_lei_ids_v1';
export const LEI_LEGACY_STORAGE_KEY = 'simulasim_lei_2775_raw';

export const DEFAULT_NORMATIVE_PARAMETERS: NormativeParameters = {
  totalArtigos: 152,
  tetoPequenoPorteM2: 250,
  tetoMicroqueijariaLitros: 250,
  prazoDefesaDiasUteis: 15,
  prazoContraprovaHoras: 48,
  valorMinUrm: 10,
  valorMaxUrm: 500,
  faixasUrm: {
    leve: { ...GRAVIDADE_FAIXAS.leve },
    moderada: { ...GRAVIDADE_FAIXAS.moderada },
    grave: { ...GRAVIDADE_FAIXAS.grave },
    gravissima: { ...GRAVIDADE_FAIXAS.gravissima },
  },
  prazoTransicaoAnos: 1,
  transicaoDispositivos: 'arts. 13 a 17 e 68 a 92',
  decretoRevogado: 'Decreto nº 28.328, de 30 de outubro de 2025',
};

const AUDITORIA_MINUTA_2026_11_27: AuditoriaMinutaItem[] = [
  {
    id: 'aud-130',
    dispositivo: 'Art. 130, §§ 1º a 4º e § 6º, I',
    pagina: 'Págs. 62–63',
    severidade: 'alta',
    titulo: 'Remissão errada nos parágrafos classificatórios das infrações',
    textoAtual:
      '§ 1º São consideradas infrações leves aquelas compreendidas nos incisos I a IV do art. 130... (§§ 2º, 3º, 4º e § 6º I também citam art. 130).',
    problemaIdentificado:
      'O rol dos incisos I a L das infrações sanitárias está no Art. 129, e não no Art. 130. (Corrigido na revisão de 01/12/2026.)',
    sugestaoRedacao:
      'Substituir "do art. 130" por "do art. 129" nos §§ 1º a 4º e no § 6º I do art. 130.',
  },
  {
    id: 'aud-132',
    dispositivo: 'Art. 132, caput e § 1º',
    pagina: 'Pág. 64',
    severidade: 'alta',
    titulo: 'Remissão circular no caput do Art. 132 e remissão deslocada no § 1º',
    textoAtual:
      'Art. 132 Os valores das multas de que trata o inciso II do caput do art. 132... / § 1º ...na forma do art. 131.',
    problemaIdentificado:
      'A penalidade de multa está no Art. 131, II e a classificação no Art. 130. (Corrigido na revisão de 01/12/2026.)',
    sugestaoRedacao:
      'Alterar para "inciso II do caput do art. 131" e "na forma do art. 130".',
  },
  ...AUDITORIA_MINUTA,
];

export const BUILTIN_NORMA_DOCS: NormaDocumento[] = [
  {
    id: 'builtin-minuta-2026-12-01',
    titulo: 'Minuta do Decreto SIM Camaquã (Revisão 01/12/2026)',
    tipo: 'minuta_decreto',
    numeroAno: 'Minuta · Mem. nº 3.254/2026',
    dataVersao: '01/12/2026',
    esfera: 'Municipal',
    origemArquivo: 'decreto-minuta-copia-2026-12-01_09h23.pdf',
    pdfUrl: '/assets/aistudio/decreto-minuta-copia-2026-12-01_09h23_70bc88f1.pdf',
    textoIntegral: '',
    builtIn: true,
    baselineKind: 'minuta_2026_12_01',
    criadoEm: '01/12/2026 09:23',
    atualizadoEm: '01/12/2026 09:23',
    numPaginas: 69,
    artigos: [],
    infracoesExtraidas: INFRACOES_ART_129,
    auditoriaExtraida: AUDITORIA_MINUTA,
    parametros: { ...DEFAULT_NORMATIVE_PARAMETERS },
    notasResumo:
      'Versão revisada em 01/12/2026: corrigiu as remissões dos arts. 130 e 132 para o art. 129/131 e ajustou a regra de transição do art. 149 (arts. 13 a 17 e 68 a 92).',
  },
  {
    id: 'builtin-minuta-2026-11-27',
    titulo: 'Minuta do Decreto SIM Camaquã (Versão 27/11/2026)',
    tipo: 'minuta_decreto',
    numeroAno: 'Minuta Anterior · Mem. nº 3.254/2026',
    dataVersao: '27/11/2026',
    esfera: 'Municipal',
    origemArquivo: 'decreto-minuta-copia-2026-11-27_14h59.pdf',
    pdfUrl: '/assets/aistudio/decreto-minuta-copia-2026-11-27_14h59__1__eab40941.pdf',
    textoIntegral: '',
    builtIn: true,
    baselineKind: 'minuta_2026_11_27',
    criadoEm: '27/11/2026 14:59',
    atualizadoEm: '27/11/2026 14:59',
    numPaginas: 69,
    artigos: [],
    infracoesExtraidas: INFRACOES_ART_129,
    auditoriaExtraida: AUDITORIA_MINUTA_2026_11_27,
    parametros: {
      ...DEFAULT_NORMATIVE_PARAMETERS,
      transicaoDispositivos: 'arts. 13 a 18 e 70 a 93',
    },
    notasResumo:
      'Versão anterior (27/11/2026) mantida para comparação histórica com a revisão de 01/12/2026.',
  },
];

const ROMAN_MAP: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
};

export function romanToNumber(roman: string): number {
  const s = roman.trim().toUpperCase();
  if (!s || !/^[IVXLCD]+$/.test(s)) return 0;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = ROMAN_MAP[s[i]] ?? 0;
    const next = ROMAN_MAP[s[i + 1]] ?? 0;
    if (cur < next) {
      total -= cur;
    } else {
      total += cur;
    }
  }
  return total;
}

function inferTema(desc: string): TemaInfracao {
  const d = desc.toLowerCase();
  if (/fraude|adulter|falsific|embaraç|desacat|lacre|ardil|artifício|interdiç|suspensão/.test(d)) {
    return 'Fraude, Risco e Fiscalização';
  }
  if (/abate|ante mortem|post mortem|bem-estar|carcaça|insensibiliz/.test(d)) {
    return 'Abate e Bem-Estar';
  }
  if (/análise|laborat|contraprova|amostra|potabilidade|água/.test(d)) {
    return 'Análises Laboratoriais';
  }
  if (/rótulo|rotulagem|embalag|carimbo|selo|composição centesimal|validade|lote/.test(d)) {
    return 'Rotulagem e Embalagem';
  }
  if (/trânsito|transporte|procedência|barreira|interesse|intermunicipal|interestadual|equivalência/.test(d)) {
    return 'Trânsito e Procedência';
  }
  if (/construir|ampliar|reform|transfer|registro|estatístic|capacidade produtiva|alterar a formula/.test(d)) {
    return 'Registro e Alterações';
  }
  return 'Autocontrole e Higiene';
}

function extractFaixasUrm(
  texto: string
): Record<Gravidade, { min: number; max: number; incisos: string }> {
  const faixas: Record<Gravidade, { min: number; max: number; incisos: string }> = {
    leve: { ...GRAVIDADE_FAIXAS.leve },
    moderada: { ...GRAVIDADE_FAIXAS.moderada },
    grave: { ...GRAVIDADE_FAIXAS.grave },
    gravissima: { ...GRAVIDADE_FAIXAS.gravissima },
  };

  const matchTier = (pattern: RegExp, key: Gravidade) => {
    const m = texto.match(pattern);
    if (m) {
      const min = parseInt(m[1], 10);
      const max = parseInt(m[2], 10);
      if (!Number.isNaN(min) && !Number.isNaN(max) && max >= min) {
        faixas[key] = { ...faixas[key], min, max };
      }
    }
  };

  matchTier(/infraç(?:ões|ão)\s+leves?[^.\n]{0,80}?de\s+(\d+)\s*(?:\([^)]+\))?\s*a\s+(\d+)/i, 'leve');
  matchTier(/infraç(?:ões|ão)\s+moderadas?[^.\n]{0,80}?de\s+(\d+)\s*(?:\([^)]+\))?\s*a\s+(\d+)/i, 'moderada');
  matchTier(/infraç(?:ões|ão)\s+graves?[^.\n]{0,80}?de\s+(\d+)\s*(?:\([^)]+\))?\s*a\s+(\d+)/i, 'grave');
  matchTier(
    /infraç(?:ões|ão)\s+gravíssimas?[^.\n]{0,80}?de\s+(\d+)\s*(?:\([^)]+\))?\s*a\s+(\d+)/i,
    'gravissima'
  );

  // Tenta detectar faixas de incisos na classificacao (ex: "incisos I a IV")
  const matchIncRange = (pattern: RegExp, key: Gravidade) => {
    const m = texto.match(pattern);
    if (m) {
      faixas[key].incisos = `Incisos ${m[1].toUpperCase()} a ${m[2].toUpperCase()}`;
    }
  };
  matchIncRange(/infraç(?:ões|ão)\s+leves?[^.\n]{0,120}?incisos?\s+([IVXLCD]+)\s+a\s+([IVXLCD]+)/i, 'leve');
  matchIncRange(
    /infraç(?:ões|ão)\s+moderadas?[^.\n]{0,120}?incisos?\s+([IVXLCD]+)\s+a\s+([IVXLCD]+)/i,
    'moderada'
  );
  matchIncRange(/infraç(?:ões|ão)\s+graves?[^.\n]{0,120}?incisos?\s+([IVXLCD]+)\s+a\s+([IVXLCD]+)/i, 'grave');
  matchIncRange(
    /infraç(?:ões|ão)\s+gravíssimas?[^.\n]{0,120}?incisos?\s+([IVXLCD]+)\s+a\s+([IVXLCD]+)/i,
    'gravissima'
  );

  return faixas;
}

function parseInfracoesFromArticles(
  artigos: LeiArtigo[],
  faixas: Record<Gravidade, { min: number; max: number; incisos: string }>,
  textoCompleto: string
): InfracaoDecreto[] {
  // Procura artigo que tipifica infrações (contendo múltiplos incisos romanos e menção a "infração" ou "infrações")
  const candidatos = artigos
    .map((art) => {
      const matches = art.textoLiteral.match(/(?:^|\n|\s)([IVXLCD]{1,6})\s*[-–.]\s+/g) ?? [];
      return { art, count: matches.length };
    })
    .filter(
      ({ art, count }) =>
        count >= 5 &&
        /constitui\s+infraç|constituem\s+infraç|infrações\s+sanitárias|considera-se\s+infração/i.test(
          art.textoLiteral
        )
    )
    .sort((a, b) => b.count - a.count);

  const targetArt = candidatos[0]?.art;
  if (!targetArt) return [];

  // Determinar faixas numéricas de corte por gravidade
  const parseRangeNumbers = (label: string, fallback: [number, number]): [number, number] => {
    const m = label.match(/([IVXLCD]+)\s+a\s+([IVXLCD]+)/i);
    if (!m) return fallback;
    const a = romanToNumber(m[1]);
    const b = romanToNumber(m[2]);
    return a > 0 && b >= a ? [a, b] : fallback;
  };

  const [leveStart, leveEnd] = parseRangeNumbers(faixas.leve.incisos, [1, 4]);
  const [modStart, modEnd] = parseRangeNumbers(faixas.moderada.incisos, [5, 18]);
  const [graveStart, graveEnd] = parseRangeNumbers(faixas.grave.incisos, [19, 34]);

  const bloco = targetArt.textoLiteral;
  const incRegex = /(?:^|\n)\s*([IVXLCD]{1,6})\s*[-–]\s+([\s\S]*?)(?=(?:\n\s*[IVXLCD]{1,6}\s*[-–]\s+)|\n\s*§|\n\s*Parágrafo|\n\s*Art\.|$)/g;
  const items: InfracaoDecreto[] = [];
  let match: RegExpExecArray | null;

  while ((match = incRegex.exec(bloco)) !== null) {
    const inciso = match[1].toUpperCase();
    const num = romanToNumber(inciso);
    if (num <= 0 || num > 150) continue;

    let desc = match[2].replace(/\s+/g, ' ').trim();
    desc = desc.replace(/;\s*e\s*;?$/i, '.').replace(/;$/, '.');
    if (desc.length < 12) continue;

    let gravidade: Gravidade = 'gravissima';
    if (num >= leveStart && num <= leveEnd) gravidade = 'leve';
    else if (num >= modStart && num <= modEnd) gravidade = 'moderada';
    else if (num >= graveStart && num <= graveEnd) gravidade = 'grave';

    const faixa = faixas[gravidade];
    const baseMatch = INFRACOES_ART_129.find((b) => b.inciso === inciso);

    // Artigos citados dentro da própria descrição ou fallback do catálogo base
    const artsCitados = Array.from(
      new Set(
        (desc.match(/arts?\.?\s*\d+[º°]?(?:\s*(?:,|e|a)\s*\d+[º°]?)*/gi) ?? []).map((s) =>
          s.trim()
        )
      )
    );

    items.push({
      inciso,
      numero: num,
      descricao: desc,
      gravidade,
      tema: baseMatch?.tema ?? inferTema(desc),
      artigosRelacionados:
        artsCitados.length > 0
          ? artsCitados
          : baseMatch?.artigosRelacionados ?? [targetArt.rotulo],
      urmMin: faixa.min,
      urmMax: faixa.max,
      admiteAdvertencia: gravidade === 'leve',
      admiteTacRegraGeral: gravidade === 'moderada' || gravidade === 'grave',
      observacaoJuridica:
        baseMatch?.observacaoJuridica ??
        `Extraído automaticamente do ${targetArt.rotulo} (${
          /urgência|risco|apreensão/i.test(textoCompleto)
            ? 'sujeito às cautelares e dosimetria da norma analisada'
            : 'classificação inferida pelo texto'
        }).`,
    });
  }

  return items.sort((a, b) => a.numero - b.numero);
}

export function auditNormativeText(
  rawText: string,
  artigos: LeiArtigo[],
  tipo: NormaTipo
): AuditoriaMinutaItem[] {
  const achados: AuditoriaMinutaItem[] = [];
  const seenIds = new Set<string>();
  const addFinding = (item: AuditoriaMinutaItem) => {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      achados.push(item);
    }
  };

  if (!rawText.trim()) return achados;

  // 1. Rótulo duplo colado ("Art. 67 Art. 68")
  const gluedRegex = /Art\.?\s*(\d+)[º°.]?\s+Art\.?\s*(\d+)[º°.]?[^\n]*/gi;
  let m: RegExpExecArray | null;
  while ((m = gluedRegex.exec(rawText)) !== null) {
    addFinding({
      id: `auto-glued-${m[1]}-${m[2]}`,
      dispositivo: `Art. ${m[1]} / Art. ${m[2]} (Rótulo duplo)`,
      pagina: 'Detecção automática no texto',
      severidade: 'alta',
      titulo: `Numeração dupla colada "Art. ${m[1]} Art. ${m[2]}"`,
      textoAtual: m[0].slice(0, 180),
      problemaIdentificado:
        'Dois prefixos de artigo aparecem na mesma abertura, quebrando a sequência numérica e gerando risco de ambiguidade em remissões posteriores.',
      sugestaoRedacao: `Manter apenas "Art. ${m[1]}" na abertura deste dispositivo e renumerar o artigo subsequente se necessário.`,
    });
  }

  // 2. Artigos duplicados (mesmo número repetido em aberturas diferentes)
  const counts = new Map<number, number>();
  for (const art of artigos) {
    if (art.numero > 0) {
      counts.set(art.numero, (counts.get(art.numero) ?? 0) + 1);
    }
  }
  for (const [num, count] of counts.entries()) {
    if (count > 1) {
      addFinding({
        id: `auto-dup-art-${num}`,
        dispositivo: `Art. ${num} (repetido ${count}×)`,
        pagina: 'Detecção automática no texto',
        severidade: 'alta',
        titulo: `Artigo ${num} aparece duplicado (${count} ocorrências)`,
        textoAtual: `Foram detectados ${count} blocos iniciados por "Art. ${num}".`,
        problemaIdentificado:
          'A existência de dois dispositivos com o mesmo número compromete a segurança jurídica em notificações, autos de infração e remissões internas.',
        sugestaoRedacao: `Revisar a sequência ao redor do Art. ${num} e renumerar os dispositivos subsequentes.`,
      });
    }
  }

  // 3. Remissão circular dentro do próprio artigo (ex.: Art. 41 citando art. 41; Art. 132 citando art. 132)
  for (const art of artigos) {
    if (art.numero <= 0) continue;
    const caput = art.textoLiteral.split(/\n\s*§/)[0] ?? art.textoLiteral;
    const selfRefRegex = new RegExp(
      `(?:de que trata|disposto no|caput do|na forma do)\\s+(?:inciso\\s+[IVXLCD]+\\s+(?:do\\s+caput\\s+)?do\\s+)?art\\.?\\s*${art.numero}[º°]?(?!\\d)`,
      'i'
    );
    const selfMatch = caput.match(selfRefRegex);
    if (selfMatch) {
      addFinding({
        id: `auto-selfref-${art.numero}`,
        dispositivo: `${art.rotulo}, caput`,
        pagina: 'Detecção automática no texto',
        severidade: art.numero >= 120 ? 'alta' : 'media',
        titulo: `Possível remissão circular ao próprio ${art.rotulo}`,
        textoAtual: caput.slice(0, 220),
        problemaIdentificado: `O caput do ${art.rotulo} contém a expressão "${selfMatch[0]}", remetendo a si próprio em vez do artigo antecedente ou relacionado.`,
        sugestaoRedacao: `Conferir se a remissão correta aponta para o Art. ${Math.max(1, art.numero - 1)} ou outro dispositivo específico.`,
      });
    }
  }

  // 4. Remissão de incisos de infrações apontando para o Art. 130 em vez do Art. 129
  const art130 = artigos.find((a) => a.numero === 130);
  if (art130 && /incisos?\s+[IVXLCD]+\s+a\s+[IVXLCD]+\s+do\s+art\.?\s*130/i.test(art130.textoLiteral)) {
    addFinding({
      id: 'aud-130',
      dispositivo: 'Art. 130, §§ 1º a 4º',
      pagina: 'Detecção automática no texto',
      severidade: 'alta',
      titulo: 'Remissão errada nos parágrafos classificatórios das infrações (cita Art. 130)',
      textoAtual: art130.textoLiteral.slice(0, 220),
      problemaIdentificado:
        'Os parágrafos classificatórios do Art. 130 citam "do art. 130" quando o rol completo das infrações (incisos I a L) encontra-se no Art. 129.',
      sugestaoRedacao: 'Substituir "do art. 130" por "do art. 129" nos §§ 1º a 4º e no § 6º I.',
    });
  }

  // 5. Remissão ao § 4º do art. 19 quando art. 19 não tem § 4º
  const art19 = artigos.find((a) => a.numero === 19);
  const art19HasP4 = art19 ? /§\s*4[º°]/.test(art19.textoLiteral) : false;
  if (!art19HasP4 && /§\s*4[º°]\s+do\s+art\.?\s*19/i.test(rawText)) {
    addFinding({
      id: 'aud-19-ref',
      dispositivo: 'Remissão ao § 4º do art. 19',
      pagina: 'Detecção automática no texto',
      severidade: 'media',
      titulo: 'Remissão ao § 4º do Art. 19 (inexistente; regra está no § 4º do Art. 18)',
      textoAtual: 'Detectada referência textual a "§ 4º do art. 19" sem § 4º no Art. 19.',
      problemaIdentificado:
        'O Art. 19 trata do Requerimento Eletrônico (com Parágrafo único). A exigência de CPF + CAF para agroindústria familiar consta do § 4º do Art. 18.',
      sugestaoRedacao: 'Substituir "§ 4º do art. 19" por "§ 4º do art. 18" nos dispositivos afetados.',
    });
  }

  // 6. Redução de 50% do SUSAF-RS abaixo do piso de 10 URMs
  if (/reduzido\s+em\s+até\s+50%|50%\s*\([^)]+\).*susaf/i.test(rawText) && /de\s+10\s+a\s+500/i.test(rawText)) {
    if (!/respeitado\s+o\s+(?:limite\s+)?mínimo\s+de\s+10/i.test(rawText)) {
      addFinding({
        id: 'aud-132-susaf',
        dispositivo: 'Art. 132, § 3º vs. piso de 10 URMs',
        pagina: 'Detecção automática no texto',
        severidade: 'alta',
        titulo: 'Redução de 50% (SUSAF-RS) pode gerar multa abaixo do mínimo legal de 10 URMs',
        textoAtual: 'Previsão de multa mínima de 10 URMs combinada com redução de até 50%.',
        problemaIdentificado:
          'Aplicar 50% de redução sobre o piso de 10 URMs resulta em 5 URMs, conflitando com o piso de 10 URMs atribuído ao Art. 11 da Lei nº 2.775/2025.',
        sugestaoRedacao:
          'Explicitar que a redução de até 50% observará o piso legal mínimo de 10 URMs previsto na Lei Municipal nº 2.775/2025.',
      });
    }
  }

  // 7. Parágrafos consecutivos muito semelhantes no mesmo artigo (ex.: Art. 16 §§ 3º e 4º)
  for (const art of artigos) {
    const paragrafos = art.textoLiteral.split(/\n(?=§\s*\d+)/);
    for (let i = 0; i < paragrafos.length - 1; i++) {
      const a = paragrafos[i].toLowerCase().replace(/[^a-záéíóúâêôãõç\s]/g, '').slice(15, 110);
      const b = paragrafos[i + 1].toLowerCase().replace(/[^a-záéíóúâêôãõç\s]/g, '').slice(15, 110);
      if (a.length > 40 && b.length > 40) {
        const wordsA = new Set(a.split(/\s+/));
        const wordsB = b.split(/\s+/);
        const overlap = wordsB.filter((w) => wordsA.has(w)).length / Math.max(1, wordsB.length);
        if (overlap > 0.65) {
          addFinding({
            id: `auto-dup-para-${art.numero}-${i}`,
            dispositivo: `${art.rotulo}, parágrafos consecutivos`,
            pagina: 'Detecção automática no texto',
            severidade: 'media',
            titulo: `Parágrafos com redação redundante detectados no ${art.rotulo}`,
            textoAtual: `${paragrafos[i].slice(0, 120)}... / ${paragrafos[i + 1].slice(0, 120)}...`,
            problemaIdentificado:
              'Dois parágrafos consecutivos possuem alta sobreposição textual, indicando possível duplicação na compilação da minuta.',
            sugestaoRedacao: `Consolidar ou suprimir o parágrafo redundante no ${art.rotulo} e renumerar os seguintes.`,
          });
          break;
        }
      }
    }
  }

  // 8. Erros tipográficos recorrentes (":." ou "; e;")
  const typoCount = (rawText.match(/:\.|;\s*e\s*;/gi) ?? []).length;
  if (typoCount > 0 && (tipo === 'minuta_decreto' || tipo === 'decreto_vigente')) {
    addFinding({
      id: 'auto-pontuacao',
      dispositivo: 'Revisão tipográfica geral',
      pagina: 'Texto integral',
      severidade: 'baixa',
      titulo: `${typoCount} ocorrência(s) de pontuação anômala (":." ou "; e;")`,
      textoAtual: 'Encontradas combinações como ":. " ou "; e;" ao longo de incisos e alíneas.',
      problemaIdentificado:
        'Pequenos vícios de formatação de listas legislativas que convém higienizar na revisão final para publicação oficial.',
      sugestaoRedacao:
        'Substituir ":." por ":" na abertura de incisos e "; e;" por "; e" antes do último inciso.',
    });
  }

  return achados;
}

export function extractNormativeParameters(
  rawText: string,
  artigos: LeiArtigo[]
): NormativeParameters {
  const faixasUrm = extractFaixasUrm(rawText);

  const m2Match = rawText.match(
    /(?:área\s+útil\s+(?:construída\s+)?(?:igual\s+ou\s+inferior|de\s+até|não\s+superior)\s+a|até)\s*(\d+)\s*m[²2]/i
  );
  const leiteMatch = rawText.match(
    /(?:microqueijaria|queijaria)[\s\S]{0,160}?(?:até|máximo\s+de)\s*(\d+)\s*(?:\([^)]+\)\s*)?(?:litros?|L)\s*(?:diários|por\s+dia|\/dia)/i
  );
  const defesaMatch = rawText.match(
    /defesa[\s\S]{0,120}?prazo\s+de\s+(\d+)\s*(?:\([^)]+\)\s*)?dias\s+úteis/i
  );
  const contraprovaMatch = rawText.match(
    /contraprova[\s\S]{0,120}?prazo\s+(?:de\s+|máximo\s+de\s+)?(\d+)\s*(?:\([^)]+\)\s*)?horas/i
  );
  const transicaoMatch = rawText.match(
    /prazo\s+de\s+(\d+)\s*(?:\([^)]+\)\s*)?ano[s]?\s+para\s+(?:se\s+)?adequarem[\s\S]{0,120}?(arts?\.[^.]+)/i
  );
  const revogaMatch = rawText.match(/fica\s+revogado\s+o\s+([^.\n]+)/i);

  const totalArtigos = artigos.filter((a) => a.numero > 0).length;

  return {
    totalArtigos: totalArtigos || DEFAULT_NORMATIVE_PARAMETERS.totalArtigos,
    tetoPequenoPorteM2: m2Match ? parseInt(m2Match[1], 10) : 250,
    tetoMicroqueijariaLitros: leiteMatch ? parseInt(leiteMatch[1], 10) : 250,
    prazoDefesaDiasUteis: defesaMatch ? parseInt(defesaMatch[1], 10) : 15,
    prazoContraprovaHoras: contraprovaMatch ? parseInt(contraprovaMatch[1], 10) : 48,
    valorMinUrm: faixasUrm.leve.min,
    valorMaxUrm: faixasUrm.gravissima.max,
    faixasUrm,
    prazoTransicaoAnos: transicaoMatch ? parseInt(transicaoMatch[1], 10) : 1,
    transicaoDispositivos: transicaoMatch
      ? transicaoMatch[2].replace(/\s+/g, ' ').trim()
      : DEFAULT_NORMATIVE_PARAMETERS.transicaoDispositivos,
    decretoRevogado: revogaMatch
      ? revogaMatch[1].replace(/\s+/g, ' ').trim()
      : DEFAULT_NORMATIVE_PARAMETERS.decretoRevogado,
  };
}

export function parseNormativeDocument(
  rawText: string,
  meta: {
    id?: string;
    titulo: string;
    tipo: NormaTipo;
    numeroAno: string;
    dataVersao: string;
    esfera: 'Municipal' | 'Estadual' | 'Federal';
    origemArquivo: string;
    numPaginas?: number;
  }
): NormaDocumento {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  const artigos = parseLei2775Text(cleaned);
  const parametros = extractNormativeParameters(cleaned, artigos);
  const infracoesExtraidas =
    meta.tipo === 'minuta_decreto' || meta.tipo === 'decreto_vigente'
      ? parseInfracoesFromArticles(artigos, parametros.faixasUrm, cleaned)
      : [];
  const auditoriaExtraida = auditNormativeText(cleaned, artigos, meta.tipo);

  const now = new Date().toLocaleString('pt-BR');
  return {
    id: meta.id ?? `norma-${Date.now()}`,
    titulo: meta.titulo.trim() || meta.origemArquivo || 'Documento Normativo Sem Título',
    tipo: meta.tipo,
    numeroAno: meta.numeroAno.trim() || 'Sem numeração informada',
    dataVersao: meta.dataVersao.trim() || new Date().toLocaleDateString('pt-BR'),
    esfera: meta.esfera,
    origemArquivo: meta.origemArquivo || 'Colagem manual',
    textoIntegral: cleaned,
    builtIn: false,
    baselineKind: 'custom',
    criadoEm: now,
    atualizadoEm: now,
    numPaginas: meta.numPaginas,
    artigos,
    infracoesExtraidas,
    auditoriaExtraida,
    parametros,
  };
}

export function compareNormativeDocs(
  olderDoc: NormaDocumento,
  newerDoc: NormaDocumento
): {
  totalAlterados: number;
  totalAdicionados: number;
  totalRemovidos: number;
  entries: ArticleDiffEntry[];
} {
  const mapOld = new Map<number, LeiArtigo>();
  const mapNew = new Map<number, LeiArtigo>();

  olderDoc.artigos.forEach((a) => {
    if (a.numero > 0 && !mapOld.has(a.numero)) mapOld.set(a.numero, a);
  });
  newerDoc.artigos.forEach((a) => {
    if (a.numero > 0 && !mapNew.has(a.numero)) mapNew.set(a.numero, a);
  });

  const allNums = Array.from(new Set([...mapOld.keys(), ...mapNew.keys()])).sort((a, b) => a - b);
  const entries: ArticleDiffEntry[] = [];

  for (const num of allNums) {
    const a = mapOld.get(num);
    const b = mapNew.get(num);
    const normA = a ? a.textoLiteral.replace(/\s+/g, ' ').trim() : '';
    const normB = b ? b.textoLiteral.replace(/\s+/g, ' ').trim() : '';

    if (!a && b) {
      entries.push({
        numero: num,
        rotulo: b.rotulo,
        status: 'adicionado',
        textoAnterior: '',
        textoNovo: b.textoLiteral,
      });
    } else if (a && !b) {
      entries.push({
        numero: num,
        rotulo: a.rotulo,
        status: 'removido',
        textoAnterior: a.textoLiteral,
        textoNovo: '',
      });
    } else if (a && b && normA !== normB) {
      entries.push({
        numero: num,
        rotulo: b.rotulo,
        status: 'alterado',
        textoAnterior: a.textoLiteral,
        textoNovo: b.textoLiteral,
      });
    }
  }

  return {
    totalAlterados: entries.filter((e) => e.status === 'alterado').length,
    totalAdicionados: entries.filter((e) => e.status === 'adicionado').length,
    totalRemovidos: entries.filter((e) => e.status === 'removido').length,
    entries,
  };
}

export function loadCustomNormaDocs(): NormaDocumento[] {
  try {
    const raw = localStorage.getItem(ACERVO_DOCS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NormaDocumento[];
      if (Array.isArray(parsed)) return parsed;
    }

    // Migração automática caso o usuário já tenha importado a Lei 2.775 anteriormente
    const legacyLei = localStorage.getItem(LEI_LEGACY_STORAGE_KEY);
    if (legacyLei && legacyLei.trim()) {
      const migrated = parseNormativeDocument(legacyLei, {
        id: 'lei-2775-2025-migrated',
        titulo: 'Lei Municipal nº 2.775/2025 (SIM Camaquã)',
        tipo: 'lei',
        numeroAno: 'Lei Municipal nº 2.775/2025',
        dataVersao: '11/07/2025',
        esfera: 'Municipal',
        origemArquivo: 'Importação anterior',
      });
      saveCustomNormaDocs([migrated]);
      saveActiveLeiIds([migrated.id]);
      return [migrated];
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function saveCustomNormaDocs(docs: NormaDocumento[]): void {
  try {
    localStorage.setItem(ACERVO_DOCS_STORAGE_KEY, JSON.stringify(docs));
  } catch {
    // ignore quota/storage errors
  }
}

export function loadActiveDecretoId(): string {
  try {
    return localStorage.getItem(ACTIVE_DECRETO_STORAGE_KEY) || BUILTIN_NORMA_DOCS[0].id;
  } catch {
    return BUILTIN_NORMA_DOCS[0].id;
  }
}

export function saveActiveDecretoId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_DECRETO_STORAGE_KEY, id);
  } catch {
    // ignore
  }
}

export function loadActiveLeiIds(): string[] {
  try {
    const raw = localStorage.getItem(ACTIVE_LEIS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveActiveLeiIds(ids: string[]): void {
  try {
    localStorage.setItem(ACTIVE_LEIS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}
