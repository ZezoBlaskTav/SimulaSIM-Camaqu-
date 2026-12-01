import {
  AUDITORIA_MINUTA,
  AuditoriaMinutaItem,
  CATEGORIAS_ESTABELECIMENTO,
  GRAVIDADE_FAIXAS,
  Gravidade,
  INFRACOES_ART_129,
  InfracaoDecreto,
  SimulationInput,
} from '../data/decretoData';
import {
  ConfrontoItem,
  LeiArtigo,
  buildConfrontoNormativo,
} from '../data/lei2775Data';
import {
  DEFAULT_NORMATIVE_PARAMETERS,
  NormativeParameters,
} from '../data/normativeRepository';

export interface NormativeRuntimeContext {
  documentoPrincipalTitulo?: string;
  infracoesCatalogo?: InfracaoDecreto[];
  auditoriaCatalogo?: AuditoriaMinutaItem[];
  parametros?: Partial<NormativeParameters>;
  leiRotulo?: string;
}

export type VereditoNivel =
  | 'CONFORME'
  | 'ADEQUACAO_ORIENTADA'
  | 'PENDENCIA_REGISTRAL'
  | 'INFRACAO_SANAVEL'
  | 'RISCO_CRITICO_INTERDICAO';

export interface ImpactoRegistral {
  tituloStatus: string;
  enquadramentoPequenoPorte: boolean;
  motivoEnquadramento: string;
  vinculoCadastral: string;
  inspecaoModalidade: string;
  exigenciasEspecificas: string[];
  impactoProdutosRotulos: string;
}

export interface DosimetriaCalculo {
  gravidadeMaxima: Gravidade | 'nenhuma';
  faixaBaseUrmMin: number;
  faixaBaseUrmMax: number;
  faixaAjustadaUrmMin: number;
  faixaAjustadaUrmMax: number;
  valorReaisMin: number;
  valorReaisMax: number;
  fatoresAplicados: string[];
  cabeAdvertencia: boolean;
  motivoAdvertencia: string;
  riscoCassacao: boolean;
}

export interface RitoProcessualAnalise {
  medidasCautelares: string[];
  destinacaoSanitaria: string;
  analiseContraprova: {
    aplicavel: boolean;
    cabimentoTriplicata: boolean;
    motivo: string;
    prazoPedido: string;
  };
  elegibilidadeTac: {
    cabivel: boolean;
    motivo: string;
  };
  prazosChave: Array<{ etapa: string; prazo: string; fundamento: string }>;
  articulacaoOrgaos: string[];
}

export type PrioridadeMedida = 'imediata' | 'curto_prazo' | 'adequacao_estrutural';

export interface MedidaCorretivaSugerida {
  id: string;
  origem: string;
  titulo: string;
  medidaMitigacao: string;
  prazoSugerido: string;
  prioridade: PrioridadeMedida;
  fundamentoLegal: string;
}

export interface ComplianceReport {
  timestampGeracao: string;
  documentoNormativoBase: string;
  veredito: VereditoNivel;
  vereditoTitulo: string;
  vereditoResumo: string;
  competenciaOrgao: string;
  alcanceTerritorial: string;
  impactoRegistral: ImpactoRegistral;
  infracoesAcionadas: InfracaoDecreto[];
  dosimetria: DosimetriaCalculo;
  ritoProcessual: RitoProcessualAnalise;
  recomendacoesGestorSim: string[];
  recomendacoesEstabelecimento: string[];
  planoAcaoCorretiva: MedidaCorretivaSugerida[];
  alertasMinutaRelacionados: AuditoriaMinutaItem[];
  confrontoNormativo: {
    possuiTextoLiteralLei: boolean;
    itens: ConfrontoItem[];
  };
}

const GRAVIDADE_PESO: Record<Gravidade, number> = {
  leve: 1,
  moderada: 2,
  grave: 3,
  gravissima: 4,
};

