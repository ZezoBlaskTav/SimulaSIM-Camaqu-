import { jsPDF } from 'jspdf';
import autoTable, { UserOptions } from 'jspdf-autotable';
import {
  CATEGORIAS_ESTABELECIMENTO,
  EVENTOS_DISPONIVEIS,
  GRAVIDADE_LABELS,
  SimulationInput,
} from '../data/decretoData';
import {
  ComplianceReport,
  MedidaCorretivaSugerida,
  PrioridadeMedida,
  VereditoNivel,
} from '../engine/simulatorEngine';
import { ImpactSlice, computeImpactSlices } from '../components/LegalImpactPieChart';

function sanitizePdfText(value: string): string {
  return value
    .replace(/\u00A0/g, ' ')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/•/g, '-')
    .replace(/…/g, '...')
    .trim();
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const NATUREZA_LABEL: Record<SimulationInput['naturezaJuridica'], string> = {
  agroindustria_familiar_caf: 'Agroindústria Familiar (CPF + CAF)',
  mei_epp: 'Microempresa / EPP / MEI',
  empresa_geral: 'Empresa Geral (CNPJ)',
};

const REGISTRO_LABEL: Record<SimulationInput['registroPrevio'], string> = {
  sim_camaqua: 'SIM de Camaquã/RS',
  nenhum: 'Sem Registro Oficial',
  sie_rs: 'SIE/RS (Estadual)',
  sif_mapa: 'SIF/MAPA (Federal)',
  outro_sim_equivalente: 'Outro SIM Equivalente (SISBI/SUSAF)',
};

const AMBITO_LABEL: Record<SimulationInput['ambitoComercial'], string> = {
  municipal: 'Municipal (Camaquã)',
  intermunicipal_rs: 'Intermunicipal (RS)',
  interestadual: 'Interestadual (Brasil)',
  varejo_balcao: 'Comércio Varejista / Balcão',
};

const REINCIDENCIA_LABEL: Record<SimulationInput['reincidencia'], string> = {
  primario: 'Infrator Primário',
  generica_2anos: 'Reincidência Genérica (<= 2 anos)',
  especifica_2anos: 'Reincidência Específica (<= 2 anos)',
  segunda_consecutiva_analise: '2ª Reincidência Consecutiva (Análises)',
};

const VEREDITO_PDF_PALETTE: Record<
  VereditoNivel,
  {
    badge: string;
    fill: [number, number, number];
    border: [number, number, number];
    text: [number, number, number];
  }
> = {
  CONFORME: {
    badge: 'EM CONFORMIDADE NORMATIVA',
    fill: [236, 253, 245],
    border: [167, 243, 208],
    text: [6, 78, 59],
  },
  ADEQUACAO_ORIENTADA: {
    badge: 'PROCEDIMENTO ORIENTADO OBRIGATÓRIO (ART. 2º § 1º)',
    fill: [255, 251, 235],
    border: [253, 230, 138],
    text: [120, 53, 15],
  },
  PENDENCIA_REGISTRAL: {
    badge: 'CONDICIONANTE REGISTRAL OU COMPETÊNCIA',
    fill: [245, 245, 244],
    border: [214, 211, 209],
    text: [41, 37, 36],
  },
  INFRACAO_SANAVEL: {
    badge: 'INFRAÇÃO ADMINISTRATIVA CONFIGURADA',
    fill: [255, 247, 237],
    border: [253, 186, 116],
    text: [124, 45, 18],
  },
  RISCO_CRITICO_INTERDICAO: {
    badge: 'RISCO SANITÁRIO CRÍTICO / CAUTELAR IMEDIATA',
    fill: [254, 242, 242],
    border: [252, 165, 165],
    text: [127, 29, 29],
  },
};

