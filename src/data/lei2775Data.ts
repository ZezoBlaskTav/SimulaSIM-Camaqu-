import { InfracaoDecreto } from './decretoData';

export interface LeiArtigo {
  numero: number;
  rotulo: string;
  textoLiteral: string;
  fonte: 'texto_importado' | 'referencia_minuta';
  temas: string[];
  fonteDocumento?: string;
}

export interface ConfrontoItem {
  id: string;
  tema: string;
  dispositivoLei: string;
  leiTextoLiteral: string | null;
  leiResumoReferencia: string;
  dispositivoMinuta: string;
  impactoMinuta: string;
  statusConformidade: 'compativel' | 'atencao_legal' | 'pendente_texto_literal';
  analiseJuridica: string;
}

const THEME_KEYWORDS: Array<{ tema: string; regex: RegExp }> = [
  { tema: 'competencia_sim', regex: /serviço de inspeção|secretaria|competência|finalidade|saúde pública/i },
  { tema: 'coordenacao_veterinaria', regex: /médico veterinário|medicina veterinária|efetivo|coordenação/i },
  { tema: 'registro_estabelecimento', regex: /registro|estabelecimento|título|vistoria|projeto|aprovação/i },
  { tema: 'equivalencia_territorial', regex: /susaf|sisbi|suasa|equivalência|intermunicipal|interestadual/i },
  { tema: 'pequeno_porte_agroindustria', regex: /pequeno porte|agroindústria|familiar|artesanal|caf/i },
  { tema: 'rotulagem_carimbo', regex: /rótulo|rotulagem|carimbo|selo|embalagem/i },
  { tema: 'autocontrole_higiene', regex: /autocontrole|boas práticas|higiene|potabilidade|água|temperatura/i },
  { tema: 'analise_laboratorial', regex: /análise|laboratório|amostra|contraprova|fiscal/i },
  { tema: 'abate_bem_estar', regex: /abate|ante mortem|post mortem|bem-estar|humanitário/i },
  { tema: 'transito_procedencia', regex: /trânsito|barreira|transporte|procedência|reinspeção/i },
  { tema: 'infracoes_penalidades', regex: /infração|infrações|penalidade|sanção|multa|urm|advertência|interdição|cassação|apreensão|suspensão/i },
  { tema: 'processo_administrativo', regex: /processo administrativo|defesa|recurso|prazo|tac|ajustamento/i },
];

export const REFERENCIAS_LEI_2775_EXTRAIDAS_DA_MINUTA: LeiArtigo[] = [
  {
    numero: 1,
    rotulo: 'Art. 1º (Ementa citada na Minuta)',
    textoLiteral:
      '[Texto literal completo não consta na minuta] Ementa citada no preâmbulo: "Lei Municipal nº 2.775, de 11 de julho de 2025, que Dispõe Sobre o Serviço de Inspeção Municipal (SIM) e a Inspeção Industrial e Sanitária de Produtos de Origem Animal no Município de Camaquã, e dá outras providências."',
    fonte: 'referencia_minuta',
    temas: ['competencia_sim', 'registro_estabelecimento'],
    fonteDocumento: 'Lei Municipal nº 2.775/2025 (Remissão na Minuta)',
  },
  {
    numero: 2,
    rotulo: 'Art. 2º, § 2º (Citado no Art. 9º da Minuta)',
    textoLiteral:
      '[Texto literal não transcrito na minuta] Remissão expressa no Art. 9º da Minuta: exige que a coordenação do SIM seja exercida por servidor efetivo com formação em Medicina Veterinária, capacitado para o cargo e sem conflito de interesses (c/c Lei Federal nº 5.517/1968).',
    fonte: 'referencia_minuta',
    temas: ['coordenacao_veterinaria', 'competencia_sim'],
    fonteDocumento: 'Lei Municipal nº 2.775/2025 (Remissão na Minuta)',
  },
  {
    numero: 11,
    rotulo: 'Art. 11 (Citado nos Arts. 131, II e 132 da Minuta)',
    textoLiteral:
      '[Texto literal não transcrito na minuta] Remissão expressa nos Arts. 131, II e 132 da Minuta: fixa os limites legais da penalidade de multa administrativa entre 10 (dez) e 500 (quinhentas) Unidades de Referência Municipal (URMs).',
    fonte: 'referencia_minuta',
    temas: ['infracoes_penalidades', 'processo_administrativo'],
    fonteDocumento: 'Lei Municipal nº 2.775/2025 (Remissão na Minuta)',
  },
];