function buildPlanoAcaoCorretiva(
  input: SimulationInput,
  infracoesAcionadas: InfracaoDecreto[],
  veredito: VereditoNivel,
  gravidadeMaxima: Gravidade | 'nenhuma',
  enquadramentoPequenoPorte: boolean,
  tacCabivel: boolean,
  cabeAdvertencia: boolean,
  contraprovaAplicavel: boolean,
  cabimentoTriplicata: boolean
): MedidaCorretivaSugerida[] {
  const plano: MedidaCorretivaSugerida[] = [];
  const addedIds = new Set<string>();

  const pushMedida = (m: MedidaCorretivaSugerida) => {
    if (!addedIds.has(m.id)) {
      addedIds.add(m.id);
      plano.push(m);
    }
  };

  const prazoOrientadoOuAdvertencia =
    veredito === 'ADEQUACAO_ORIENTADA'
      ? 'Prazo prévio de regularização (Notificação Orientativa — Art. 2º § 1º)'
      : cabeAdvertencia
      ? 'Até 30 dias após advertência por escrito (Art. 131 I)'
      : tacCabivel
      ? 'Cronograma pactuado em TAC antes da decisão de 1ª instância (Art. 138)'
      : '15 dias úteis para defesa/saneamento (Art. 134 V)';

  const coveredIncisos = new Set<string>();

  // 1. Medidas específicas por evento/infração crítica acionada
  if (
    input.eventos.includes('agua_nao_conforme') ||
    infracoesAcionadas.some((i) => i.inciso === 'XVII')
  ) {
    coveredIncisos.add('XVII');
    pushMedida({
      id: 'pac-agua-potabilidade',
      origem: 'Art. 129, Inciso XVII · Água de Abastecimento',
      titulo: 'Restauração da potabilidade da água e higienização de reservatórios',
      medidaMitigacao:
        'Manter suspensão cautelar da produção, identificar e corrigir a fonte de contaminação, executar limpeza/desinfecção dos reservatórios (Art. 82), ajustar dosagem e controle diário de cloro residual livre no PAC (Art. 91 § 1º) e apresentar novo laudo oficial de potabilidade.',
      prazoSugerido: 'Imediato (suspensão mantida até laudo oficial conforme — Art. 110)',
      prioridade: 'imediata',
      fundamentoLegal: 'Arts. 82, 91 § 1º, 110 e 129 XVII',
    });
  }

  if (
    input.eventos.includes('analise_fiscal_produto_perecivel') ||
    infracoesAcionadas.some((i) => i.inciso === 'XLI' || i.inciso === 'XLVI')
  ) {
    coveredIncisos.add('XLI');
    coveredIncisos.add('XLVI');
    pushMedida({
      id: 'pac-recall-plano-analise',
      origem: 'Art. 129, Inciso XLI · Análise Fiscal Não Conforme',
      titulo: 'Recolhimento (recall) do lote, plano de ação corretiva e Teste para Liberação',
      medidaMitigacao:
        'Executar recolhimento imediato do lote não conforme no comércio, investigar desvios nos Programas de Autocontrole (PAC), protocolar plano de ação corretiva no SIM e realizar novo ensaio laboratorial oficial — Teste para Liberação (TL) — para autorizar retomada.',
      prazoSugerido: '5 dias úteis para plano de ação e recall (Art. 106 § 2º)',
      prioridade: 'imediata',
      fundamentoLegal: 'Art. 106 §§ 1º–3º, Art. 109 § 1º e Art. 129 XVIII/XLI',
    });

    if (contraprovaAplicavel && cabimentoTriplicata && input.horasDesdeCienciaLaudo <= 48) {
      pushMedida({
        id: 'pac-contraprova-48h',
        origem: 'Arts. 103 e 107 · Direito de Defesa Laboratorial',
        titulo: 'Protocolo tempestivo de perícia de contraprova (amostra físico-química)',
        medidaMitigacao:
          'Protocolar requerimento formal de contraprova indicando assistente técnico habilitado e quesitos técnicos, preservando intacto o lacre da amostra sob guarda do estabelecimento.',
        prazoSugerido: '48 horas improrrogáveis da ciência do laudo (Art. 107 e Art. 128 § 1º)',
        prioridade: 'imediata',
        fundamentoLegal: 'Arts. 103, 107 §§ 1º–7º e 128 § 1º',
      });
    }
  }

  if (
    input.eventos.includes('abate_sem_inspecao_ou_aviso') ||
    infracoesAcionadas.some((i) => i.inciso === 'XLIV')
  ) {
    coveredIncisos.add('XLIV');
    pushMedida({
      id: 'pac-abate-inspecao',
      origem: 'Art. 129, Inciso XLIV · Abate e Bem-Estar Animal',
      titulo: 'Cessação de abate sem inspeção e implantação de agenda prévia de 24h',
      medidaMitigacao:
        'Paralisar imediatamente a linha de abate irregular, dar destinação sanitária/inutilização às carcaças apreendidas (Art. 125) e instituir rotina obrigatória de comunicação prévia com no mínimo 24 horas de antecedência para viabilizar inspeção veterinária ante e post mortem.',
      prazoSugerido: 'Imediato (interdição da linha) · Aviso prévio >= 24h antes do próximo abate',
      prioridade: 'imediata',
      fundamentoLegal: 'Art. 5º § 1º, Art. 67/68 VI, Art. 94, Art. 123 II e Art. 125',
    });
  }

  if (
    input.eventos.includes('quebra_cadeia_frio_recongelamento') ||
    infracoesAcionadas.some((i) => i.inciso === 'XXIII')
  ) {
    coveredIncisos.add('XXIII');
    pushMedida({
      id: 'pac-cadeia-frio',
      origem: 'Art. 129, Inciso XXIII · Conservação e Cadeia do Frio',
      titulo: 'Segregação de lotes descongelados e recalibração de câmaras frias',
      medidaMitigacao:
        'Segregar imediatamente matérias-primas e produtos com quebra da cadeia do frio (vedado recongelamento — Art. 98), cumprir destinação sanitária determinada pelo SIM, realizar manutenção preventiva dos equipamentos de frio e implantar registro contínuo de temperatura no PAC.',
      prazoSugerido: 'Imediato (segregação cautelar) · Até 15 dias úteis para revisão do PAC',
      prioridade: 'imediata',
      fundamentoLegal: 'Art. 98 parágrafo único, Art. 123 I, Art. 125 e Art. 129 XXIII',
    });
  }

  if (
    input.eventos.includes('rotulagem_irregular_ou_leite_cru') ||
    infracoesAcionadas.some((i) => ['V', 'X', 'XII', 'XXXV'].includes(i.inciso))
  ) {
    coveredIncisos.add('V');
    coveredIncisos.add('X');
    coveredIncisos.add('XII');
    coveredIncisos.add('XXXV');
    pushMedida({
      id: 'pac-rotulagem-adequacao',
      origem: 'Art. 129, Incisos V / X / XXXV · Rotulagem e Embalagem',
      titulo: 'Recolhimento de embalagens irregulares e aprovação eletrônica de nova arte',
      medidaMitigacao:
        'Suspender expedição dos itens sem aprovação ou sem advertências legais, revisar artes de rótulo com os 12 itens do Art. 53 § 3º, incluir advertência em caixa-alta/negrito para leite cru (Art. 57 § 4º) ou mel < 1 ano (Art. 61) e submeter no sistema eletrônico do SIM.',
      prazoSugerido:
        input.conduta === 'dolosa_ma_fe'
          ? 'Imediato (suspensão de comercialização) · Reavaliação após defesa (15 dias úteis)'
          : prazoOrientadoOuAdvertencia,
      prioridade: input.conduta === 'dolosa_ma_fe' ? 'imediata' : 'curto_prazo',
      fundamentoLegal: 'Arts. 25, 45, 53 § 3º, 54 § 3º, 57 § 4º e 61',
    });
  }

  if (
    input.eventos.includes('reforma_sem_aprovacao_previa') ||
    infracoesAcionadas.some((i) => i.inciso === 'I')
  ) {
    coveredIncisos.add('I');
    pushMedida({
      id: 'pac-reforma-projeto',
      origem: 'Art. 129, Inciso I · Obras e Alteração Estrutural',
      titulo: 'Embargo/isolamento da área reformada e protocolo do projeto com convenção de cores',
      medidaMitigacao:
        'Paralisar intervenções não autorizadas e isolar fisicamente áreas em obra da produção (Art. 42 § 1º); protocolar no sistema eletrônico do SIM as plantas com convenção de cores (preto: conservar; vermelho: construir; amarelo: demolir — Art. 41 II), layout de fluxos e Memorial atualizado.',
      prazoSugerido: input.riscoIminenteSaude
        ? 'Imediato (paralisação de obra) · Até 15 dias úteis para protocolo técnico'
        : prazoOrientadoOuAdvertencia,
      prioridade: input.riscoIminenteSaude ? 'imediata' : 'adequacao_estrutural',
      fundamentoLegal: 'Arts. 40 parágrafo único, 41 II, 42 §§ 1º–2º e 131 IX',
    });
  }

  if (
    input.eventos.includes('transferencia_sem_comunicacao') ||
    infracoesAcionadas.some((i) => i.inciso === 'II')
  ) {
    coveredIncisos.add('II');
    pushMedida({
      id: 'pac-transferencia-titularidade',
      origem: 'Art. 129, Inciso II · Transferência de Responsabilidade',
      titulo: 'Regularização da averbação de titularidade e assinatura do Termo de Responsabilidade',
      medidaMitigacao:
        'Protocolar contrato de cessão/locação/venda, documentos do novo titular (CNPJ ou CPF+CAF), ART atualizada, Termo de Responsabilidade assumindo pendências sanitárias (Art. 30 § 8º) e novo registro de produtos/rótulos (Art. 32).',
      prazoSugerido: '30 dias úteis após comunicação formal (sob pena de suspensão — Art. 30 § 6º)',
      prioridade: 'curto_prazo',
      fundamentoLegal: 'Art. 30 §§ 1º a 10, Art. 31 e Art. 32',
    });
  }

  if (
    input.eventos.includes('atraso_cronograma_analises') ||
    infracoesAcionadas.some((i) => ['IV', 'XXXIII', 'L'].includes(i.inciso))
  ) {
    coveredIncisos.add('IV');
    coveredIncisos.add('XXXIII');
    coveredIncisos.add('L');
    const graveOuReinc =
      input.reincidencia === 'segunda_consecutiva_analise' ||
      infracoesAcionadas.some((i) => i.inciso === 'XXXIII' || i.inciso === 'L');
    pushMedida({
      id: 'pac-cronograma-laboratorial',
      origem: 'Art. 129, Incisos IV / XXXIII / L · Cronograma de Análises',
      titulo: 'Coleta imediata das amostras em atraso e recalendarização laboratorial no PAC',
      medidaMitigacao:
        'Coletar e encaminhar imediatamente as amostras de produto pronto e água em atraso para laboratório credenciado (Art. 101), protocolar os laudos no sistema do SIM e instituir calendário preventivo com alertas de periodicidade no PAC.',
      prazoSugerido: graveOuReinc
        ? '10 dias úteis (risco de suspensão cautelar do produto/registro — Art. 111 §§ 1º–2º)'
        : prazoOrientadoOuAdvertencia,
      prioridade: graveOuReinc ? 'imediata' : 'curto_prazo',
      fundamentoLegal: 'Arts. 101, 111 §§ 1º–2º e 112',
    });
  }

  if (
    input.eventos.includes('microqueijaria_leite_terceiros_ou_excesso') ||
    infracoesAcionadas.some((i) => i.inciso === 'VII' || i.inciso === 'XIV')
  ) {
    coveredIncisos.add('VII');
    coveredIncisos.add('XIV');
    pushMedida({
      id: 'pac-microqueijaria-limite',
      origem: 'Art. 129, Incisos VII / XIV · Capacidade e Origem do Leite',
      titulo: 'Restrição ao teto de 250 L/dia próprios ou pedido de reenquadramento cadastral',
      medidaMitigacao:
        'Cessar imediatamente a recepção de leite de propriedades de terceiros e limitar o processamento a 250 L/dia de produção própria (Art. 16 § 5º), ou protocolar pedido de alteração de categoria para Queijaria / Unidade de Beneficiamento com ampliação estrutural e PAC compatível.',
      prazoSugerido: 'Imediato (cessar leite de terceiros) · Até 30 dias úteis para reenquadramento',
      prioridade: 'curto_prazo',
      fundamentoLegal: 'Art. 16 § 5º, Art. 29 III e Art. 68 § 3º',
    });
  }

  if (
    input.eventos.includes('comercio_intermunicipal_sem_equivalencia') ||
    infracoesAcionadas.some((i) => i.inciso === 'XXV')
  ) {
    coveredIncisos.add('XXV');
    pushMedida({
      id: 'pac-equivalencia-territorial',
      origem: 'Art. 129, Inciso XXV · Alcance Territorial',
      titulo: 'Limitação da venda a Camaquã/RS até reconhecimento no SUSAF-RS ou SISBI-POA',
      medidaMitigacao:
        'Suspender imediatamente expedições para fora de Camaquã, atualizar rotas logísticas e, havendo interesse de expansão intermunicipal ou interestadual, solicitar auditoria de adesão e equivalência ao SUSAF-RS ou SISBI-POA junto ao SIM.',
      prazoSugerido: 'Imediato (restringir ao território municipal) · Adesão prévia antes de expedir',
      prioridade: 'imediata',
      fundamentoLegal: 'Art. 2º §§ 5º–6º e Art. 115 §§ 1º–2º',
    });
  }

  if (
    input.eventos.includes('fraude_adulteracao_ou_embaraco') ||
    infracoesAcionadas.some((i) => ['XXVI', 'XXXVIII', 'XL'].includes(i.inciso))
  ) {
    coveredIncisos.add('XXVI');
    coveredIncisos.add('XXXVIII');
    coveredIncisos.add('XL');
    pushMedida({
      id: 'pac-fraude-rastreabilidade',
      origem: 'Art. 129, Incisos XXVI / XXXVIII / XL · Fraude e Embaraço Fiscal',
      titulo: 'Interrupção cautelar de produção, auditoria de rastreabilidade e defesa administrativa',
      medidaMitigacao:
        'Cumprir integralmente a suspensão cautelar (Art. 108/123 II), franquear livre acesso fiscal e documentos (Art. 11 § 3º), executar auditoria completa de fornecedores/formulações/lotes e apresentar defesa escrita formal demonstrando eliminação das não conformidades.',
      prazoSugerido: 'Imediato (medida cautelar) · 15 dias úteis para defesa escrita (Art. 134 V)',
      prioridade: 'imediata',
      fundamentoLegal: 'Arts. 11 § 3º, 108, 123 II, 134 V e 144 § 1º',
    });
  }

  if (infracoesAcionadas.some((i) => i.inciso === 'XXXI')) {
    coveredIncisos.add('XXXI');
    pushMedida({
      id: 'pac-registro-obrigatorio',
      origem: 'Art. 129, Inciso XXXI · Operação Sem Registro',
      titulo: 'Suspensão da atividade produtiva até obtenção do Título de Registro SIM',
      medidaMitigacao:
        'Interromper a produção/comercialização irregular (Art. 18 § 1º) e iniciar imediatamente o processo eletrônico de registro completo (Requerimento, Vistoria Prévia, Projeto 1:100, Licenças, BPF/PAC/ASO e Vistoria Final).',
      prazoSugerido: 'Imediato (vedado operar sem título) · Até 6 meses para concluir registro (Art. 28 § 4º)',
      prioridade: 'imediata',
      fundamentoLegal: 'Arts. 18 § 1º, 19 a 28 e 129 XXXI',
    });
  }

  // 2. Fallback para quaisquer outras infrações do Art. 129 não cobertas acima
  for (const inf of infracoesAcionadas) {
    if (coveredIncisos.has(inf.inciso)) continue;
    pushMedida({
      id: `pac-inciso-${inf.inciso}`,
      origem: `Art. 129, Inciso ${inf.inciso} · ${inf.tema}`,
      titulo: `Mitigação e saneamento da infração tipificada no Inciso ${inf.inciso}`,
      medidaMitigacao: `Corrigir imediatamente a conduta descrita no Inciso ${inf.inciso} (${inf.descricao.slice(0, 140)}${inf.descricao.length > 140 ? '...' : ''}) com revisão dos procedimentos correspondentes no PAC e comprovação documental ao SIM. ${inf.observacaoJuridica}`,
      prazoSugerido:
        inf.gravidade === 'gravissima'
          ? 'Imediato (cautelar) · 15 dias úteis para defesa (Art. 134 V)'
          : prazoOrientadoOuAdvertencia,
      prioridade:
        inf.gravidade === 'gravissima' || input.riscoIminenteSaude
          ? 'imediata'
          : inf.gravidade === 'grave'
          ? 'curto_prazo'
          : 'adequacao_estrutural',
      fundamentoLegal: inf.artigosRelacionados.join(', '),
    });
  }

  // 3. Medida específica de TAC ou Procedimento Orientado quando aplicável
  if (tacCabivel && infracoesAcionadas.length > 0) {
    pushMedida({
      id: 'pac-proposta-tac',
      origem: 'Art. 138 · Termo de Ajustamento de Conduta',
      titulo: 'Protocolo de proposta de TAC com cronograma físico-sanitário',
      medidaMitigacao:
        'Apresentar requerimento formal de TAC à Coordenação do SIM com metas objetivas, cronograma de adequações estruturais/operacionais e comprovação intermediária, visando à suspensão e posterior arquivamento do processo sancionador (Art. 138 § 3º).',
      prazoSugerido: 'Antes da decisão administrativa de 1ª instância (Art. 138 caput)',
      prioridade: 'adequacao_estrutural',
      fundamentoLegal: 'Art. 138 §§ 1º a 5º',
    });
  }

  // 4. Medidas registrais/procedimentais quando não há infração punitiva ou há eventos de ciclo de vida
  if (input.eventos.includes('novo_registro_viabilidade')) {
    pushMedida({
      id: 'pac-fluxo-novo-registro',
      origem: 'Arts. 18 a 28 · Implantação de Registro Eletrônico',
      titulo: 'Execução sequencial das 7 etapas do processo eletrônico de registro',
      medidaMitigacao: `Protocolar Requerimento (Art. 19), aguardar Vistoria Prévia (Art. 20), anexar projeto 1:100 + licenças ambientais/alvará (Art. 21), qualificar manipuladores em BPF/PAC e ASO antes da Vistoria Final (Art. 23) e registrar rótulos (Art. 25).${enquadramentoPequenoPorte ? ' Solicitar apoio técnico gratuito do SIM/EMATER (Art. 18 § 5º).' : ''}`,
      prazoSugerido: 'Até 6 meses da abertura do protocolo eletrônico (Art. 28 § 4º)',
      prioridade: 'adequacao_estrutural',
      fundamentoLegal: 'Arts. 18 § 5º, 19 a 28 § 4º',
    });
  }

  if (input.eventos.includes('novo_registro_prazo_expirado')) {
    pushMedida({
      id: 'pac-prazo-expirado-registro',
      origem: 'Art. 28 § 4º · Caducidade do Processo',
      titulo: 'Pedido de prorrogação por força maior ou reabertura de protocolo',
      medidaMitigacao:
        'Comprovar formalmente caso fortuito/força maior para pleitear prorrogação extraordinária junto ao SIM ou instaurar novo requerimento eletrônico reaproveitando documentação técnica vigente.',
      prazoSugerido: 'Imediato (antes do arquivamento definitivo de ofício)',
      prioridade: 'curto_prazo',
      fundamentoLegal: 'Art. 28 § 4º',
    });
  }

  if (input.eventos.includes('paralisacao_temporaria')) {
    pushMedida({
      id: 'pac-paralisacao-retomada',
      origem: 'Arts. 35 a 38 · Paralisação Temporária',
      titulo:
        input.duracaoParalisacaoDias > 365
          ? 'Defesa contra cancelamento de ofício e pedido de revalidação'
          : 'Comunicação formal de paralisação/prorrogação e vistoria de retorno',
      medidaMitigacao:
        input.duracaoParalisacaoDias > 365
          ? 'Apresentar manifestação no prazo de 15 dias úteis após notificação do SIM (Art. 37 parágrafo único) ou solicitar novo registro caso consumado o cancelamento após 1 ano ininterrupto.'
          : 'Manter vedação absoluta de produção durante a paralisação (Art. 35 § 2º), solicitar prorrogação única se ultrapassar 180 dias e requerer vistoria fiscal prévia à retomada (Art. 35 § 3º).',
      prazoSugerido:
        input.duracaoParalisacaoDias > 365
          ? '15 dias úteis após notificação (Art. 37 parágrafo único)'
          : 'Máximo 180 + 180 dias (teto de 1 ano — Art. 35 § 1º)',
      prioridade: input.duracaoParalisacaoDias > 365 ? 'imediata' : 'curto_prazo',
      fundamentoLegal: 'Arts. 35 §§ 1º–3º, 37 II e 38',
    });
  }

  if (input.eventos.includes('mudanca_endereco')) {
    pushMedida({
      id: 'pac-mudanca-endereco',
      origem: 'Art. 43 · Mudança de Endereço',
      titulo: 'Encerramento do registro antigo, devolução de rótulos e novo processo registral',
      medidaMitigacao:
        'Requerer cancelamento do registro original (Art. 43), entregar ao SIM ou destruir sob fiscalização todo o estoque de embalagens/rótulos com o carimbo do endereço anterior (Art. 56) e abrir novo processo de registro para a nova sede.',
      prazoSugerido: 'Antes da transferência das instalações e início de operação no novo local',
      prioridade: 'adequacao_estrutural',
      fundamentoLegal: 'Arts. 36 § 4º, 43 parágrafo único e 56',
    });
  }

  if (input.eventos.includes('transferencia_com_uso_rotulos')) {
    pushMedida({
      id: 'pac-estoque-rotulos-transferencia',
      origem: 'Arts. 32 e 33 · Estoque Remanescente de Rótulos',
      titulo: 'Autorização excepcional de rótulos com identificação visível do novo titular',
      medidaMitigacao:
        'Obter declaração expressa de autorização do titular anterior, protocolar pedido excepcional de aproveitamento do estoque de embalagens no SIM e apor de forma ostensiva a nova razão social e CNPJ/CPF sobre os rótulos enquanto tramita a nova arte.',
      prazoSugerido: 'Máximo de 180 dias improrrogáveis após deferimento (Art. 33)',
      prioridade: 'curto_prazo',
      fundamentoLegal: 'Arts. 30 § 10, 32 e 33 § 2º',
    });
  }

  if (input.eventos.includes('adequacao_pos_publicacao')) {
    pushMedida({
      id: 'pac-transicao-art149',
      origem: 'Art. 149 · Regra de Transição Normativa',
      titulo: 'Cronograma interno de adaptação aos Arts. 13–17 e 68–92',
      medidaMitigacao:
        'Realizar diagnóstico de lacunas estruturais e documentais dos Programas de Autocontrole (Arts. 68 a 92) e classificação cadastral (Arts. 13 a 17), executando adaptações antes do termo final da regra de transição.',
      prazoSugerido: 'Até 1 (um) ano contado da publicação do Decreto (Art. 149)',
      prioridade: 'adequacao_estrutural',
      fundamentoLegal: 'Art. 149',
    });
  }

  if (input.eventos.includes('atuacao_varejo_conflito_visa')) {
    pushMedida({
      id: 'pac-articulacao-visa',
      origem: 'Art. 4º § 1º e Art. 99 · Delimitação SIM × VISA',
      titulo: 'Alinhamento de alvará sanitário e boas práticas no balcão junto à VISA Municipal',
      medidaMitigacao:
        'Assegurar licenciamento regular na Vigilância Sanitária Municipal para fracionamento e exposição no balcão varejista, mantendo procedência comprovada dos produtos de origem animal adquiridos de estabelecimentos registrados (SIM/SIE/SIF).',
      prazoSugerido: 'Contínuo (atendimento imediato em fiscalização integrada VISA/SIM)',
      prioridade: 'curto_prazo',
      fundamentoLegal: 'Art. 4º § 1º, Art. 99 e Art. 113',
    });
  }

  // 5. Garantia de recomendação preventiva caso o cenário esteja 100% conforme
  if (plano.length === 0) {
    pushMedida({
      id: 'pac-manutencao-preventiva',
      origem: 'Conformidade Preventiva · Arts. 44 § 2º e 87 §§ 2º–4º',
      titulo: 'Rotina preventiva de revisão dos PAC e envio estatístico mensal',
      medidaMitigacao:
        'Manter arquivamento auditável dos registros diários do PAC pelo prazo mínimo de 1 ano ou validade do produto, executar revisão anual documentada dos autocontroles e transmitir regularmente os dados estatísticos mensais no sistema do SIM.',
      prazoSugerido: 'Envio estatístico mensal · Revisão anual do PAC (Art. 87 § 4º)',
      prioridade: 'adequacao_estrutural',
      fundamentoLegal: 'Art. 44 § 2º, Art. 67/68 IV e Art. 87 §§ 2º–4º',
    });
  }

  // Ordenar por prioridade (imediata -> curto_prazo -> adequacao_estrutural)
  const ordemPrioridade: Record<PrioridadeMedida, number> = {
    imediata: 1,
    curto_prazo: 2,
    adequacao_estrutural: 3,
  };
  return plano.sort((a, b) => ordemPrioridade[a.prioridade] - ordemPrioridade[b.prioridade]);
}