function renderPieChartDataUrl(slices: ImpactSlice[]): string | null {
  try {
    const size = 420;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = 178;
    const innerRadius = 96;

    const total = slices.reduce((acc, s) => acc + s.value, 0) || 1;
    let startAngle = -Math.PI / 2;

    for (const slice of slices) {
      const sliceAngle = (slice.value / total) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(startAngle) * innerRadius, cy + Math.sin(startAngle) * innerRadius);
      ctx.arc(cx, cy, outerRadius, startAngle, endAngle);
      ctx.arc(cx, cy, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();

      if (slices.length > 1) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      startAngle = endAngle;
    }

    ctx.fillStyle = '#14171A';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('100%', cx, cy - 12);

    ctx.fillStyle = '#78716C';
    ctx.font = '18px sans-serif';
    ctx.fillText('Impacto', cx, cy + 16);

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

type JsPdfWithAutoTable = jsPDF & { lastAutoTable?: { finalY: number } };

const PRIORIDADE_PDF_LABEL: Record<PrioridadeMedida, string> = {
  imediata: 'Imediata',
  curto_prazo: 'Curto Prazo',
  adequacao_estrutural: 'Adequação Estrutural',
};

export function exportCompliancePdf(
  input: SimulationInput,
  report: ComplianceReport,
  presetTitulo?: string,
  includedCorrectiveActions: MedidaCorretivaSugerida[] = []
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const topMargin = 24;
  const bottomMargin = 18;

  const drawHeaderOnCurrentPage = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 58, 47);
    doc.text('PREFEITURA MUNICIPAL DE CAMAQUÃ/RS · SERVIÇO DE INSPEÇÃO MUNICIPAL (SIM)', marginX, 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(87, 83, 78);
    doc.text('PARECER DE CONFORMIDADE NORMATIVA', pageWidth - marginX, 11, { align: 'right' });

    doc.setDrawColor(30, 58, 47);
    doc.setLineWidth(0.5);
    doc.line(marginX, 14, pageWidth - marginX, 14);
  };

  let cursorY = topMargin;

  const ensureSpace = (requiredHeight: number) => {
    if (cursorY + requiredHeight > pageHeight - bottomMargin) {
      doc.addPage();
      drawHeaderOnCurrentPage();
      cursorY = topMargin;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(20, 23, 26);
    doc.text(sanitizePdfText(title), marginX, cursorY);

    doc.setDrawColor(214, 211, 209);
    doc.setLineWidth(0.3);
    doc.line(marginX, cursorY + 2, pageWidth - marginX, cursorY + 2);
    cursorY += 6;
  };

  const runTable = (options: UserOptions) => {
    autoTable(doc, {
      margin: { left: marginX, right: marginX, top: topMargin, bottom: bottomMargin },
      startY: cursorY,
      styles: {
        font: 'helvetica',
        fontSize: 8.2,
        cellPadding: 2.3,
        textColor: [28, 25, 23],
        lineColor: [231, 229, 228],
        lineWidth: 0.2,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [30, 58, 47],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.2,
      },
      alternateRowStyles: {
        fillColor: [250, 250, 249],
      },
      didDrawPage: () => {
        drawHeaderOnCurrentPage();
      },
      ...options,
    });
    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 6;
  };

  // Cabeçalho da Página 1
  drawHeaderOnCurrentPage();

  // Título Principal do Relatório
  doc.setFont('times', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(20, 23, 26);
  doc.text('Relatório Técnico de Conformidade Normativa', marginX, cursorY);
  cursorY += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(87, 83, 78);
  const subtitle = sanitizePdfText(
    `${report.documentoNormativoBase} · Lei Municipal nº 2.775/2025 · Emitido em ${report.timestampGeracao}`
  );
  doc.text(subtitle, marginX, cursorY);
  cursorY += 6;

  // Bloco do Veredito
  const palette = VEREDITO_PDF_PALETTE[report.veredito];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const resumoLines = doc.splitTextToSize(sanitizePdfText(report.vereditoResumo), contentWidth - 8);
  const tituloVereditoLines = doc.splitTextToSize(
    sanitizePdfText(report.vereditoTitulo),
    contentWidth - 8
  );
  const verdictBoxHeight = 12 + tituloVereditoLines.length * 4.5 + resumoLines.length * 4 + 3;

  doc.setFillColor(...palette.fill);
  doc.setDrawColor(...palette.border);
  doc.setLineWidth(0.4);
  doc.roundedRect(marginX, cursorY, contentWidth, verdictBoxHeight, 1.5, 1.5, 'FD');

  let boxY = cursorY + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...palette.text);
  doc.text(sanitizePdfText(palette.badge), marginX + 4, boxY);

  boxY += 5;
  doc.setFontSize(10.5);
  doc.text(tituloVereditoLines, marginX + 4, boxY);

  boxY += tituloVereditoLines.length * 4.5 + 1;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(41, 37, 36);
  doc.text(resumoLines, marginX + 4, boxY);

  cursorY += verdictBoxHeight + 5;

  // Faixa de 4 Indicadores Resumo
  const multaUrmTxt =
    report.infracoesAcionadas.length === 0
      ? '0 URMs'
      : report.dosimetria.faixaAjustadaUrmMin === report.dosimetria.faixaAjustadaUrmMax
      ? `${report.dosimetria.faixaAjustadaUrmMax} URMs`
      : `${report.dosimetria.faixaAjustadaUrmMin} a ${report.dosimetria.faixaAjustadaUrmMax} URMs`;

  const multaBrlTxt =
    report.infracoesAcionadas.length === 0
      ? 'R$ 0,00'
      : `${formatBRL(report.dosimetria.valorReaisMin)} a ${formatBRL(
          report.dosimetria.valorReaisMax
        )}`;

  const gravMaxTxt =
    report.dosimetria.gravidadeMaxima === 'nenhuma'
      ? 'Nenhuma'
      : `Máx: ${GRAVIDADE_LABELS[report.dosimetria.gravidadeMaxima]}`;

  const tacAdvTxt = report.ritoProcessual.elegibilidadeTac.cabivel
    ? 'Admite TAC'
    : report.dosimetria.cabeAdvertencia
    ? 'Advertência'
    : 'Sem Benefício';

  runTable({
    theme: 'grid',
    head: [['Infrações (Art. 129)', 'Multa Estimada', 'Enquadramento (Art. 29)', 'TAC / Advertência']],
    body: [
      [
        sanitizePdfText(`${report.infracoesAcionadas.length} (${gravMaxTxt})`),
        sanitizePdfText(`${multaUrmTxt}\n${multaBrlTxt}`),
        sanitizePdfText(
          `${report.impactoRegistral.enquadramentoPequenoPorte ? 'Pequeno Porte' : 'Regime Geral'}\n${input.areaUtilM2} m² úteis`
        ),
        sanitizePdfText(`${tacAdvTxt}\n${report.ritoProcessual.medidasCautelares.length} cautelar(es)`),
      ],
    ],
    headStyles: {
      fillColor: [245, 245, 244],
      textColor: [68, 64, 60],
      fontStyle: 'bold',
      fontSize: 7.8,
    },
    bodyStyles: {
      fontStyle: 'bold',
      fontSize: 8.5,
      textColor: [20, 23, 26],
    },
  });

  // SEÇÃO 1: Dados Simulados (Parâmetros de Entrada)
  drawSectionHeading('1. Identificação e Parâmetros Simulados');
  const catObj = CATEGORIAS_ESTABELECIMENTO.find((c) => c.id === input.categoria);
  const selectedEvents = EVENTOS_DISPONIVEIS.filter((ev) => input.eventos.includes(ev.id));

  const inputRows: Array<[string, string]> = [
    ['Estabelecimento / Caso', input.nomeEstabelecimento || 'Não informado'],
    ['Norma Regulamentar Ativa', report.documentoNormativoBase],
    ['Cenário-Base Utilizado', presetTitulo ? presetTitulo : 'Configuração Manual / Personalizada'],
    ['Natureza Jurídica', NATUREZA_LABEL[input.naturezaJuridica]],
    ['Classificação (Arts. 12–17 e 4º)', catObj ? `${catObj.nome} (${catObj.artigo})` : input.categoria],
    ['Área Útil Computável', `${input.areaUtilM2} m²`],
    ['Registro Sanitário Atual', REGISTRO_LABEL[input.registroPrevio]],
    ['Âmbito Comercial Pretendido', AMBITO_LABEL[input.ambitoComercial]],
    [
      'Adesões e Regime de Atividades',
      `SUSAF-RS: ${input.aderidoSusafRs ? 'Sim' : 'Não'} · SISBI-POA: ${
        input.aderidoSisbiPoa ? 'Sim' : 'Não'
      } · Múltiplas atividades: ${input.multiplasAtividades ? 'Sim' : 'Não'}`,
    ],
    [
      'Conduta e Reincidência',
      `${input.conduta === 'dolosa_ma_fe' ? 'Dolosa / Má-fé' : 'Culposa / Boa-fé'} · ${
        REINCIDENCIA_LABEL[input.reincidencia]
      }`,
    ],
    [
      'Agravantes Específicos',
      `Risco iminente à saúde pública: ${
        input.riscoIminenteSaude ? 'Sim' : 'Não'
      } · Artifício, simulação ou embaraço fiscal: ${
        input.tentativaEmbaracoOuArtilugio ? 'Sim' : 'Não'
      }`,
    ],
    ['Valor da URM de Referência', formatBRL(input.valorUrmReais)],
  ];

  if (input.categoria === 'microqueijaria') {
    inputRows.push(['Volume Diário de Leite', `${input.volumeLeiteDia} L/dia (teto Art. 16 § 5º: 250 L/dia)`]);
  }
  if (input.eventos.includes('paralisacao_temporaria')) {
    inputRows.push(['Duração da Paralisação Simulada', `${input.duracaoParalisacaoDias} dias`]);
  }
  if (input.eventos.includes('analise_fiscal_produto_perecivel')) {
    inputRows.push([
      'Dados da Análise Fiscal',
      `Tipo: ${
        input.tipoAnalise === 'microbiologica' ? 'Microbiológica' : 'Físico-Química'
      } · Validade: ${input.validadeProdutoDias} dias · Ciência do laudo: ${
        input.horasDesdeCienciaLaudo
      } horas`,
    ]);
  }
  inputRows.push([
    `Ocorrências Testadas (${selectedEvents.length})`,
    selectedEvents.length === 0
      ? 'Nenhuma ocorrência específica selecionada.'
      : selectedEvents.map((ev, i) => `${i + 1}) ${ev.titulo}`).join('\n'),
  ]);

  runTable({
    columnStyles: {
      0: { cellWidth: 56, fontStyle: 'bold', textColor: [68, 64, 60] },
      1: { cellWidth: contentWidth - 56 },
    },
    body: inputRows.map(([k, v]) => [sanitizePdfText(k), sanitizePdfText(v)]),
  });

  // SEÇÃO 2: Competência e Impacto Registral
  drawSectionHeading('2. Competência Institucional e Efeitos Registrais');
  const regRows: Array<[string, string]> = [
    ['Órgão Competente', report.competenciaOrgao],
    ['Alcance Territorial', report.alcanceTerritorial],
    ['Situação do Título de Registro', report.impactoRegistral.tituloStatus],
    ['Enquadramento Art. 29', report.impactoRegistral.motivoEnquadramento],
    ['Vínculo Cadastral Exigido', report.impactoRegistral.vinculoCadastral],
    ['Modalidade de Inspeção (Art. 5º)', report.impactoRegistral.inspecaoModalidade],
    ['Produtos e Rótulos', report.impactoRegistral.impactoProdutosRotulos],
    ['Articulação entre Órgãos', report.ritoProcessual.articulacaoOrgaos.join(' · ')],
  ];
  if (report.impactoRegistral.exigenciasEspecificas.length > 0) {
    regRows.push([
      'Condicionantes Acionadas',
      report.impactoRegistral.exigenciasEspecificas.map((ex, i) => `${i + 1}. ${ex}`).join('\n'),
    ]);
  }

  runTable({
    columnStyles: {
      0: { cellWidth: 56, fontStyle: 'bold', textColor: [68, 64, 60] },
      1: { cellWidth: contentWidth - 56 },
    },
    body: regRows.map(([k, v]) => [sanitizePdfText(k), sanitizePdfText(v)]),
  });

  // SEÇÃO 3: Distribuição do Impacto Jurídico (Gráfico + Tabela)
  drawSectionHeading('3. Distribuição do Impacto Jurídico (Risco, Gravidade e Reincidência)');
  const { slices, breakdown, isSemImpacto } = computeImpactSlices(input, report);
  const chartDataUrl = renderPieChartDataUrl(slices);

  if (chartDataUrl) {
    ensureSpace(54);
    const chartSizeMm = 44;
    const chartY = cursorY;
    doc.addImage(chartDataUrl, 'PNG', marginX, chartY, chartSizeMm, chartSizeMm);

    autoTable(doc, {
      margin: { left: marginX + chartSizeMm + 4, right: marginX, top: topMargin, bottom: bottomMargin },
      startY: chartY,
      styles: {
        font: 'helvetica',
        fontSize: 7.8,
        cellPadding: 2,
        textColor: [28, 25, 23],
        lineColor: [231, 229, 228],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [30, 58, 47],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 7.8,
      },
      head: [['Vetor de Impacto', '%', 'Pts', 'Fundamentação']],
      body: breakdown.map((b) => [
        sanitizePdfText(b.name),
        `${b.percent}%`,
        `${b.value}`,
        sanitizePdfText(b.detalhe),
      ]),
      columnStyles: {
        0: { cellWidth: 34, fontStyle: 'bold' },
        1: { cellWidth: 12, halign: 'right' },
        2: { cellWidth: 11, halign: 'right' },
        3: { cellWidth: contentWidth - chartSizeMm - 4 - 57 },
      },
      didDrawPage: () => {
        drawHeaderOnCurrentPage();
      },
    });
    const tableEndY = doc.lastAutoTable?.finalY ?? chartY + chartSizeMm;
    cursorY = Math.max(chartY + chartSizeMm, tableEndY) + 6;
    if (isSemImpacto) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(6, 95, 70);
      doc.text(
        'Nota: Cenário em conformidade preventiva (0 pts nos eixos sancionadores; gráfico ilustra 100% de conformidade).',
        marginX,
        cursorY - 2
      );
      cursorY += 4;
    }
  } else {
    runTable({
      head: [['Vetor de Impacto', 'Participação', 'Peso', 'Fundamentação']],
      body: breakdown.map((b) => [
        sanitizePdfText(b.name),
        `${b.percent}%`,
        `${b.value} pts`,
        sanitizePdfText(b.detalhe),
      ]),
    });
  }

  // SEÇÃO 4: Enquadramento Infracional e Dosimetria
  drawSectionHeading('4. Enquadramento Infracional e Memória de Dosimetria (Arts. 129 a 132)');
  if (report.infracoesAcionadas.length === 0) {
    ensureSpace(10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(68, 64, 60);
    doc.text(
      'Nenhuma infração administrativa prevista nos incisos do Art. 129 foi tipificada neste cenário.',
      marginX,
      cursorY
    );
    cursorY += 7;
  } else {
    runTable({
      head: [['Inciso / Grau', 'Faixa Base', 'Dispositivos', 'Tipificação e Observação Jurídica']],
      body: report.infracoesAcionadas.map((inf) => [
        sanitizePdfText(`Art. 129, ${inf.inciso}\n(${GRAVIDADE_LABELS[inf.gravidade]})`),
        `${inf.urmMin}-${inf.urmMax} URMs`,
        sanitizePdfText(inf.artigosRelacionados.join(', ')),
        sanitizePdfText(`${inf.descricao}\nObs.: ${inf.observacaoJuridica}`),
      ]),
      columnStyles: {
        0: { cellWidth: 28, fontStyle: 'bold' },
        1: { cellWidth: 22 },
        2: { cellWidth: 28 },
        3: { cellWidth: contentWidth - 78 },
      },
    });

    const dosimetriaRows: Array<[string, string]> = [
      [
        'Faixa Base vs. Ajustada',
        `Base: ${report.dosimetria.faixaBaseUrmMin} a ${report.dosimetria.faixaBaseUrmMax} URMs -> Ajustada: ${report.dosimetria.faixaAjustadaUrmMin} a ${report.dosimetria.faixaAjustadaUrmMax} URMs (${formatBRL(report.dosimetria.valorReaisMin)} a ${formatBRL(report.dosimetria.valorReaisMax)})`,
      ],
      ['Advertência por Escrito (Art. 131 I)', report.dosimetria.motivoAdvertencia],
      [
        'Fatores Aplicados',
        report.dosimetria.fatoresAplicados.length > 0
          ? report.dosimetria.fatoresAplicados.map((f, i) => `${i + 1}. ${f}`).join('\n')
          : 'Nenhum agravante ou atenuante aplicado sobre a faixa base.',
      ],
    ];
    if (report.dosimetria.riscoCassacao) {
      dosimetriaRows.push([
        'Alerta Máximo (Art. 131 VIII)',
        'Risco de CASSAÇÃO DO REGISTRO e vedação de novo registro ou atividade por até 2 anos por reincidência em infração gravíssima.',
      ]);
    }
    runTable({
      columnStyles: {
        0: { cellWidth: 52, fontStyle: 'bold', textColor: [68, 64, 60] },
        1: { cellWidth: contentWidth - 52 },
      },
      body: dosimetriaRows.map(([k, v]) => [sanitizePdfText(k), sanitizePdfText(v)]),
    });
  }

  // SEÇÃO 5: Medidas Cautelares, TAC, Contraprova e Prazos
  drawSectionHeading('5. Rito Processual, Medidas Cautelares, TAC e Prazos');
  const ritoRows: Array<[string, string]> = [
    [
      'Medidas Cautelares Imediatas',
      report.ritoProcessual.medidasCautelares.length === 0
        ? 'Nenhuma medida cautelar imediata acionada.'
        : report.ritoProcessual.medidasCautelares.map((m, i) => `${i + 1}. ${m}`).join('\n'),
    ],
    ['Destinação Sanitária', report.ritoProcessual.destinacaoSanitaria],
    ['Elegibilidade ao TAC (Art. 138)', report.ritoProcessual.elegibilidadeTac.motivo],
    [
      'Perícia de Contraprova (Arts. 103/107)',
      report.ritoProcessual.analiseContraprova.aplicavel
        ? `${report.ritoProcessual.analiseContraprova.motivo} (Prazo: ${report.ritoProcessual.analiseContraprova.prazoPedido})`
        : 'Não acionada no cenário atual (aplicável em análises fiscais laboratoriais).',
    ],
  ];

  runTable({
    columnStyles: {
      0: { cellWidth: 52, fontStyle: 'bold', textColor: [68, 64, 60] },
      1: { cellWidth: contentWidth - 52 },
    },
    body: ritoRows.map(([k, v]) => [sanitizePdfText(k), sanitizePdfText(v)]),
  });

  runTable({
    head: [['Etapa Processual', 'Prazo Legal', 'Fundamento']],
    body: report.ritoProcessual.prazosChave.map((p) => [
      sanitizePdfText(p.etapa),
      sanitizePdfText(p.prazo),
      sanitizePdfText(p.fundamento),
    ]),
    columnStyles: {
      0: { cellWidth: 90 },
      1: { cellWidth: 54, fontStyle: 'bold' },
      2: { cellWidth: contentWidth - 144 },
    },
  });

  // SEÇÃO 6: Recomendações Práticas para Tomada de Decisão
  drawSectionHeading('6. Recomendações Práticas para Tomada de Decisão');
  runTable({
    head: [['Coordenação / Fiscalização do SIM', 'Estabelecimento / Assessoria Técnica']],
    body: [
      [
        sanitizePdfText(report.recomendacoesGestorSim.map((r, i) => `${i + 1}. ${r}`).join('\n\n')),
        sanitizePdfText(
          report.recomendacoesEstabelecimento.map((r, i) => `${i + 1}. ${r}`).join('\n\n')
        ),
      ],
    ],
    columnStyles: {
      0: { cellWidth: contentWidth / 2 },
      1: { cellWidth: contentWidth / 2 },
    },
  });

  // SEÇÃO 7 (opcional): Plano de Ação Corretiva
  let nextSectionNum = 7;
  if (includedCorrectiveActions.length > 0) {
    drawSectionHeading(
      `${nextSectionNum}. Plano de Ação Corretiva — Medidas de Mitigação e Prazos`
    );
    nextSectionNum += 1;
    runTable({
      head: [['Prioridade / Origem', 'Medida de Mitigação', 'Prazo de Regularização', 'Base Legal']],
      body: includedCorrectiveActions.map((m) => [
        sanitizePdfText(`${PRIORIDADE_PDF_LABEL[m.prioridade]}\n${m.origem}`),
        sanitizePdfText(`${m.titulo}\n${m.medidaMitigacao}`),
        sanitizePdfText(m.prazoSugerido),
        sanitizePdfText(m.fundamentoLegal),
      ]),
      columnStyles: {
        0: { cellWidth: 34, fontStyle: 'bold' },
        1: { cellWidth: 74 },
        2: { cellWidth: 42, fontStyle: 'bold' },
        3: { cellWidth: contentWidth - 150 },
      },
    });
  }

  // Confronto Normativo (Minuta × Lei Municipal nº 2.775/2025)
  drawSectionHeading(
    `${nextSectionNum}. Confronto Normativo (Minuta do Decreto × Lei Municipal nº 2.775/2025)`
  );
  nextSectionNum += 1;
  if (report.confrontoNormativo.itens.length > 0) {
    runTable({
      head: [['Tema / Status', 'Minuta do Decreto', 'Lei nº 2.775/2025', 'Parecer de Confronto']],
      body: report.confrontoNormativo.itens.map((item) => {
        const statusTxt =
          item.statusConformidade === 'atencao_legal'
            ? 'ATENÇÃO DE LEGALIDADE'
            : item.statusConformidade === 'compativel'
            ? 'Confronto Literal Ativo'
            : 'Remissão Expressa';
        const leiTxt = item.leiTextoLiteral
          ? `${item.dispositivoLei}: "${item.leiTextoLiteral}"`
          : `${item.dispositivoLei}: ${item.leiResumoReferencia}`;
        return [
          sanitizePdfText(`${item.tema}\n[${statusTxt}]`),
          sanitizePdfText(`${item.dispositivoMinuta}\n${item.impactoMinuta}`),
          sanitizePdfText(leiTxt),
          sanitizePdfText(item.analiseJuridica),
        ];
      }),
      columnStyles: {
        0: { cellWidth: 34, fontStyle: 'bold' },
        1: { cellWidth: 46 },
        2: { cellWidth: 52 },
        3: { cellWidth: contentWidth - 132 },
      },
    });
  }

  // Alertas de Técnica Legislativa na Minuta (se houver)
  if (report.alertasMinutaRelacionados.length > 0) {
    drawSectionHeading(
      `${nextSectionNum}. Alertas de Técnica Legislativa Identificados na Minuta`
    );
    runTable({
      head: [['Dispositivo', 'Problema Identificado', 'Sugestão de Redação']],
      body: report.alertasMinutaRelacionados.map((a) => [
        sanitizePdfText(`${a.dispositivo}\n(${a.pagina})`),
        sanitizePdfText(a.problemaIdentificado),
        sanitizePdfText(a.sugestaoRedacao),
      ]),
      columnStyles: {
        0: { cellWidth: 34, fontStyle: 'bold' },
        1: { cellWidth: (contentWidth - 34) / 2 },
        2: { cellWidth: (contentWidth - 34) / 2 },
      },
    });
  }

  // Bloco Formal de Encerramento / Autenticação para Órgãos Fiscalizadores
  ensureSpace(34);
  doc.setDrawColor(214, 211, 209);
  doc.setFillColor(250, 250, 249);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, cursorY, contentWidth, 28, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(20, 23, 26);
  doc.text('Termo de Encerramento Técnico-Fiscal', marginX + 4, cursorY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(87, 83, 78);
  doc.text(
    sanitizePdfText(
      'Documento gerado pelo sistema SimulaSIM Camaquã com base nos dispositivos da Minuta do Decreto regulamentador da Lei Municipal nº 2.775/2025, para instrução de análises técnicas, fiscalizações e deliberações administrativas.'
    ),
    marginX + 4,
    cursorY + 10.5,
    { maxWidth: contentWidth - 8 }
  );

  doc.setDrawColor(168, 162, 158);
  doc.line(marginX + 4, cursorY + 21.5, marginX + 78, cursorY + 21.5);
  doc.line(marginX + 94, cursorY + 21.5, pageWidth - marginX - 4, cursorY + 21.5);
  doc.setFontSize(7.2);
  doc.text('Responsável Técnico / Autoridade Fiscalizadora (SIM / VISA)', marginX + 4, cursorY + 25);
  doc.text('Protocolo / Processo Administrativo / Data', marginX + 94, cursorY + 25);

  // Rodapé com numeração em todas as páginas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(231, 229, 228);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 13, pageWidth - marginX, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text(
      sanitizePdfText(
        `SimulaSIM Camaquã · Lei Municipal nº 2.775/2025 · ${
          input.nomeEstabelecimento || 'Cenário Simulado'
        } · ${report.timestampGeracao}`
      ),
      marginX,
      pageHeight - 8.5
    );
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - marginX, pageHeight - 8.5, {
      align: 'right',
    });
  }

  const slugName = (input.nomeEstabelecimento || 'cenario-sim')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`parecer-conformidade-sim-${slugName || 'camaqua'}-${dateStamp}.pdf`);
}