export function parseLei2775Text(rawText: string, fonteDocumento?: string): LeiArtigo[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  // Divide nos inícios de artigo: "Art. 1º", "Art. 2º", "Art. 10.", "Art. 11 -" etc.
  // Case-sensitive em "Art" / "ART" para não confundir remissões em minúsculas ("art. 19") no início de linha quebrada do PDF.
  const regex = /(?:^|\n)\s*((?:Art|ART)\.?\s*(\d+)[º°.]?\s*[-–.]?\s*)/g;
  const matches: Array<{ index: number; numero: number; rotulo: string }> = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(cleaned)) !== null) {
    const startIndex = match.index + (match[0].startsWith('\n') ? 1 : 0);
    const num = parseInt(match[2], 10);
    if (!Number.isNaN(num)) {
      matches.push({
        index: startIndex,
        numero: num,
        rotulo: `Art. ${num}${num <= 9 ? 'º' : ''}`,
      });
    }
  }

  if (matches.length === 0) {
    return [
      {
        numero: 0,
        rotulo: 'Texto Integral Importado',
        textoLiteral: cleaned,
        fonte: 'texto_importado',
        temas: THEME_KEYWORDS.filter((t) => t.regex.test(cleaned)).map((t) => t.tema),
        fonteDocumento,
      },
    ];
  }

  const artigos: LeiArtigo[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : cleaned.length;
    const bloco = cleaned.slice(start, end).trim();
    const temas = THEME_KEYWORDS.filter((t) => t.regex.test(bloco)).map((t) => t.tema);

    artigos.push({
      numero: matches[i].numero,
      rotulo: matches[i].rotulo,
      textoLiteral: bloco,
      fonte: 'texto_importado',
      temas,
      fonteDocumento,
    });
  }

  return artigos;
}

function getTemasForInfracao(inf: InfracaoDecreto): string[] {
  switch (inf.tema) {
    case 'Registro e Alterações':
      return ['registro_estabelecimento', 'infracoes_penalidades', 'pequeno_porte_agroindustria'];
    case 'Autocontrole e Higiene':
      return ['autocontrole_higiene', 'infracoes_penalidades'];
    case 'Rotulagem e Embalagem':
      return ['rotulagem_carimbo', 'infracoes_penalidades'];
    case 'Análises Laboratoriais':
      return ['analise_laboratorial', 'infracoes_penalidades'];
    case 'Abate e Bem-Estar':
      return ['abate_bem_estar', 'coordenacao_veterinaria', 'infracoes_penalidades'];
    case 'Trânsito e Procedência':
      return ['transito_procedencia', 'equivalencia_territorial', 'infracoes_penalidades'];
    case 'Fraude, Risco e Fiscalização':
      return ['infracoes_penalidades', 'processo_administrativo'];
  }
}