function findInfracao(inciso: string, catalogo?: InfracaoDecreto[]): InfracaoDecreto {
  const custom = catalogo && catalogo.length > 0 ? catalogo.find((i) => i.inciso === inciso) : undefined;
  const found = custom ?? INFRACOES_ART_129.find((i) => i.inciso === inciso);
  if (!found) {
    throw new Error(`Inciso não encontrado: ${inciso}`);
  }
  return found;
}

export function runSimulation(
  input: SimulationInput,
  artigosLeiImportados: LeiArtigo[] = [],
  context?: NormativeRuntimeContext
): ComplianceReport {
  const params: NormativeParameters = {
    ...DEFAULT_NORMATIVE_PARAMETERS,
    ...(context?.parametros ?? {}),
    faixasUrm: context?.parametros?.faixasUrm ?? DEFAULT_NORMATIVE_PARAMETERS.faixasUrm,
  };
  const documentoNormativoBase =
    context?.documentoPrincipalTitulo || 'Minuta do Decreto SIM Camaquã (Revisão 01/12/2026)';
  const auditoriaBase =
    context?.auditoriaCatalogo && context.auditoriaCatalogo.length > 0
      ? context.auditoriaCatalogo
      : AUDITORIA_MINUTA;

  const catInfo =
    CATEGORIAS_ESTABELECIMENTO.find((c) => c.id === input.categoria) ?? CATEGORIAS_ESTABELECIMENTO[0];

  const infracoesMap = new Map<string, InfracaoDecreto>();
  const addInf = (inciso: string) => {
    const inf = findInfracao(inciso, context?.infracoesCatalogo);
    infracoesMap.set(inf.inciso, inf);
  };

  const medidasCautelares: string[] = [];
  const exigenciasEspecificas: string[] = [];
  const articulacaoOrgaos: string[] = [];
  const recGestor: string[] = [];
  const recEstab: string[] = [];
  const alertasIds = new Set<string>();

  // 1. Enquadramento Pequeno Porte (Art. 29) e Vínculo (Art. 18 § 4º)
  const tetoM2 = params.tetoPequenoPorteM2;
  const tetoLeite = params.tetoMicroqueijariaLitros;
  const atendeArea = input.areaUtilM2 <= tetoM2;
  const enquadramentoPequenoPorte =
    (input.naturezaJuridica === 'agroindustria_familiar_caf' && atendeArea) ||
    (input.naturezaJuridica === 'mei_epp' && atendeArea);

  let motivoEnquadramento = '';
  if (input.naturezaJuridica === 'agroindustria_familiar_caf') {
    motivoEnquadramento = atendeArea
      ? `Enquadra-se no Art. 29 (agricultor familiar com área útil de ${input.areaUtilM2} m² ≤ ${tetoM2} m², excluídos vestiários, sanitários, escritórios, refeitórios, depósito de embalagens e circulação externa pelo § 1º).`
      : `Não se enquadra no regime simplificado do Art. 29 porque a área útil informada (${input.areaUtilM2} m²) ultrapassa o teto legal de ${tetoM2} m² (Art. 29 II).`;
  } else if (input.naturezaJuridica === 'mei_epp') {
    motivoEnquadramento = atendeArea
      ? `Pode pleitear enquadramento como estabelecimento equivalente caso a caso pelo SIM (Art. 29 § 2º), pois possui área útil de ${input.areaUtilM2} m² ≤ ${tetoM2} m² e depende de escala artesanal/pequena escala.`
      : `Excede o limite de área útil de ${tetoM2} m² previsto no Art. 29 II, afastando a equivalência do § 2º.`;
  } else {
    motivoEnquadramento =
      'Empresa em regime geral — aplicam-se integralmente os requisitos estruturais e de Programas de Autocontrole proporcionais ao Risco Estimado (RE).';
  }

  const vinculoCadastral =
    input.naturezaJuridica === 'agroindustria_familiar_caf'
      ? 'CPF do titular + Cadastro Nacional da Agricultura Familiar (CAF) vigente (Art. 18 § 4º), além de Inscrição Estadual ou Talão de Produtor (Art. 22 IV).'
      : 'Cadastro Nacional da Pessoa Jurídica (CNPJ) + Contrato Social ou equivalente (Art. 18 § 4º e Art. 22 II-III).';
  if (input.naturezaJuridica === 'agroindustria_familiar_caf') {
    alertasIds.add('aud-19-ref');
  }

  // 2. Competência e Isenção (Arts. 2º, 4º, 99, 115)
  let competenciaOrgao = 'Serviço de Inspeção Municipal (SIM) — Secretaria Municipal de Desenvolvimento Rural';
  if (input.categoria === 'comercio_varejista' || input.ambitoComercial === 'varejo_balcao') {
    competenciaOrgao =
      'Vigilância Sanitária Municipal (VISA) — competência exclusiva no varejo/balcão (Art. 4º § 1º), com atuação supletiva/articulada do SIM (Art. 99 e Art. 113).';
    articulacaoOrgaos.push('Vigilância Sanitária Municipal (VISA) — competência primária no comércio varejista (Art. 4º § 1º).');
  } else if (input.registroPrevio === 'sie_rs' || input.registroPrevio === 'sif_mapa') {
    competenciaOrgao =
      input.registroPrevio === 'sie_rs'
        ? 'Serviço de Inspeção Estadual (SIE/RS) — isento de registro e fiscalização industrial no SIM (Art. 2º §§ 2º e 3º), sujeito a barreiras sanitárias e VISA no varejo.'
        : 'Serviço de Inspeção Federal (SIF/MAPA) — isento de registro e fiscalização industrial no SIM (Art. 2º §§ 2º e 3º), sujeito a barreiras sanitárias e VISA no varejo.';
    articulacaoOrgaos.push(
      'Manter respeito à isenção de dupla fiscalização industrial (Art. 2º § 3º), limitando atuação municipal ao varejo (VISA) e trânsito/barreiras sanitárias (Art. 119 e Art. 129 § 4º).'
    );
  }

  // Alcance territorial (Art. 2º §§ 4º-6º, Art. 115)
  let alcanceTerritorial = 'Comércio autorizado exclusivamente no território do Município de Camaquã (Art. 2º § 5º e Art. 115).';
  if (input.registroPrevio === 'sif_mapa') {
    alcanceTerritorial = 'Comércio em todo o território nacional (SIF/MAPA — Art. 2º § 4º).';
  } else if (input.registroPrevio === 'sie_rs') {
    alcanceTerritorial = 'Comércio estadual autorizado no RS, inclusive entrada em Camaquã (Art. 2º § 4º).';
  } else if (input.aderidoSisbiPoa) {
    alcanceTerritorial = 'Comércio estendido ao âmbito nacional/interestadual mediante integração reconhecida ao SISBI-POA/SUASA (Art. 2º § 6º III e Art. 115 § 2º).';
  } else if (input.aderidoSusafRs) {
    alcanceTerritorial = 'Comércio estendido aos demais municípios do RS mediante adesão e equivalência no SUSAF-RS (Art. 2º § 6º II e Art. 115 § 1º).';
  }

  if (
    input.registroPrevio === 'sim_camaqua' &&
    input.ambitoComercial === 'intermunicipal_rs' &&
    !input.aderidoSusafRs &&
    !input.aderidoSisbiPoa
  ) {
    addInf('XXV');
    exigenciasEspecificas.push(
      'Comercialização intermunicipal vedada sem reconhecimento de equivalência ao SUSAF-RS, consórcio intermunicipal ou SISBI-POA (Art. 115 §§ 1º e 2º).'
    );
  }
  if (
    input.registroPrevio === 'sim_camaqua' &&
    input.ambitoComercial === 'interestadual' &&
    !input.aderidoSisbiPoa
  ) {
    addInf('XXV');
    exigenciasEspecificas.push(
      'Expedição interestadual exige integração formal ao SISBI-POA / SUASA (Art. 115 § 2º).'
    );
  }

  // Regras intrínsecas da categoria
  if (input.multiplasAtividades) {
    exigenciasEspecificas.push(
      'Múltiplas atividades declaradas: deve cumprir requisitos técnicos/sanitários de cada classificação e declará-las expressamente no registro (Art. 12 § 1º).'
    );
  }
  if (['granja_leiteira', 'posto_refrigeracao', 'unidade_leite', 'queijaria', 'microqueijaria'].includes(input.categoria)) {
    exigenciasEspecificas.push(
      'Obrigatória implantação de Plano de Gerenciamento de Resíduos Operacionais e Efluentes (Art. 16 § 7º).'
    );
    if (input.categoria === 'unidade_leite') {
      alertasIds.add('aud-16');
    }
  }
  if (input.categoria === 'microqueijaria' && input.volumeLeiteDia > tetoLeite) {
    addInf('VII');
    exigenciasEspecificas.push(
      `Volume diário de ${input.volumeLeiteDia} L/dia excede o limite máximo de ${tetoLeite} L/dia definido para Microqueijaria no Art. 16 § 5º — exige reenquadramento como Queijaria ou Unidade de Beneficiamento.`
    );
  }

  // Modalidade de Inspeção (Art. 5º)
  const inspecaoModalidade =
    catInfo.inspecao === 'permanente'
      ? 'Inspeção Permanente durante operações de abate (ante mortem e post mortem — Art. 5º § 1º) e periódica nas demais instalações (§ 2º).'
      : catInfo.inspecao === 'visa'
      ? 'Atuação exclusiva da VISA Municipal no balcão varejista; SIM atua apenas de modo suplementar/articulado (Art. 4º § 1º e Art. 99).'
      : 'Inspeção Periódica pelo SIM conforme Risco Estimado (RE), volume de produção, natureza dos produtos e desempenho nos PAC (Art. 5º §§ 2º–3º).';

  // Status inicial do título e produtos
  let tituloStatus =
    input.registroPrevio === 'nenhum'
      ? 'Sem Título de Registro — vedado iniciar produção ou comercialização (Art. 18 § 1º).'
      : input.registroPrevio === 'sim_camaqua'
      ? 'Título de Registro SIM Camaquã ativo (validade condicionada à regularidade sanitária e entrega estatística mensal).'
      : `Registro externo (${input.registroPrevio.toUpperCase()}) reconhecido nos termos do Art. 2º §§ 2º–4º.`;

  let impactoProdutosRotulos =
    'Produtos e artes de rótulos exigem aprovação prévia eletrônica no SIM (Art. 25, Art. 44 e Art. 53) e carimbo oficial conforme Art. 64.';

  if (input.registroPrevio === 'nenhum' && !input.eventos.includes('novo_registro_viabilidade')) {
    if (input.categoria !== 'comercio_varejista') {
      exigenciasEspecificas.push(
        'Estabelecimento sem registro prévio em nenhum serviço oficial (SIM/SIE/SIF): a operação industrial/abate sem registro configura infração grave (Art. 129 XXXI).'
      );
      if (input.eventos.length > 0 && !input.eventos.includes('adequacao_pos_publicacao')) {
        addInf('XXXI');
      }
    }
  }

  // 3. Processamento dos Eventos Simulados
  let contraprovaMotivo =
    'Aplicável em análises fiscais coletadas em triplicata (amostra fiscal, contraprova e testemunha — Art. 103).';
  let contraprovaAplicavel = false;
  let cabimentoTriplicata = true;
  let contraprovaPrazo = '48 horas (prazo preclusivo/improrrogável contado da ciência oficial — Art. 107 e Art. 128 § 1º).';
  let destinacaoSanitaria = 'Sem apreensão ou destinação condenatória aplicável no cenário atual.';

  for (const ev of input.eventos) {
    switch (ev) {
      case 'novo_registro_viabilidade': {
        exigenciasEspecificas.push(
          'Fluxo completo de registro eletrônico: (1) Requerimento Eletrônico (Art. 19) → (2) Vistoria Prévia de localização com 6 critérios (Art. 20) → (3) Projeto arquitetônico 1:100 + Zoneamento + Alvará + Licença/Dispensa Ambiental (Art. 21) → (4) Documentos finais + ART + Memorial + Termo de Compromisso (Art. 22) → (5) Qualificação prévia obrigatória: BPF + curso PAC para RT/produção + ASO (Art. 23) → (6) Registro de produtos/rótulos (Art. 25) → (7) Vistoria Final e Título de Registro (Art. 28).'
        );
        if (enquadramentoPequenoPorte) {
          recEstab.push(
            'Solicitar orientação técnica gratuita do SIM para elaboração de projetos e documentação (Art. 18 § 5º) e utilizar manuais simplificados de PAC da EMATER/RS-Ascar (Art. 89 §§ 1º–2º).'
          );
        }
        break;
      }

      case 'novo_registro_prazo_expirado': {
        tituloStatus = 'Processo de registro sujeito a encerramento e arquivamento de ofício (Art. 28 § 4º).';
        exigenciasEspecificas.push(
          'Prazo de 6 meses contado da abertura do processo sem apresentação de documentos ou solicitação de Vistoria Final acarreta arquivamento, salvo caso fortuito/força maior com prorrogação deferida (Art. 28 § 4º).'
        );
        recEstab.push('Protocolar justificativa formal de caso fortuito/força maior ou iniciar novo requerimento eletrônico.');
        break;
      }

      case 'transferencia_sem_comunicacao': {
        addInf('II');
        tituloStatus =
          'Titularidade irregular — alienante/locador permanece integralmente responsável até deferimento da transferência (Art. 30 § 3º).';
        exigenciasEspecificas.push(
          'Caso o titular anterior comunique o SIM, o novo titular terá prazo de 30 dias úteis para apresentar documentação e Termo de Responsabilidade, sob pena de suspensão e cancelamento do registro (Art. 30 § 6º).'
        );
        exigenciasEspecificas.push(
          'O novo titular assume os planos de ação, intimações e adequações sanitárias pendentes, ressalvada a pessoalidade de multas lavradas contra o anterior (Art. 30 § 8º).'
        );
        break;
      }

      case 'transferencia_com_uso_rotulos': {
        tituloStatus =
          'Transferência em tramitação — mantém mesmo número de registro por averbação, mas CANCELA aprovações anteriores de produtos e rótulos (Art. 30 § 10 e Art. 32).';
        impactoProdutosRotulos =
          'A efetivação da transferência cancela automaticamente os registros de produtos e rótulos do titular anterior (Art. 32). Excepcionalmente, o SIM pode autorizar uso do estoque remanescente por até 180 dias IMPRORROGÁVEIS (Art. 33), mediante autorização expressa do titular anterior e aposição ostensiva da nova razão social e CNPJ/CPF no rótulo (Art. 33 § 2º).';
        exigenciasEspecificas.push(
          'Alteração de titularidade não altera automaticamente o Risco Estimado (RE) até nova avaliação oficial (Art. 30 § 9º).'
        );
        alertasIds.add('aud-19-ref');
        break;
      }

      case 'paralisacao_temporaria': {
        if (input.duracaoParalisacaoDias > 365) {
          tituloStatus =
            'Sujeito a CANCELAMENTO DE OFÍCIO por descumprimento do prazo máximo de 1 ano (Art. 35 § 1º e Art. 37 II).';
          exigenciasEspecificas.push(
            'Limite legal: 180 dias + 1 prorrogação de 180 dias = máximo 1 ano ininterrupto (Art. 35 § 1º). Após notificação com prazo de 15 dias úteis, o registro é cancelado de ofício (Art. 37 parágrafo único) e comunicado à VISA (Art. 38).'
          );
          articulacaoOrgaos.push('Comunicação obrigatória do cancelamento à Vigilância Sanitária Municipal (Art. 38).');
        } else if (input.duracaoParalisacaoDias > 180) {
          tituloStatus =
            'Paralisação em período de prorrogação (entre 181 e 365 dias) — exige deferimento formal de prorrogação única (Art. 35 § 1º).';
          exigenciasEspecificas.push(
            'Vedada recepção de matéria-prima, processamento e comercialização durante a paralisação (Art. 35 § 2º). Retomada exige requerimento formal, vistoria fiscal e laudo favorável (Art. 35 § 3º).'
          );
        } else {
          tituloStatus = `Paralisação temporária regular (até 180 dias — Art. 35 § 1º).`;
          exigenciasEspecificas.push(
            'SIM mantém prerrogativa de vistorias a qualquer tempo para verificar ausência de produção clandestina (Art. 39 I) e comunica o fato à VISA (Art. 38).'
          );
        }
        break;
      }

      case 'reforma_sem_alteracao_fluxo': {
        exigenciasEspecificas.push(
          'Procedimento simplificado aplicável (Art. 41 § 1º): como não modifica fluxos operacionais, pontos de controle sanitário, capacidade de recepção, volume ou armazenamento, o SIM pode aceitar apenas atualização do Memorial Econômico-Sanitário e croqui explicativo, dispensando projeto arquitetônico completo.'
        );
        exigenciasEspecificas.push(
          'Ainda assim exige protocolo prévio antes da obra e vistoria de verificação pós-conclusão antes de usar as novas áreas (Art. 42 § 2º).'
        );
        alertasIds.add('aud-41');
        break;
      }

      case 'reforma_sem_aprovacao_previa': {
        addInf('I');
        medidasCautelares.push('Embargo da obra irregular / interdição das áreas alteradas sem aprovação (Art. 40 parágrafo único e Art. 131 IX).');
        if (input.riscoIminenteSaude) {
          medidasCautelares.push(
            'Paralisação imediata, parcial ou total, das atividades operacionais por risco sanitário decorrente de obra sem isolamento físico/sanitário (Art. 42 § 1º).'
          );
        }
        exigenciasEspecificas.push(
          'Protocolar projeto com convenção de cores (preto: conservar; vermelho: construir; amarelo: demolir — Art. 41 II), layout, fluxo pós-reforma e Memorial atualizado.'
        );
        alertasIds.add('aud-41');
        break;
      }

      case 'mudanca_endereco': {
        tituloStatus =
          'Mudança de endereço implica ENCERRAMENTO e CANCELAMENTO obrigatório do registro original (Art. 43).';
        exigenciasEspecificas.push(
          'Não se aplicam regras de reforma: é obrigatório instaurar processo completo de novo registro para o novo local (vistoria prévia, projeto, licenças, vistoria final — Art. 43 parágrafo único).'
        );
        impactoProdutosRotulos =
          'No cancelamento definitivo do registro original, embalagens/rótulos com carimbo SIM antigo devem ser entregues ao SIM ou destruídos sob fiscalização (Art. 56 e Art. 36 § 4º).';
        break;
      }

      case 'adequacao_pos_publicacao': {
        exigenciasEspecificas.push(
          `Regra de transição do Art. 149: estabelecimentos já registrados na publicação do Decreto têm prazo de ${params.prazoTransicaoAnos} ano(s) para adequação aos ${params.transicaoDispositivos}, ressalvados prazos específicos (e revogado o ${params.decretoRevogado} pelo Art. 151).`
        );
        alertasIds.add('aud-67');
        break;
      }

      case 'comercio_intermunicipal_sem_equivalencia': {
        addInf('XXV');
        medidasCautelares.push('Apreensão cautelar em barreiras sanitárias ou trânsito dos produtos expedidos sem equivalência territorial (Art. 119 e Art. 120).');
        break;
      }

      case 'microqueijaria_leite_terceiros_ou_excesso': {
        addInf('VII');
        if (input.categoria === 'microqueijaria') {
          addInf('XIV');
          exigenciasEspecificas.push(
            'Art. 16 § 5º veda expressamente à Microqueijaria o recebimento de leite de propriedades de terceiros e limita o processamento a 250 L/dia.'
          );
        }
        break;
      }

      case 'quebra_cadeia_frio_recongelamento': {
        addInf('XXIII');
        medidasCautelares.push(
          'Apreensão imediata dos produtos/matérias-primas com quebra da cadeia do frio — expressamente proibido recongelamento ou resfriamento corretivo (Art. 98 e parágrafo único).'
        );
        destinacaoSanitaria =
          'Inutilização ou aproveitamento condicional mediante avaliação técnica do SIM (Art. 98 parágrafo único e Art. 125).';
        break;
      }

      case 'abate_sem_inspecao_ou_aviso': {
        addInf('XLIV');
        medidasCautelares.push(
          'Apreensão e condenação integral de carcaças/produtos abatidos sem inspeção veterinária ante mortem e post mortem (Art. 5º § 1º, Art. 94 e Art. 123 I).'
        );
        medidasCautelares.push(
          'Suspensão cautelar imediata da linha de abate (Art. 123 II), além de violação ao aviso prévio mínimo de 24h (Art. 67/68 VI).'
        );
        destinacaoSanitaria = 'Condenação e inutilização dos produtos abatidos sem inspeção oficial (Art. 125 e Art. 129 XLII/XLIV).';
        break;
      }

      case 'rotulagem_irregular_ou_leite_cru': {
        if (input.conduta === 'dolosa_ma_fe') {
          addInf('XXXV');
          impactoProdutosRotulos =
            'Rotulagem enganosa/indutora a erro gera indeferimento ou suspensão do registro do produto (Art. 54 § 3º) e apreensão dos itens.';
        } else {
          addInf('V');
          addInf('X');
        }
        medidasCautelares.push('Apreensão cautelar dos lotes expostos sem rótulo aprovado ou sem advertências obrigatórias (Art. 53, Art. 57 § 4º, Art. 61 e Art. 123 I).');
        exigenciasEspecificas.push(
          'Verificar itens obrigatórios do Art. 53 § 3º (I–XII), advertência em caixa-alta e negrito para leite cru (Art. 57 § 4º) e mel para < 1 ano (Art. 61).'
        );
        break;
      }

      case 'atuacao_varejo_conflito_visa': {
        exigenciasEspecificas.push(
          'Delimitação de competência (Art. 4º § 1º): armazenamento, fracionamento no balcão de atendimento, exposição e venda no varejo competem EXCLUSIVAMENTE à VISA Municipal. O SIM atua apenas de forma supletiva/articulada em reinspeção ou combate a fraudes (Art. 99 e Art. 113).'
        );
        articulacaoOrgaos.push('Encaminhamento ou operação conjunta com a Vigilância Sanitária Municipal (VISA).');
        break;
      }

      case 'agua_nao_conforme': {
        addInf('XVII');
        medidasCautelares.push(
          'Suspensão cautelar IMEDIATA de TODA a produção do estabelecimento até restauração da potabilidade comprovada por nova análise oficial (Art. 110).'
        );
        exigenciasEspecificas.push(
          'Higienização semestral de reservatórios (Art. 82) e controle diário de cloro residual livre e temperatura em planilhas auditáveis do PAC (Art. 91 § 1º).'
        );
        break;
      }

      case 'analise_fiscal_produto_perecivel': {
        addInf('XLI');
        contraprovaAplicavel = true;
        medidasCautelares.push(
          'Lavratura de Auto de Infração + suspensão cautelar da fabricação, expedição ou comercialização do item afetado (Art. 106 § 1º).'
        );
        medidasCautelares.push(
          'Obrigatoriedade de recolhimento (recall) do lote e entrega de plano de ação ao SIM em até 5 dias úteis (Art. 106 § 2º).'
        );
        medidasCautelares.push(
          'Retomada da produção condicionada à aprovação em novo ensaio laboratorial oficial: Teste para Liberação (TL) custeado pelo estabelecimento (Art. 106 § 3º e Art. 109 § 1º).'
        );

        if (input.tipoAnalise === 'microbiologica') {
          cabimentoTriplicata = false;
          contraprovaMotivo =
            'NÃO CABE coleta em triplicata nem perícia de contraprova para análises MICROBIOLÓGICAS (Art. 103 § 3º IV — agentes biológicos mutáveis). O laudo da amostra única fundamenta o processo administrativo (Art. 127 § 2º).';
          contraprovaPrazo = 'Não aplicável (amostra única — Art. 103 § 3º IV).';
        } else if (input.validadeProdutoDias < 45) {
          cabimentoTriplicata = false;
          contraprovaMotivo = `NÃO CABE coleta em triplicata nem perícia de contraprova porque o produto tem prazo de validade exíguo (${input.validadeProdutoDias} dias < 45 dias — Art. 103 § 3º II).`;
          contraprovaPrazo = 'Não aplicável (validade inferior a 45 dias — Art. 103 § 3º II).';
        } else {
          cabimentoTriplicata = true;
          if (input.horasDesdeCienciaLaudo > 48) {
            contraprovaMotivo = `Embora o ensaio físico-químico com validade ≥ 45 dias admita contraprova, ocorreu PRECLUSÃO TEMPORAL: decorreram ${input.horasDesdeCienciaLaudo}h da ciência oficial, superando o prazo improrrogável de 48h (Art. 107 e Art. 128 § 1º).`;
          } else {
            contraprovaMotivo = `CABE perícia de contraprova (${input.horasDesdeCienciaLaudo}h ≤ 48h). O interessado deve indicar assistente técnico habilitado e quesitos; o SIM notificará local/data com antecedência mínima de 72h (Art. 107 § 2º). Divergência entre laudo inicial e contraprova é desempatada pela 3ª amostra (testemunha) (Art. 107 § 7º).`;
          }
        }
        destinacaoSanitaria =
          'Recolhimento (recall) do lote e destinação à inutilização ou aproveitamento condicional após avaliação técnica do SIM (Art. 106 § 2º e Art. 125).';
        break;
      }

      case 'atraso_cronograma_analises': {
        if (input.reincidencia === 'segunda_consecutiva_analise') {
          addInf('L');
          medidasCautelares.push(
            'Possibilidade de suspensão temporária do registro do estabelecimento por 2ª reincidência consecutiva no descumprimento do cronograma oficial (Art. 111 § 2º).'
          );
        } else if (input.reincidencia === 'especifica_2anos' || input.reincidencia === 'generica_2anos') {
          addInf('XXXIII');
          medidasCautelares.push(
            'Suspensão cautelar da fabricação do produto correspondente por reincidência no cronograma oficial (Art. 111 § 1º).'
          );
        } else {
          addInf('IV');
        }
        break;
      }

      case 'fraude_adulteracao_ou_embaraco': {
        addInf('XXXVIII');
        addInf('XL');
        if (input.tentativaEmbaracoOuArtilugio) {
          addInf('XXVI');
        }
        medidasCautelares.push(
          'Suspensão cautelar imediata das atividades da linha de produção ou do estabelecimento (Art. 108 e Art. 123 II).'
        );
        medidasCautelares.push(
          'Requisição de apoio policial em caso de embaraço, resistência ou desacato (Art. 11 § 3º e Art. 122 parágrafo único).'
        );
        articulacaoOrgaos.push(
          'Encaminhamento obrigatório de indícios de crime ou ilícito ao Ministério Público e órgãos de defesa do consumidor (Art. 144 § 1º).'
        );
        destinacaoSanitaria = 'Apreensão e condenação definitiva; inutilização com custos ao infrator (Art. 125 parágrafo único).';
        break;
      }
    }
  }

  // Se houver embaraço marcado nas flags mas não via evento
  if (input.tentativaEmbaracoOuArtilugio && !infracoesMap.has('XXVI')) {
    addInf('XXVI');
  }

  const infracoesAcionadas = Array.from(infracoesMap.values()).sort((a, b) => a.numero - b.numero);
  if (infracoesAcionadas.length > 0) {
    alertasIds.add('aud-130');
    alertasIds.add('aud-132');
    alertasIds.add('aud-132-susaf');
  }

  // 4. Dosimetria da Penalidade (Art. 130, 131 e 132)
  let gravidadeMaxima: Gravidade | 'nenhuma' = 'nenhuma';
  let maxPeso = 0;
  for (const inf of infracoesAcionadas) {
    if (GRAVIDADE_PESO[inf.gravidade] > maxPeso) {
      maxPeso = GRAVIDADE_PESO[inf.gravidade];
      gravidadeMaxima = inf.gravidade;
    }
  }

  let faixaBaseUrmMin = 0;
  let faixaBaseUrmMax = 0;
  let faixaAjustadaUrmMin = 0;
  let faixaAjustadaUrmMax = 0;
  const fatoresAplicados: string[] = [];

  if (gravidadeMaxima !== 'nenhuma') {
    const faixa = params.faixasUrm[gravidadeMaxima] ?? GRAVIDADE_FAIXAS[gravidadeMaxima];
    faixaBaseUrmMin = faixa.min;
    faixaBaseUrmMax = faixa.max;
    faixaAjustadaUrmMin = faixa.min;
    faixaAjustadaUrmMax = faixa.max;

    // Dolo em infração gravíssima (Art. 132 § 1º)
    if (gravidadeMaxima === 'gravissima' && input.conduta === 'dolosa_ma_fe') {
      faixaAjustadaUrmMin = params.valorMaxUrm;
      faixaAjustadaUrmMax = params.valorMaxUrm;
      fatoresAplicados.push(`Aplicação no grau máximo (${params.valorMaxUrm} URMs) por infração gravíssima com dolo (Art. 132 § 1º).`);
    }

    // Artifício, ardil, simulação, desacato, embaraço ou resistência (Art. 132 § 2º)
    if (input.tentativaEmbaracoOuArtilugio) {
      faixaAjustadaUrmMax = params.valorMaxUrm;
      faixaAjustadaUrmMin = Math.max(faixaAjustadaUrmMin, faixa.max);
      fatoresAplicados.push(
        `Agravamento possível até o teto de ${params.valorMaxUrm} URMs por artifício, simulação, desacato ou embaraço à ação fiscal (Art. 132 § 2º).`
      );
    }

    // Reincidência (Art. 132 § 1º + teto Lei 2.775/2025 de 500 URMs)
    if (input.reincidencia !== 'primario') {
      faixaAjustadaUrmMin = Math.min(params.valorMaxUrm, faixaAjustadaUrmMin * 2);
      faixaAjustadaUrmMax = Math.min(params.valorMaxUrm, faixaAjustadaUrmMax * 2);
      fatoresAplicados.push(
        `Dobra de multa por reincidência dentro de 2 anos do trânsito em julgado administrativo, respeitado o teto legal de ${params.valorMaxUrm} URMs da Lei nº 2.775/2025 (Art. 132 caput e § 1º).`
      );
    }

    // Redução SUSAF-RS de até 50% (Art. 132 § 3º)
    const elegivelReducaoSusaf =
      (input.naturezaJuridica === 'agroindustria_familiar_caf' || enquadramentoPequenoPorte) &&
      input.aderidoSusafRs &&
      input.conduta === 'culposa_boa_fe' &&
      !input.riscoIminenteSaude &&
      !input.tentativaEmbaracoOuArtilugio;

    if (elegivelReducaoSusaf) {
      faixaAjustadaUrmMin = Math.max(5, Math.round(faixaAjustadaUrmMin * 0.5));
      faixaAjustadaUrmMax = Math.round(faixaAjustadaUrmMax * 0.5);
      fatoresAplicados.push(
        'Redução facultativa de até 50% (Art. 132 § 3º): agroindústria familiar/pequeno porte aderida ao SUSAF-RS, com boa-fé comprovada e inexistência de risco iminente à saúde pública.'
      );
    } else if (input.aderidoSusafRs) {
      fatoresAplicados.push(
        'Redução de 50% do Art. 132 § 3º INAPLICÁVEL no cenário (exige cumulativamente: pequeno porte/familiar + SUSAF-RS + boa-fé + ausência de risco iminente à saúde).'
      );
    }
  }

  // Advertência (Art. 131 I) e Procedimento Orientado (Art. 2º § 1º)
  const cabeAdvertencia =
    gravidadeMaxima === 'leve' &&
    input.reincidencia === 'primario' &&
    input.conduta === 'culposa_boa_fe' &&
    !input.riscoIminenteSaude &&
    !input.tentativaEmbaracoOuArtilugio;

  let motivoAdvertencia = '';
  if (gravidadeMaxima === 'nenhuma') {
    motivoAdvertencia = 'Não há infração tipificada para aplicação de penalidade.';
  } else if (cabeAdvertencia) {
    motivoAdvertencia =
      'CABE Advertência por Escrito (Art. 131 I): infração leve, infrator primário, sem dolo/má-fé e sem risco imediato à saúde pública — prazo de até 30 dias para regularização.';
  } else {
    motivoAdvertencia =
      'Não cabe mera advertência por escrito (Art. 131 I restrito a infrações leves primárias sem dolo ou risco imediato).';
  }

  const riscoCassacao =
    gravidadeMaxima === 'gravissima' &&
    (input.reincidencia === 'especifica_2anos' || input.reincidencia === 'generica_2anos');

  if (riscoCassacao) {
    medidasCautelares.push(
      'Risco de CASSAÇÃO DO REGISTRO com vedação de novo registro ou atividade por até 2 (dois) anos por reincidência em infração gravíssima (Art. 131 VIII).'
    );
  }

  // 5. Elegibilidade a TAC (Art. 138)
  let tacCabivel = false;
  let tacMotivo = '';
  if (infracoesAcionadas.length === 0) {
    tacMotivo = 'Não há processo administrativo sancionador instaurado que demande TAC.';
  } else if (gravidadeMaxima === 'gravissima' || input.riscoIminenteSaude) {
    tacMotivo =
      'VEDADO o TAC (Art. 138 § 4º II): não se admite celebração de Termo de Ajustamento de Conduta em infrações gravíssimas ou quando há risco iminente à saúde pública.';
  } else if (
    input.eventos.includes('fraude_adulteracao_ou_embaraco') ||
    (input.reincidencia !== 'primario' &&
      infracoesAcionadas.some((i) => i.tema === 'Fraude, Risco e Fiscalização'))
  ) {
    tacMotivo =
      'VEDADO o TAC (Art. 138 § 4º III): vedado nos casos de reincidência em fraudes, adulterações ou falsificações.';
  } else if (gravidadeMaxima === 'leve' && !input.eventos.includes('reforma_sem_aprovacao_previa')) {
    tacMotivo =
      'VEDADO o TAC (Art. 138 § 4º I): infrações leves de regularização simples devem ser sanadas por prazo de adequação/advertência (Art. 131 I), e não via TAC.';
  } else {
    tacCabivel = true;
    tacMotivo =
      'CABÍVEL celebração de TAC antes da decisão de 1ª instância (Art. 138): suspende o processo sancionador mediante metas e prazos objetivos para adequação estrutural, operacional ou tecnológica. Cumprimento integral arquiva o processo (§ 3º), mas não afasta medidas cautelares imediatas (§ 5º).';
  }

  // 6. Prazos Chave e Veredito
  const prazosChave = [
    {
      etapa: 'Defesa escrita após Auto de Infração',
      prazo: '15 dias úteis',
      fundamento: 'Art. 134, inciso V',
    },
    {
      etapa: 'Recurso administrativo contra decisão de 1ª instância',
      prazo: '15 dias úteis (efeito suspensivo só na multa)',
      fundamento: 'Art. 139, caput e § 3º',
    },
    {
      etapa: 'Pagamento da multa após trânsito em julgado',
      prazo: '30 dias (após, dívida ativa)',
      fundamento: 'Art. 141, caput e § 2º',
    },
    {
      etapa: 'Prescrição punitiva da Administração',
      prazo: '5 anos',
      fundamento: 'Art. 143',
    },
  ];

  if (input.eventos.includes('analise_fiscal_produto_perecivel')) {
    prazosChave.unshift({
      etapa: 'Plano de ação após análise fiscal não conforme',
      prazo: '5 dias úteis',
      fundamento: 'Art. 106 § 2º e Art. 129 XVIII',
    });
  }

  // Determinar Veredito Geral
  let veredito: VereditoNivel = 'CONFORME';
  let vereditoTitulo = 'Conformidade Normativa Plena';
  let vereditoResumo =
    'O cenário simulado está alinhado às regras da Minuta do Decreto, sem tipificação infracional nem bloqueios cautelares.';

  const temRiscoCritico =
    gravidadeMaxima === 'gravissima' ||
    input.riscoIminenteSaude ||
    input.eventos.includes('agua_nao_conforme') ||
    input.eventos.includes('abate_sem_inspecao_ou_aviso') ||
    input.eventos.includes('fraude_adulteracao_ou_embaraco') ||
    input.eventos.includes('quebra_cadeia_frio_recongelamento');

  if (temRiscoCritico) {
    veredito = 'RISCO_CRITICO_INTERDICAO';
    vereditoTitulo = 'Risco Sanitário Crítico — Medidas Cautelares e Sanção Severa';
    vereditoResumo =
      'Há violação com impacto direto à inocuidade, suspensão cautelar imediata de produção/linha ou infração gravíssima sem direito a TAC ou advertência.';
  } else if (
    (enquadramentoPequenoPorte || input.naturezaJuridica === 'mei_epp') &&
    (gravidadeMaxima === 'leve' || gravidadeMaxima === 'moderada') &&
    input.conduta === 'culposa_boa_fe' &&
    !input.riscoIminenteSaude &&
    input.reincidencia === 'primario'
  ) {
    veredito = 'ADEQUACAO_ORIENTADA';
    vereditoTitulo = 'Exige Procedimento Orientado e Prazo Prévio (Art. 2º § 1º)';
    vereditoResumo =
      'Por se tratar de microempresa, EPP ou agroindústria familiar sem risco iminente nem flagrante à saúde pública, o Art. 2º § 1º assegura procedimento orientado e prazo prévio para adequação antes da aplicação de multa.';
  } else if (infracoesAcionadas.length > 0) {
    veredito = 'INFRACAO_SANAVEL';
    vereditoTitulo = 'Infração Administrativa Configurada — Rito Sancionador / TAC';
    vereditoResumo =
      'Há conduta tipificada no Art. 129 sujeita a Auto de Infração, penalidade pecuniária graduada e medidas saneadoras em processo administrativo.';
  } else if (exigenciasEspecificas.length > 0) {
    veredito = 'PENDENCIA_REGISTRAL';
    vereditoTitulo = 'Pendência Registral ou Condicionante Operacional';
    vereditoResumo =
      'Não há infração punitiva imediata, mas o cenário dispara prazos, condicionantes de registro, delimitação de competência ou ritos obrigatórios perante o SIM.';
  }

  // Recomendações práticas para Gestor e Estabelecimento
  if (veredito === 'ADEQUACAO_ORIENTADA') {
    recGestor.push(
      'Emitir notificação fiscal orientativa com prazo razoável de regularização antes de lavrar multa pecuniária (Art. 2º § 1º e Art. 77).'
    );
  }
  if (infracoesAcionadas.length > 0) {
    recGestor.push(
      'Lavrar Auto de Infração nato-digital no sistema oficial descrevendo conduta, provas, capitulação correta (Art. 129) e prazo de 15 dias úteis para defesa (Art. 134).'
    );
    recGestor.push(
      'Instruir o julgamento em 1ª instância com relatório técnico fundamentado antes da decisão da Coordenação do SIM (Arts. 136–137).'
    );
  }
  if (medidasCautelares.length > 0) {
    recGestor.push(
      'Formalizar todas as medidas cautelares in loco mediante Termo de Apreensão, Interdição ou Suspensão (Art. 123 § 1º e Art. 135).'
    );
  }
  if (recGestor.length === 0) {
    recGestor.push(
      'Manter acompanhamento periódico proporcional ao Risco Estimado (RE) e verificar entregas estatísticas mensais no sistema eletrônico (Art. 5º § 3º e Art. 67/68 IV).'
    );
  }

  if (contraprovaAplicavel && cabimentoTriplicata && input.horasDesdeCienciaLaudo <= 48) {
    recEstab.push(
      'Protocolar requerimento de perícia de contraprova dentro das 48h preclusivas, indicando assistente técnico e preservando o lacre intacto da amostra sob sua guarda (Art. 107 §§ 1º, 3º e 5º).'
    );
  }
  if (tacCabivel) {
    recEstab.push(
      'Requerer celebração de Termo de Ajustamento de Conduta (TAC) antes da decisão de 1ª instância, apresentando cronograma técnico de adequação (Art. 138).'
    );
  }
  if (infracoesAcionadas.length > 0) {
    recEstab.push(
      'Apresentar defesa escrita fundamentada no prazo de 15 dias úteis (Art. 134 V) e, se aplicável, demonstrar adesão ao SUSAF-RS e boa-fé para redução de até 50% na multa (Art. 132 § 3º).'
    );
  }
  if (recEstab.length === 0) {
    recEstab.push(
      'Manter registros auditáveis dos Programas de Autocontrole (PAC) arquivados por no mínimo 1 ano ou pelo prazo de validade do produto (Art. 87 § 2º) e revisá-los anualmente (§ 4º).'
    );
  }

  if (articulacaoOrgaos.length === 0) {
    articulacaoOrgaos.push('Atuação ordinária exclusiva do Serviço de Inspeção Municipal (SIM) de Camaquã.');
  }

  const alertasMinutaRelacionados = auditoriaBase.filter((a) => alertasIds.has(a.id));
  const confrontoNormativo = buildConfrontoNormativo(
    infracoesAcionadas,
    faixaAjustadaUrmMin,
    faixaAjustadaUrmMax,
    riscoCassacao,
    artigosLeiImportados,
    context?.leiRotulo,
    params.valorMinUrm,
    params.valorMaxUrm
  );
  const planoAcaoCorretiva = buildPlanoAcaoCorretiva(
    input,
    infracoesAcionadas,
    veredito,
    gravidadeMaxima,
    enquadramentoPequenoPorte,
    tacCabivel,
    cabeAdvertencia,
    contraprovaAplicavel,
    cabimentoTriplicata
  );

  return {
    timestampGeracao: new Date().toLocaleString('pt-BR'),
    documentoNormativoBase,
    veredito,
    vereditoTitulo,
    vereditoResumo,
    competenciaOrgao,
    alcanceTerritorial,
    impactoRegistral: {
      tituloStatus,
      enquadramentoPequenoPorte,
      motivoEnquadramento,
      vinculoCadastral,
      inspecaoModalidade,
      exigenciasEspecificas,
      impactoProdutosRotulos,
    },
    infracoesAcionadas,
    dosimetria: {
      gravidadeMaxima,
      faixaBaseUrmMin,
      faixaBaseUrmMax,
      faixaAjustadaUrmMin,
      faixaAjustadaUrmMax,
      valorReaisMin: Number((faixaAjustadaUrmMin * input.valorUrmReais).toFixed(2)),
      valorReaisMax: Number((faixaAjustadaUrmMax * input.valorUrmReais).toFixed(2)),
      fatoresAplicados,
      cabeAdvertencia,
      motivoAdvertencia,
      riscoCassacao,
    },
    ritoProcessual: {
      medidasCautelares,
      destinacaoSanitaria,
      analiseContraprova: {
        aplicavel: contraprovaAplicavel,
        cabimentoTriplicata,
        motivo: contraprovaMotivo,
        prazoPedido: contraprovaPrazo,
      },
      elegibilidadeTac: {
        cabivel: tacCabivel,
        motivo: tacMotivo,
      },
      prazosChave,
      articulacaoOrgaos,
    },
    recomendacoesGestorSim: recGestor,
    recomendacoesEstabelecimento: recEstab,
    planoAcaoCorretiva,
    alertasMinutaRelacionados,
    confrontoNormativo,
  };
}