export function buildConfrontoNormativo(
  infracoes: InfracaoDecreto[],
  faixaAjustadaUrmMin: number,
  faixaAjustadaUrmMax: number,
  riscoCassacao: boolean,
  artigosImportados: LeiArtigo[],
  leiPadraoTitulo = 'Lei Municipal nº 2.775/2025',
  tetoUrmMin = 10,
  tetoUrmMax = 500
): {
  possuiTextoLiteralLei: boolean;
  itens: ConfrontoItem[];
} {
  const possuiTextoLiteralLei = artigosImportados.length > 0;
  const fonteBase = possuiTextoLiteralLei
    ? artigosImportados
    : REFERENCIAS_LEI_2775_EXTRAIDAS_DA_MINUTA;

  const itens: ConfrontoItem[] = [];

  // 1. Confronto de Dosimetria e Teto Legal (Art. 11 da Lei 2.775/2025)
  const art11 = fonteBase.find((a) => a.numero === 11);
  if (infracoes.length > 0) {
    const dentroDoTeto = faixaAjustadaUrmMin >= tetoUrmMin && faixaAjustadaUrmMax <= tetoUrmMax;
    const abaixoDoMinimo = faixaAjustadaUrmMin < tetoUrmMin;

    let statusConformidade: ConfrontoItem['statusConformidade'] = possuiTextoLiteralLei
      ? 'compativel'
      : 'pendente_texto_literal';
    if (!dentroDoTeto) {
      statusConformidade = 'atencao_legal';
    }

    const origemArt11 = art11?.fonteDocumento || leiPadraoTitulo;

    itens.push({
      id: 'confronto-art11-dosimetria',
      tema: 'Limites da Multa Pecuniária e Reserva Legal de Sanções',
      dispositivoLei: art11 ? `${art11.rotulo} (${origemArt11})` : `Art. 11 da ${leiPadraoTitulo}`,
      leiTextoLiteral: art11 && art11.fonte === 'texto_importado' ? art11.textoLiteral : null,
      leiResumoReferencia:
        `Segundo os Arts. 131, II e 132 da Minuta, o Art. 11 da Lei nº 2.775/2025 fixa os limites das multas administrativas entre ${tetoUrmMin} e ${tetoUrmMax} Unidades de Referência Municipal (URMs).`,
      dispositivoMinuta: 'Arts. 131, II e 132 (caput e §§ 1º a 3º)',
      impactoMinuta: `Faixa simulada: ${faixaAjustadaUrmMin} a ${faixaAjustadaUrmMax} URMs${riscoCassacao ? ' + risco de cassação do registro (Art. 131, VIII)' : ''}.`,
      statusConformidade,
      analiseJuridica: abaixoDoMinimo
        ? `Atenção de legalidade: a redução de 50% do SUSAF-RS (Art. 132 § 3º) reduziu o piso simulado para ${faixaAjustadaUrmMin} URMs, abaixo do mínimo legal de ${tetoUrmMin} URMs atribuído ao Art. 11 da Lei nº 2.775/2025. Recomenda-se explicitar na minuta que o piso de ${tetoUrmMin} URMs da Lei é intransponível ou verificar a redação literal do Art. 11.`
        : dentroDoTeto
        ? `A dosimetria simulada (${faixaAjustadaUrmMin}–${faixaAjustadaUrmMax} URMs) respeita a moldura de ${tetoUrmMin} a ${tetoUrmMax} URMs atribuída ao Art. 11 da Lei nº 2.775/2025.${!possuiTextoLiteralLei ? ' Importe o texto literal da Lei ou adicione normas no Acervo Normativo para confirmar se advertência, suspensão, interdição e cassação (Art. 131, I a X) possuem previsão expressa na lei ordinária.' : ''}`
        : `Alerta: valor simulado excede o teto de ${tetoUrmMax} URMs do Art. 11.`,
    });
  }

  // 2. Confronto específico por cada infração simulada
  for (const inf of infracoes) {
    const temasInf = getTemasForInfracao(inf);
    // Buscar artigos das normas ativas que casam melhor com a infração
    const candidatos = fonteBase
      .filter((a) => a.numero !== 11 && temasInf.some((t) => a.temas.includes(t)))
      .slice(0, 2);

    const artPrincipal = candidatos[0] ?? fonteBase.find((a) => a.numero === 1) ?? fonteBase[0] ?? null;
    const origemArt = artPrincipal?.fonteDocumento || leiPadraoTitulo;

    let analiseEspecifica = '';
    if (inf.inciso === 'XLIV' || inf.tema === 'Abate e Bem-Estar') {
      analiseEspecifica =
        'Envolve poder de polícia veterinária (Art. 2º § 2º da Lei 2.775/2025 c/c Lei Federal nº 5.517/1968 e Leis nº 1.283/1950 e 7.889/1989).';
    } else if (inf.inciso === 'XXXI' || inf.inciso === 'II' || inf.inciso === 'I') {
      analiseEspecifica =
        'Matéria tipicamente regulamentar de registro e alterações estruturais; confrontar se a Lei nº 2.775/2025 autoriza o embargo administrativo e o cancelamento de ofício previstos nos Arts. 37, 40 e 131.';
    } else if (inf.gravidade === 'gravissima') {
      analiseEspecifica =
        'Infração gravíssima (301–500 URMs) com bloqueio de TAC (Art. 138 § 4º II) e eventual cassação (Art. 131 VIII): essencial confirmar respaldo literal na Lei nº 2.775/2025 pelo princípio da legalidade sancionadora.';
    } else {
      analiseEspecifica =
        'Conduta detalhada pela norma regulamentar ativa no exercício do poder regulamentar; verificar correspondência literal com as hipóteses legais.';
    }

    itens.push({
      id: `confronto-inciso-${inf.inciso}`,
      tema: `Infração Tipificada — Art. 129, Inciso ${inf.inciso} (${inf.tema})`,
      dispositivoLei: artPrincipal
        ? `${artPrincipal.rotulo} (${origemArt})`
        : `Dispositivo correspondente (${leiPadraoTitulo})`,
      leiTextoLiteral:
        artPrincipal && artPrincipal.fonte === 'texto_importado'
          ? artPrincipal.textoLiteral
          : null,
      leiResumoReferencia: artPrincipal
        ? artPrincipal.textoLiteral
        : 'Redação literal não anexada; utilize o Acervo Normativo ou o importador acima para confrontar o texto literal exato.',
      dispositivoMinuta: `Art. 129, Inciso ${inf.inciso} (${inf.artigosRelacionados.join(', ')})`,
      impactoMinuta: `${inf.descricao} [${inf.urmMin}–${inf.urmMax} URMs · ${inf.observacaoJuridica}]`,
      statusConformidade:
        artPrincipal && artPrincipal.fonte === 'texto_importado'
          ? 'compativel'
          : 'pendente_texto_literal',
      analiseJuridica: analiseEspecifica,
    });
  }

  // 3. Caso não haja infração simulada, confrontar competência / coordenação veterinária (Art. 2º § 2º)
  if (infracoes.length === 0) {
    const art2 = fonteBase.find((a) => a.numero === 2) ?? REFERENCIAS_LEI_2775_EXTRAIDAS_DA_MINUTA[1];
    const origemArt2 = art2?.fonteDocumento || leiPadraoTitulo;
    itens.push({
      id: 'confronto-competencia-base',
      tema: 'Competência do SIM e Coordenação Médico-Veterinária',
      dispositivoLei: `${art2.rotulo} (${origemArt2})`,
      leiTextoLiteral: art2.fonte === 'texto_importado' ? art2.textoLiteral : null,
      leiResumoReferencia: art2.textoLiteral,
      dispositivoMinuta: 'Arts. 1º, 2º e 9º da Norma Regulamentar Ativa',
      impactoMinuta:
        'Cenário sem infração punitiva configurada; aplicam-se as regras ordinárias de competência, registro e coordenação por médico veterinário efetivo.',
      statusConformidade: art2.fonte === 'texto_importado' ? 'compativel' : 'pendente_texto_literal',
      analiseJuridica:
        'Conformidade preservada frente aos parâmetros da Lei nº 2.775/2025 e normas ativas no Acervo.',
    });
  }

  return { possuiTextoLiteralLei, itens };
}
