import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileDown,
  FileWarning,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORIAS_ESTABELECIMENTO,
  CENARIOS_PREDEFINIDOS,
  EVENTOS_DISPONIVEIS,
  GRAVIDADE_LABELS,
  SimulationInput,
  SituacaoEventoId,
} from '../data/decretoData';
import { LeiArtigo, parseLei2775Text } from '../data/lei2775Data';
import { NormaDocumento } from '../data/normativeRepository';
import {
  ComplianceReport,
  MedidaCorretivaSugerida,
  NormativeRuntimeContext,
  PrioridadeMedida,
  VereditoNivel,
  runSimulation,
} from '../engine/simulatorEngine';
import { exportCompliancePdf } from '../utils/exportCompliancePdf';
import { LegalImpactPieChart } from './LegalImpactPieChart';

const LEI_STORAGE_KEY = 'simulasim_lei_2775_raw';

type BuilderStep = 'perfil' | 'situacoes' | 'juridico';
type ReportSubTab = 'decisao' | 'dosimetria' | 'registro' | 'confronto';
type EventGroupFilter =
  | 'Todos'
  | 'Registro e Estrutura'
  | 'Operação, Higiene e Trânsito'
  | 'Laboratório e Fiscalização';

interface ScenarioSimulatorViewProps {
  input: SimulationInput;
  onChangeInput: (next: SimulationInput) => void;
  onOpenAuditTab: () => void;
  activeDecretoDoc?: NormaDocumento;
  activeLeiDocs?: NormaDocumento[];
  activeLeiArtigos?: LeiArtigo[];
  onOpenAcervoTab?: () => void;
  onAddLeiToAcervo?: (rawText: string) => void;
}

const VEREDITO_STYLE: Record<
  VereditoNivel,
  { border: string; bg: string; text: string; label: string; Icon: typeof CheckCircle2 }
> = {
  CONFORME: {
    border: 'border-emerald-200',
    bg: 'bg-emerald-50/70',
    text: 'text-emerald-950',
    label: 'Em Conformidade Normativa',
    Icon: CheckCircle2,
  },
  ADEQUACAO_ORIENTADA: {
    border: 'border-amber-200',
    bg: 'bg-amber-50/80',
    text: 'text-amber-950',
    label: 'Procedimento Orientado Obrigatório (Art. 2º § 1º)',
    Icon: ClipboardCheck,
  },
  PENDENCIA_REGISTRAL: {
    border: 'border-stone-300',
    bg: 'bg-stone-100',
    text: 'text-stone-900',
    label: 'Condicionante Registral ou Competência',
    Icon: Scale,
  },
  INFRACAO_SANAVEL: {
    border: 'border-amber-300',
    bg: 'bg-amber-50',
    text: 'text-amber-950',
    label: 'Infração Administrativa Configurada',
    Icon: FileWarning,
  },
  RISCO_CRITICO_INTERDICAO: {
    border: 'border-red-300',
    bg: 'bg-red-50/90',
    text: 'text-red-950',
    label: 'Risco Sanitário Crítico / Cautelar Imediata',
    Icon: ShieldAlert,
  },
};

const PRIORIDADE_META: Record<
  PrioridadeMedida,
  { label: string; textClass: string }
> = {
  imediata: { label: 'Prioridade imediata', textClass: 'text-red-700' },
  curto_prazo: { label: 'Curto prazo', textClass: 'text-amber-800' },
  adequacao_estrutural: { label: 'Adequação estrutural', textClass: 'text-[#1E3A2F]' },
};

function formatCurrencyBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function buildMarkdownReport(
  input: SimulationInput,
  report: ComplianceReport,
  includedCorrectiveActions: MedidaCorretivaSugerida[] = []
): string {
  const lines: string[] = [
    `# Relatório Automático de Conformidade Normativa — ${report.documentoNormativoBase}`,
    `Regulamentação da Lei Municipal nº 2.775/2025 · Gerado em ${report.timestampGeracao}`,
    ``,
    `## 1. Identificação do Cenário Simulado`,
    `- **Norma Regulamentar Base:** ${report.documentoNormativoBase}`,
    `- **Estabelecimento:** ${input.nomeEstabelecimento || 'Não informado'}`,
    `- **Natureza Jurídica:** ${
      input.naturezaJuridica === 'agroindustria_familiar_caf'
        ? 'Agroindústria Familiar (CPF + CAF)'
        : input.naturezaJuridica === 'mei_epp'
        ? 'Microempresa / EPP / MEI'
        : 'Empresa Geral'
    }`,
    `- **Classificação:** ${CATEGORIAS_ESTABELECIMENTO.find((c) => c.id === input.categoria)?.nome ?? input.categoria}`,
    `- **Área Útil Computável:** ${input.areaUtilM2} m²`,
    `- **Registro Prévio:** ${input.registroPrevio.toUpperCase()} | SUSAF-RS: ${input.aderidoSusafRs ? 'Sim' : 'Não'} | SISBI-POA: ${input.aderidoSisbiPoa ? 'Sim' : 'Não'}`,
    ``,
    `## 2. Veredito e Competência`,
    `- **Veredito:** ${report.vereditoTitulo}`,
    `- **Síntese:** ${report.vereditoResumo}`,
    `- **Órgão Competente:** ${report.competenciaOrgao}`,
    `- **Alcance Territorial:** ${report.alcanceTerritorial}`,
    ``,
    `## 3. Impactos Registrais e Operacionais`,
    `- **Status do Registro:** ${report.impactoRegistral.tituloStatus}`,
    `- **Enquadramento Art. 29:** ${report.impactoRegistral.motivoEnquadramento}`,
    `- **Vínculo Cadastral:** ${report.impactoRegistral.vinculoCadastral}`,
    `- **Modalidade de Inspeção:** ${report.impactoRegistral.inspecaoModalidade}`,
    `- **Produtos e Rótulos:** ${report.impactoRegistral.impactoProdutosRotulos}`,
    ...report.impactoRegistral.exigenciasEspecificas.map((ex) => `- ${ex}`),
    ``,
    `## 4. Enquadramento Infracional e Dosimetria (Arts. 129 a 132)`,
  ];

  if (report.infracoesAcionadas.length === 0) {
    lines.push(`Nenhuma infração sanitária do Art. 129 tipificada neste cenário.`);
  } else {
    for (const inf of report.infracoesAcionadas) {
      lines.push(
        `- **Art. 129, Inciso ${inf.inciso} (${GRAVIDADE_LABELS[inf.gravidade]}):** ${inf.descricao}`
      );
    }
    lines.push(``);
    lines.push(
      `- **Faixa Ajustada:** ${report.dosimetria.faixaAjustadaUrmMin} a ${report.dosimetria.faixaAjustadaUrmMax} URMs (${formatCurrencyBRL(report.dosimetria.valorReaisMin)} a ${formatCurrencyBRL(report.dosimetria.valorReaisMax)})`
    );
    lines.push(`- **Advertência por Escrito (Art. 131 I):** ${report.dosimetria.motivoAdvertencia}`);
    for (const fator of report.dosimetria.fatoresAplicados) {
      lines.push(`- ${fator}`);
    }
  }

  lines.push(``, `## 5. Medidas Cautelares, Contraprova e TAC`);
  if (report.ritoProcessual.medidasCautelares.length === 0) {
    lines.push(`- Nenhuma medida cautelar imediata acionada.`);
  } else {
    report.ritoProcessual.medidasCautelares.forEach((m) => lines.push(`- ${m}`));
  }
  lines.push(`- **TAC (Art. 138):** ${report.ritoProcessual.elegibilidadeTac.motivo}`);
  if (report.ritoProcessual.analiseContraprova.aplicavel) {
    lines.push(
      `- **Perícia de Contraprova (Arts. 103/107/128):** ${report.ritoProcessual.analiseContraprova.motivo}`
    );
  }
  lines.push(``, `## 6. Recomendações de Tomada de Decisão`);
  report.recomendacoesGestorSim.forEach((r) => lines.push(`- [Gestor/SIM] ${r}`));
  report.recomendacoesEstabelecimento.forEach((r) => lines.push(`- [Estabelecimento] ${r}`));

  let nextSec = 7;
  if (includedCorrectiveActions.length > 0) {
    lines.push(``, `## ${nextSec}. Plano de Ação Corretiva (Medidas de Mitigação e Prazos)`);
    nextSec += 1;
    includedCorrectiveActions.forEach((m, idx) => {
      lines.push(
        `### ${idx + 1}. ${m.titulo} (${PRIORIDADE_META[m.prioridade].label})`,
        `- **Origem:** ${m.origem}`,
        `- **Medida de Mitigação:** ${m.medidaMitigacao}`,
        `- **Prazo de Regularização:** ${m.prazoSugerido}`,
        `- **Fundamento Legal:** ${m.fundamentoLegal}`
      );
    });
  }

  if (report.confrontoNormativo.itens.length > 0) {
    lines.push(
      ``,
      `## ${nextSec}. Confronto Normativo (Minuta do Decreto × Lei Municipal nº 2.775/2025)`
    );
    nextSec += 1;
    report.confrontoNormativo.itens.forEach((item) => {
      lines.push(`### ${item.tema}`);
      lines.push(`- **Minuta (${item.dispositivoMinuta}):** ${item.impactoMinuta}`);
      lines.push(
        `- **Lei nº 2.775/2025 (${item.dispositivoLei}):** ${item.leiTextoLiteral ?? item.leiResumoReferencia}`
      );
      lines.push(`- **Análise Jurídica:** ${item.analiseJuridica}`);
    });
  }

  if (report.alertasMinutaRelacionados.length > 0) {
    lines.push(``, `## ${nextSec}. Alertas de Técnica Legislativa na Minuta`);
    report.alertasMinutaRelacionados.forEach((a) =>
      lines.push(
        `- **${a.dispositivo} (${a.pagina}):** ${a.problemaIdentificado} Sugestão: ${a.sugestaoRedacao}`
      )
    );
  }

  return lines.join('\n');
}

export function ScenarioSimulatorView({
  input,
  onChangeInput,
  onOpenAuditTab,
  activeDecretoDoc,
  activeLeiDocs = [],
  activeLeiArtigos = [],
  onOpenAcervoTab,
  onAddLeiToAcervo,
}: ScenarioSimulatorViewProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(CENARIOS_PREDEFINIDOS[0].id);
  const [builderStep, setBuilderStep] = useState<BuilderStep>('situacoes');
  const [reportTab, setReportTab] = useState<ReportSubTab>('decisao');
  const [eventGroupFilter, setEventGroupFilter] = useState<EventGroupFilter>('Todos');
  const [eventSearch, setEventSearch] = useState('');
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState(false);

  // Estado do Plano de Ação Corretiva
  const [incluirPlanoNoRelatorio, setIncluirPlanoNoRelatorio] = useState(true);
  const [excludedActionIds, setExcludedActionIds] = useState<Record<string, boolean>>({});
  const [deadlineOverrides, setDeadlineOverrides] = useState<Record<string, string>>({});
  const [customActions, setCustomActions] = useState<MedidaCorretivaSugerida[]>([]);
  const [showAddActionForm, setShowAddActionForm] = useState(false);
  const [newActionTitle, setNewActionTitle] = useState('');
  const [newActionDesc, setNewActionDesc] = useState('');
  const [newActionDeadline, setNewActionDeadline] = useState('15 dias úteis');
  const [newActionBasis, setNewActionBasis] = useState('Art. 134 V / PAC');
  const [newActionPriority, setNewActionPriority] = useState<PrioridadeMedida>('curto_prazo');

  const [rawLeiText, setRawLeiText] = useState<string>(() => {
    try {
      return localStorage.getItem(LEI_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [showLeiImporter, setShowLeiImporter] = useState(false);
  const [draftLeiText, setDraftLeiText] = useState<string>(() => {
    try {
      return localStorage.getItem(LEI_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const localLeiArtigos = useMemo(
    () => parseLei2775Text(rawLeiText, 'Lei Municipal nº 2.775/2025'),
    [rawLeiText]
  );
  const artigosLeiImportados =
    activeLeiArtigos.length > 0 ? activeLeiArtigos : localLeiArtigos;

  const runtimeContext: NormativeRuntimeContext | undefined = useMemo(() => {
    if (!activeDecretoDoc && activeLeiDocs.length === 0) return undefined;
    return {
      documentoPrincipalTitulo: activeDecretoDoc?.titulo,
      infracoesCatalogo: activeDecretoDoc?.infracoesExtraidas,
      auditoriaCatalogo: activeDecretoDoc?.auditoriaExtraida,
      parametros: activeDecretoDoc?.parametros,
      leiRotulo:
        activeLeiDocs.length > 0
          ? activeLeiDocs.map((d) => d.titulo).join(' + ')
          : undefined,
    };
  }, [activeDecretoDoc, activeLeiDocs]);

  const report = runSimulation(input, artigosLeiImportados, runtimeContext);
  const vStyle = VEREDITO_STYLE[report.veredito];
  const VereditoIcon = vStyle.Icon;

  const allCorrectiveActions = useMemo(
    () =>
      [...report.planoAcaoCorretiva, ...customActions].map((m) => ({
        ...m,
        prazoSugerido:
          deadlineOverrides[m.id] !== undefined ? deadlineOverrides[m.id] : m.prazoSugerido,
      })),
    [report.planoAcaoCorretiva, customActions, deadlineOverrides]
  );

  const selectedCorrectiveActions = useMemo(
    () => allCorrectiveActions.filter((m) => !excludedActionIds[m.id]),
    [allCorrectiveActions, excludedActionIds]
  );

  const includedCorrectiveActions = incluirPlanoNoRelatorio ? selectedCorrectiveActions : [];

  const toggleActionIncluded = (id: string) => {
    setExcludedActionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectAllActions = () => {
    setExcludedActionIds({});
    setIncluirPlanoNoRelatorio(true);
  };

  const deselectAllActions = () => {
    const next: Record<string, boolean> = {};
    allCorrectiveActions.forEach((m) => {
      next[m.id] = true;
    });
    setExcludedActionIds(next);
  };

  const handleAddCustomAction = () => {
    if (!newActionTitle.trim() || !newActionDesc.trim()) return;
    const id = `pac-custom-${Date.now()}`;
    setCustomActions((prev) => [
      ...prev,
      {
        id,
        origem: 'Medida Adicionada pelo Usuário / Fiscal',
        titulo: newActionTitle.trim(),
        medidaMitigacao: newActionDesc.trim(),
        prazoSugerido: newActionDeadline.trim() || 'A definir no processo',
        prioridade: newActionPriority,
        fundamentoLegal: newActionBasis.trim() || 'A critério técnico do SIM',
      },
    ]);
    setIncluirPlanoNoRelatorio(true);
    setNewActionTitle('');
    setNewActionDesc('');
    setNewActionDeadline('15 dias úteis');
    setNewActionBasis('Art. 134 V / PAC');
    setShowAddActionForm(false);
  };

  const removeCustomAction = (id: string) => {
    setCustomActions((prev) => prev.filter((item) => item.id !== id));
  };

  const activePreset = CENARIOS_PREDEFINIDOS.find((p) => p.id === selectedPresetId);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return EVENTOS_DISPONIVEIS.filter((ev) => {
      if (eventGroupFilter !== 'Todos' && ev.grupo !== eventGroupFilter) return false;
      if (!q) return true;
      return ev.titulo.toLowerCase().includes(q) || ev.resumo.toLowerCase().includes(q);
    });
  }, [eventGroupFilter, eventSearch]);

  const saveLeiText = (text: string) => {
    setRawLeiText(text);
    setDraftLeiText(text);
    try {
      if (text.trim()) {
        localStorage.setItem(LEI_STORAGE_KEY, text);
      } else {
        localStorage.removeItem(LEI_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
    if (text.trim() && onAddLeiToAcervo) {
      onAddLeiToAcervo(text);
    }
  };

  const handleUploadLeiFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      saveLeiText(content);
      setShowLeiImporter(false);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const toggleEvento = (id: SituacaoEventoId) => {
    setSelectedPresetId('');
    const exists = input.eventos.includes(id);
    const nextEventos = exists
      ? input.eventos.filter((e) => e !== id)
      : [...input.eventos, id];
    onChangeInput({ ...input, eventos: nextEventos });
  };

  const applyPreset = (presetId: string) => {
    const found = CENARIOS_PREDEFINIDOS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(presetId);
    onChangeInput({ ...found.input });
  };

  const resetToClean = () => {
    setSelectedPresetId('');
    onChangeInput({
      nomeEstabelecimento: 'Estabelecimento Modelo',
      naturezaJuridica: 'agroindustria_familiar_caf',
      categoria: 'unidade_carnes',
      multiplasAtividades: false,
      areaUtilM2: 180,
      volumeLeiteDia: 0,
      registroPrevio: 'sim_camaqua',
      aderidoSusafRs: false,
      aderidoSisbiPoa: false,
      ambitoComercial: 'municipal',
      eventos: ['novo_registro_viabilidade'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 24,
      validadeProdutoDias: 60,
      tipoAnalise: 'fisico_quimica',
      conduta: 'culposa_boa_fe',
      riscoIminenteSaude: false,
      reincidencia: 'primario',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    });
  };

  const handleDownloadMarkdown = () => {
    const md = buildMarkdownReport(input, report, includedCorrectiveActions);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parecer-sim-camaqua-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyText = async () => {
    const md = buildMarkdownReport(input, report, includedCorrectiveActions);
    await navigator.clipboard.writeText(md);
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 2000);
  };

  const handleExportPdf = () => {
    exportCompliancePdf(input, report, activePreset?.titulo, includedCorrectiveActions);
    setPdfFeedback(true);
    setTimeout(() => setPdfFeedback(false), 2200);
  };

  const selectedEventObjects = EVENTOS_DISPONIVEIS.filter((ev) =>
    input.eventos.includes(ev.id)
  );

  return (
    <div className="space-y-6">
      {/* Faixa Superior Compacta: Título + Seletor Rápido de Cenário */}
      <section className="no-print bg-white border border-stone-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#14171A] tracking-tight">
              Simulador de Impacto Normativo — {report.documentoNormativoBase}
            </h1>
            <p className="text-xs text-stone-600 mt-1">
              Configure o estabelecimento e as ocorrências à esquerda; acompanhe o veredito, multas e obrigações à direita.
              {onOpenAcervoTab && (
                <>
                  {' '}
                  <button
                    type="button"
                    onClick={onOpenAcervoTab}
                    className="font-semibold text-[#1E3A2F] underline underline-offset-2 cursor-pointer"
                  >
                    Trocar ou adicionar minuta/decreto/lei
                  </button>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label htmlFor="preset-select" className="text-xs font-medium text-stone-600">
              Caso pronto:
            </label>
            <select
              id="preset-select"
              value={selectedPresetId}
              onChange={(e) => {
                if (e.target.value) applyPreset(e.target.value);
              }}
              className="px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-md bg-white text-[#14171A] max-w-xs sm:max-w-sm focus:outline-none focus:border-[#1E3A2F]"
            >
              <option value="">Personalizado (manual)</option>
              {CENARIOS_PREDEFINIDOS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.categoriaTag}: {c.titulo}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={resetToClean}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Novo Cenário</span>
            </button>
          </div>
        </div>

        {/* Botões de acesso rápido de 1 linha aos casos prontos */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-t border-stone-100 pt-3">
          <span className="text-[11px] font-medium text-stone-500 whitespace-nowrap shrink-0">
            Atalhos:
          </span>
          {CENARIOS_PREDEFINIDOS.map((cenario) => {
            const active = selectedPresetId === cenario.id;
            return (
              <button
                key={cenario.id}
                type="button"
                onClick={() => applyPreset(cenario.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                }`}
              >
                {cenario.categoriaTag}
              </button>
            );
          })}
        </div>

        {activePreset && (
          <p className="text-xs text-stone-600 bg-stone-50 border border-stone-200 rounded-md px-3.5 py-2">
            <strong className="text-[#14171A]">{activePreset.titulo}:</strong> {activePreset.resumo}
          </p>
        )}
      </section>

      {/* Workspace Principal em 2 Colunas Equilibradas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna Esquerda (5 cols): Configurador Guiado em 3 Passos */}
        <aside className="no-print lg:col-span-5 bg-white border border-stone-200 rounded-lg overflow-hidden lg:sticky lg:top-20">
          {/* Navegação dos 3 Passos */}
          <div className="grid grid-cols-3 border-b border-stone-200 bg-stone-50">
            {(
              [
                { id: 'perfil', label: '1. Estabelecimento' },
                { id: 'situacoes', label: `2. Ocorrências (${input.eventos.length})` },
                { id: 'juridico', label: '3. Agravantes' },
              ] as const
            ).map((step) => {
              const active = builderStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setBuilderStep(step.id)}
                  className={`py-3 px-2 text-xs font-semibold text-center border-b-2 transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-white border-[#1E3A2F] text-[#14171A]'
                      : 'border-transparent text-stone-500 hover:text-[#14171A]'
                  }`}
                >
                  {step.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 space-y-4">
            {/* Passo 1: Perfil e Enquadramento */}
            {builderStep === 'perfil' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="nome-estab" className="block text-xs font-medium text-stone-700 mb-1">
                    Nome do Estabelecimento ou Caso
                  </label>
                  <input
                    id="nome-estab"
                    type="text"
                    value={input.nomeEstabelecimento}
                    onChange={(e) => {
                      setSelectedPresetId('');
                      onChangeInput({ ...input, nomeEstabelecimento: e.target.value });
                    }}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="natureza-juridica" className="block text-xs font-medium text-stone-700 mb-1">
                      Natureza Jurídica
                    </label>
                    <select
                      id="natureza-juridica"
                      value={input.naturezaJuridica}
                      onChange={(e) => {
                        setSelectedPresetId('');
                        onChangeInput({
                          ...input,
                          naturezaJuridica: e.target.value as SimulationInput['naturezaJuridica'],
                        });
                      }}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                    >
                      <option value="agroindustria_familiar_caf">Agroindústria Familiar (CPF + CAF)</option>
                      <option value="mei_epp">Microempresa / EPP / MEI</option>
                      <option value="empresa_geral">Empresa Geral (CNPJ)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="registro-previo" className="block text-xs font-medium text-stone-700 mb-1">
                      Registro Sanitário Atual
                    </label>
                    <select
                      id="registro-previo"
                      value={input.registroPrevio}
                      onChange={(e) => {
                        setSelectedPresetId('');
                        onChangeInput({
                          ...input,
                          registroPrevio: e.target.value as SimulationInput['registroPrevio'],
                        });
                      }}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                    >
                      <option value="sim_camaqua">SIM de Camaquã</option>
                      <option value="nenhum">Sem Registro Oficial</option>
                      <option value="sie_rs">SIE/RS (Estadual)</option>
                      <option value="sif_mapa">SIF/MAPA (Federal)</option>
                      <option value="outro_sim_equivalente">Outro SIM (SISBI/SUSAF)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="categoria-estab" className="block text-xs font-medium text-stone-700 mb-1">
                    Classificação (Arts. 12 a 17 e Art. 4º)
                  </label>
                  <select
                    id="categoria-estab"
                    value={input.categoria}
                    onChange={(e) => {
                      setSelectedPresetId('');
                      onChangeInput({
                        ...input,
                        categoria: e.target.value as SimulationInput['categoria'],
                      });
                    }}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                  >
                    {CATEGORIAS_ESTABELECIMENTO.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nome} ({cat.artigo})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="area-util" className="block text-xs font-medium text-stone-700 mb-1">
                      Área Útil (m²)
                    </label>
                    <input
                      id="area-util"
                      type="number"
                      min={10}
                      max={5000}
                      value={input.areaUtilM2}
                      onChange={(e) => {
                        setSelectedPresetId('');
                        onChangeInput({ ...input, areaUtilM2: Number(e.target.value) || 0 });
                      }}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                    />
                  </div>

                  <div>
                    <label htmlFor="ambito-comercial" className="block text-xs font-medium text-stone-700 mb-1">
                      Âmbito Comercial
                    </label>
                    <select
                      id="ambito-comercial"
                      value={input.ambitoComercial}
                      onChange={(e) => {
                        setSelectedPresetId('');
                        onChangeInput({
                          ...input,
                          ambitoComercial: e.target.value as SimulationInput['ambitoComercial'],
                        });
                      }}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                    >
                      <option value="municipal">Municipal (Camaquã)</option>
                      <option value="intermunicipal_rs">Intermunicipal (RS)</option>
                      <option value="interestadual">Interestadual (Brasil)</option>
                      <option value="varejo_balcao">Comércio Varejista</option>
                    </select>
                  </div>

                  {input.categoria === 'microqueijaria' && (
                    <div>
                      <label htmlFor="volume-leite" className="block text-xs font-medium text-stone-700 mb-1">
                        Leite (L/dia)
                      </label>
                      <input
                        id="volume-leite"
                        type="number"
                        min={0}
                        max={5000}
                        value={input.volumeLeiteDia}
                        onChange={(e) => {
                          setSelectedPresetId('');
                          onChangeInput({ ...input, volumeLeiteDia: Number(e.target.value) || 0 });
                        }}
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-stone-100">
                  <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.aderidoSusafRs}
                      onChange={(e) =>
                        onChangeInput({ ...input, aderidoSusafRs: e.target.checked })
                      }
                      className="rounded border-stone-300 accent-[#1E3A2F]"
                    />
                    <span>Aderido ao SUSAF-RS (redução de até 50% — Art. 132 § 3º)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.aderidoSisbiPoa}
                      onChange={(e) =>
                        onChangeInput({ ...input, aderidoSisbiPoa: e.target.checked })
                      }
                      className="rounded border-stone-300 accent-[#1E3A2F]"
                    />
                    <span>Integrado ao SISBI-POA / SUASA</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.multiplasAtividades}
                      onChange={(e) =>
                        onChangeInput({ ...input, multiplasAtividades: e.target.checked })
                      }
                      className="rounded border-stone-300 accent-[#1E3A2F]"
                    />
                    <span>Múltiplas atividades declaradas (Art. 12 § 1º)</span>
                  </label>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setBuilderStep('situacoes')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] cursor-pointer"
                  >
                    <span>Avançar para Ocorrências</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Passo 2: Ocorrências Testadas (com busca e filtro por grupo) */}
            {builderStep === 'situacoes' && (
              <div className="space-y-3">
                {/* Resumo das ocorrências ativas */}
                {selectedEventObjects.length > 0 && (
                  <div className="bg-stone-50 border border-stone-200 rounded-md p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold text-stone-600">
                      Selecionadas na simulação ({selectedEventObjects.length})
                    </div>
                    <div className="space-y-1">
                      {selectedEventObjects.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between gap-2 text-xs text-[#14171A] bg-white border border-stone-200 rounded px-2.5 py-1.5"
                        >
                          <span className="truncate">{ev.titulo}</span>
                          <button
                            type="button"
                            onClick={() => toggleEvento(ev.id)}
                            aria-label={`Remover ${ev.titulo}`}
                            className="text-stone-400 hover:text-red-700 shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Busca e filtro por grupo */}
                <div className="space-y-2">
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                      placeholder="Filtrar situações (ex.: água, rótulo, abate, reforma)..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-md overflow-x-auto">
                    {(
                      [
                        { id: 'Todos', label: 'Todas' },
                        { id: 'Registro e Estrutura', label: 'Registro' },
                        { id: 'Operação, Higiene e Trânsito', label: 'Operação' },
                        { id: 'Laboratório e Fiscalização', label: 'Laboratório' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setEventGroupFilter(tab.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                          eventGroupFilter === tab.id
                            ? 'bg-white text-[#14171A] shadow-xs'
                            : 'text-stone-600 hover:text-[#14171A]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lista rolável controlada */}
                <div className="max-h-[340px] overflow-y-auto pr-1 space-y-1.5">
                  {filteredEvents.map((ev) => {
                    const checked = input.eventos.includes(ev.id);
                    return (
                      <label
                        key={ev.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-md border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#1E3A2F]/[0.05] border-[#1E3A2F]/50'
                            : 'bg-white border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEvento(ev.id)}
                          className="mt-0.5 rounded border-stone-300 accent-[#1E3A2F]"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#14171A]">{ev.titulo}</div>
                          <div className="text-[11px] text-stone-500 leading-snug mt-0.5">
                            {ev.resumo}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Parâmetros condicionais contextuais */}
                {input.eventos.includes('paralisacao_temporaria') && (
                  <div className="pt-3 border-t border-stone-100">
                    <label htmlFor="dias-paralisacao" className="block text-xs font-medium text-stone-700 mb-1">
                      Duração da Paralisação (dias — limite 180 + 180 = 365 dias)
                    </label>
                    <input
                      id="dias-paralisacao"
                      type="number"
                      min={1}
                      max={1000}
                      value={input.duracaoParalisacaoDias}
                      onChange={(e) =>
                        onChangeInput({
                          ...input,
                          duracaoParalisacaoDias: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-stone-300 rounded-md"
                    />
                  </div>
                )}

                {input.eventos.includes('analise_fiscal_produto_perecivel') && (
                  <div className="pt-3 border-t border-stone-100 grid grid-cols-3 gap-2">
                    <div>
                      <label htmlFor="tipo-analise" className="block text-[11px] font-medium text-stone-700 mb-1">
                        Análise
                      </label>
                      <select
                        id="tipo-analise"
                        value={input.tipoAnalise}
                        onChange={(e) =>
                          onChangeInput({
                            ...input,
                            tipoAnalise: e.target.value as SimulationInput['tipoAnalise'],
                          })
                        }
                        className="w-full px-2 py-1.5 text-xs border border-stone-300 rounded-md bg-white"
                      >
                        <option value="microbiologica">Microbiológica</option>
                        <option value="fisico_quimica">Físico-Química</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="validade-prod" className="block text-[11px] font-medium text-stone-700 mb-1">
                        Validade (d)
                      </label>
                      <input
                        id="validade-prod"
                        type="number"
                        min={1}
                        max={720}
                        value={input.validadeProdutoDias}
                        onChange={(e) =>
                          onChangeInput({
                            ...input,
                            validadeProdutoDias: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2 py-1.5 text-xs font-mono tabular-nums border border-stone-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label htmlFor="horas-laudo" className="block text-[11px] font-medium text-stone-700 mb-1">
                        Ciência (h)
                      </label>
                      <input
                        id="horas-laudo"
                        type="number"
                        min={0}
                        max={500}
                        value={input.horasDesdeCienciaLaudo}
                        onChange={(e) =>
                          onChangeInput({
                            ...input,
                            horasDesdeCienciaLaudo: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2 py-1.5 text-xs font-mono tabular-nums border border-stone-300 rounded-md"
                      />
                    </div>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setBuilderStep('perfil')}
                    className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-[#14171A] cursor-pointer"
                  >
                    ← Estabelecimento
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuilderStep('juridico')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] cursor-pointer"
                  >
                    <span>Avançar para Agravantes</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Passo 3: Circunstâncias Jurídicas e URM */}
            {builderStep === 'juridico' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="conduta-agente" className="block text-xs font-medium text-stone-700 mb-1">
                    Elemento Subjetivo / Conduta
                  </label>
                  <select
                    id="conduta-agente"
                    value={input.conduta}
                    onChange={(e) =>
                      onChangeInput({
                        ...input,
                        conduta: e.target.value as SimulationInput['conduta'],
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
                  >
                    <option value="culposa_boa_fe">Culposa / Boa-fé</option>
                    <option value="dolosa_ma_fe">Dolosa / Má-fé</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="reincidencia-select" className="block text-xs font-medium text-stone-700 mb-1">
                    Histórico de Reincidência (2 anos — Art. 130 § 6º)
                  </label>
                  <select
                    id="reincidencia-select"
                    value={input.reincidencia}
                    onChange={(e) =>
                      onChangeInput({
                        ...input,
                        reincidencia: e.target.value as SimulationInput['reincidencia'],
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white"
                  >
                    <option value="primario">Infrator Primário</option>
                    <option value="generica_2anos">Reincidência Genérica (≤ 2 anos)</option>
                    <option value="especifica_2anos">Reincidência Específica (≤ 2 anos)</option>
                    <option value="segunda_consecutiva_analise">
                      2ª Reincidência Consecutiva (Análises)
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="valor-urm" className="block text-xs font-medium text-stone-700 mb-1">
                    Valor de Referência da URM (R$)
                  </label>
                  <input
                    id="valor-urm"
                    type="number"
                    step="0.10"
                    min={1}
                    value={input.valorUrmReais}
                    onChange={(e) =>
                      onChangeInput({ ...input, valorUrmReais: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-md"
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-stone-100">
                  <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.riscoIminenteSaude}
                      onChange={(e) =>
                        onChangeInput({ ...input, riscoIminenteSaude: e.target.checked })
                      }
                      className="rounded border-stone-300 accent-[#1E3A2F]"
                    />
                    <span>Risco iminente / flagrante à saúde pública</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={input.tentativaEmbaracoOuArtilugio}
                      onChange={(e) =>
                        onChangeInput({
                          ...input,
                          tentativaEmbaracoOuArtilugio: e.target.checked,
                        })
                      }
                      className="rounded border-stone-300 accent-[#1E3A2F]"
                    />
                    <span>Artifício, simulação, desacato ou embaraço fiscal</span>
                  </label>
                </div>

                <div className="pt-2 flex justify-start">
                  <button
                    type="button"
                    onClick={() => setBuilderStep('situacoes')}
                    className="px-3 py-1.5 text-xs font-medium text-stone-600 hover:text-[#14171A] cursor-pointer"
                  >
                    ← Ocorrências
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Coluna Direita (7 cols): Resultado Imediato + Sub-abas Organizadas */}
        <section className="lg:col-span-7 print-full space-y-5" aria-live="polite">
          {/* Card Principal do Veredito + 4 Métricas + Abas de Leitura */}
          <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
            {/* Cabeçalho */}
            <div className="px-5 py-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <span>Parecer de Conformidade</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{report.timestampGeracao}</span>
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#14171A] mt-0.5 truncate">
                  {input.nomeEstabelecimento || 'Cenário Sem Identificação'}
                </h2>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedFeedback ? 'Copiado' : 'Copiar Parecer'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Baixar .MD</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2F]"
                >
                  <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pdfFeedback ? 'PDF Gerado' : 'Exportar PDF'}</span>
                </button>
              </div>
            </div>

            {/* Banner de Veredito */}
            <div className={`px-5 py-4 border-b ${vStyle.border} ${vStyle.bg}`}>
              <div className="flex items-start gap-3">
                <VereditoIcon className={`w-5 h-5 mt-0.5 shrink-0 ${vStyle.text}`} aria-hidden="true" />
                <div>
                  <div className={`text-xs font-semibold ${vStyle.text}`}>{vStyle.label}</div>
                  <div className={`text-base font-bold mt-0.5 ${vStyle.text}`}>
                    {report.vereditoTitulo}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                    {report.vereditoResumo}
                  </p>
                </div>
              </div>
            </div>

            {/* 4 Indicadores Principais */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 border-b border-stone-200">
              <div className="p-3.5">
                <div className="text-[11px] text-stone-500">Infrações</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#14171A] mt-0.5">
                  {report.infracoesAcionadas.length}
                </div>
                <div className="text-[11px] text-stone-500">
                  {report.dosimetria.gravidadeMaxima === 'nenhuma'
                    ? 'Nenhuma'
                    : `Máx: ${GRAVIDADE_LABELS[report.dosimetria.gravidadeMaxima]}`}
                </div>
              </div>

              <div className="p-3.5">
                <div className="text-[11px] text-stone-500">Multa (URMs)</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#14171A] mt-0.5">
                  {report.infracoesAcionadas.length === 0
                    ? '0'
                    : report.dosimetria.faixaAjustadaUrmMin === report.dosimetria.faixaAjustadaUrmMax
                    ? `${report.dosimetria.faixaAjustadaUrmMax}`
                    : `${report.dosimetria.faixaAjustadaUrmMin}–${report.dosimetria.faixaAjustadaUrmMax}`}
                </div>
                <div className="text-[11px] text-stone-500 font-mono tabular-nums">
                  {report.infracoesAcionadas.length === 0
                    ? 'R$ 0,00'
                    : `${formatCurrencyBRL(report.dosimetria.valorReaisMin)} a ${formatCurrencyBRL(report.dosimetria.valorReaisMax)}`}
                </div>
              </div>

              <div className="p-3.5">
                <div className="text-[11px] text-stone-500">Enquadramento</div>
                <div className="text-sm font-bold text-[#14171A] mt-1">
                  {report.impactoRegistral.enquadramentoPequenoPorte ? 'Pequeno Porte' : 'Regime Geral'}
                </div>
                <div className="text-[11px] text-stone-500 font-mono tabular-nums">
                  {input.areaUtilM2} m² úteis
                </div>
              </div>

              <div className="p-3.5">
                <div className="text-[11px] text-stone-500">TAC / Advertência</div>
                <div className="text-sm font-bold text-[#14171A] mt-1">
                  {report.ritoProcessual.elegibilidadeTac.cabivel
                    ? 'Admite TAC'
                    : report.dosimetria.cabeAdvertencia
                    ? 'Advertência'
                    : 'Sem Benefício'}
                </div>
                <div className="text-[11px] text-stone-500">
                  {report.ritoProcessual.medidasCautelares.length} cautelar(es)
                </div>
              </div>
            </div>

            {/* Navegação por Abas do Relatório (oculta na impressão para imprimir tudo) */}
            <div className="no-print flex items-center gap-1 px-4 pt-3 bg-stone-50 border-b border-stone-200 overflow-x-auto">
              {(
                [
                  { id: 'decisao', label: 'Resumo e Decisão' },
                  { id: 'dosimetria', label: 'Gráfico e Dosimetria' },
                  { id: 'registro', label: 'Impacto no Registro' },
                  {
                    id: 'confronto',
                    label: `Confronto e Minuta (${report.confrontoNormativo.itens.length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = reportTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReportTab(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold border-b-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1E3A2F] text-[#14171A] bg-white rounded-t-md'
                        : 'border-transparent text-stone-500 hover:text-[#14171A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Conteúdo das Abas (na impressão exibe todas as seções sequencialmente) */}
            <div className="p-5 space-y-6">
              {/* ABA 1: Resumo e Decisão */}
              <div className={reportTab === 'decisao' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                {/* Recomendações de Tomada de Decisão */}
                <section className="space-y-3">
                  <h3 className="text-sm font-bold text-[#14171A] border-b border-stone-200 pb-1.5">
                    Recomendações Práticas para Tomada de Decisão
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-stone-50 border border-stone-200 rounded-md p-4 space-y-2">
                      <div className="font-semibold text-[#1E3A2F]">
                        Para a Coordenação / Fiscalização do SIM
                      </div>
                      <ul className="list-disc pl-4 space-y-1.5 text-stone-700 leading-relaxed">
                        {report.recomendacoesGestorSim.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-stone-50 border border-stone-200 rounded-md p-4 space-y-2">
                      <div className="font-semibold text-[#14171A]">
                        Para o Estabelecimento / Assessoria Técnica
                      </div>
                      <ul className="list-disc pl-4 space-y-1.5 text-stone-700 leading-relaxed">
                        {report.recomendacoesEstabelecimento.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Plano de Ação Corretiva (Medidas de Mitigação e Prazos) */}
                <section
                  className={`space-y-3 ${
                    incluirPlanoNoRelatorio && selectedCorrectiveActions.length > 0
                      ? ''
                      : 'no-print'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#14171A]">
                        Plano de Ação Corretiva
                      </h3>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Medidas de mitigação e prazos de regularização sugeridos para o cenário atual ·{' '}
                        <span className="font-mono tabular-nums text-stone-700">
                          {includedCorrectiveActions.length} de {allCorrectiveActions.length} incluída(s) no relatório
                        </span>
                      </p>
                    </div>

                    <label className="no-print inline-flex items-center gap-2 text-xs font-semibold text-[#14171A] bg-stone-50 border border-stone-200 rounded-md px-3 py-1.5 cursor-pointer self-start sm:self-auto shrink-0">
                      <input
                        type="checkbox"
                        checked={incluirPlanoNoRelatorio}
                        onChange={(e) => setIncluirPlanoNoRelatorio(e.target.checked)}
                        className="rounded border-stone-300 accent-[#1E3A2F]"
                      />
                      <span className="whitespace-nowrap">Incluir no relatório de conformidade</span>
                    </label>
                  </div>

                  {/* Barra de seleção e adição personalizada */}
                  <div className="no-print flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={selectAllActions}
                        className="text-xs font-medium text-[#1E3A2F] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        Selecionar todas
                      </button>
                      <button
                        type="button"
                        onClick={deselectAllActions}
                        className="text-xs font-medium text-stone-500 hover:text-[#14171A] hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        Desmarcar todas
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddActionForm((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded-md hover:bg-[#1E3A2F] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Adicionar medida</span>
                    </button>
                  </div>

                  {/* Formulário compacto para medida personalizada */}
                  {showAddActionForm && (
                    <div className="no-print bg-stone-50 border border-stone-300 rounded-md p-4 space-y-3 text-xs">
                      <div className="font-semibold text-[#14171A]">
                        Nova Medida Corretiva Personalizada
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="pac-custom-title" className="block text-[11px] font-medium text-stone-700 mb-1">
                            Título da Ação
                          </label>
                          <input
                            id="pac-custom-title"
                            type="text"
                            value={newActionTitle}
                            onChange={(e) => setNewActionTitle(e.target.value)}
                            placeholder="Ex.: Substituição de termômetros da câmara fria"
                            className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded bg-white focus:outline-none focus:border-[#1E3A2F]"
                          />
                        </div>
                        <div>
                          <label htmlFor="pac-custom-priority" className="block text-[11px] font-medium text-stone-700 mb-1">
                            Prioridade
                          </label>
                          <select
                            id="pac-custom-priority"
                            value={newActionPriority}
                            onChange={(e) =>
                              setNewActionPriority(e.target.value as PrioridadeMedida)
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded bg-white"
                          >
                            <option value="imediata">Prioridade imediata</option>
                            <option value="curto_prazo">Curto prazo</option>
                            <option value="adequacao_estrutural">Adequação estrutural</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="pac-custom-desc" className="block text-[11px] font-medium text-stone-700 mb-1">
                          Descrição da Medida de Mitigação
                        </label>
                        <textarea
                          id="pac-custom-desc"
                          rows={2}
                          value={newActionDesc}
                          onChange={(e) => setNewActionDesc(e.target.value)}
                          placeholder="Descreva a ação técnica ou documental exigida para regularização..."
                          className="w-full px-2.5 py-1.5 text-xs border border-stone-300 rounded bg-white focus:outline-none focus:border-[#1E3A2F]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="pac-custom-deadline" className="block text-[11px] font-medium text-stone-700 mb-1">
                            Prazo para Regularização
                          </label>
                          <input
                            id="pac-custom-deadline"
                            type="text"
                            value={newActionDeadline}
                            onChange={(e) => setNewActionDeadline(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs font-mono border border-stone-300 rounded bg-white"
                          />
                        </div>
                        <div>
                          <label htmlFor="pac-custom-basis" className="block text-[11px] font-medium text-stone-700 mb-1">
                            Base Normativa
                          </label>
                          <input
                            id="pac-custom-basis"
                            type="text"
                            value={newActionBasis}
                            onChange={(e) => setNewActionBasis(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs font-mono border border-stone-300 rounded bg-white"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddActionForm(false)}
                          className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-100 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleAddCustomAction}
                          disabled={!newActionTitle.trim() || !newActionDesc.trim()}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] disabled:opacity-40 cursor-pointer"
                        >
                          Incluir no Plano
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Lista de Medidas Sugeridas */}
                  <div className="divide-y divide-stone-200 border border-stone-200 rounded-md bg-white">
                    {allCorrectiveActions.map((medida) => {
                      const checked = !excludedActionIds[medida.id];
                      const activeInReport = incluirPlanoNoRelatorio && checked;
                      const pMeta = PRIORIDADE_META[medida.prioridade];
                      const isCustom = medida.id.startsWith('pac-custom-');

                      return (
                        <div
                          key={medida.id}
                          className={`p-3.5 space-y-2 transition-colors ${
                            activeInReport ? '' : 'no-print opacity-60 bg-stone-50/70'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleActionIncluded(medida.id)}
                              aria-label={`Incluir medida: ${medida.titulo}`}
                              className="no-print mt-0.5 rounded border-stone-300 accent-[#1E3A2F] cursor-pointer"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className={`font-semibold ${pMeta.textClass}`}>
                                    {pMeta.label}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>{medida.origem}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono">{medida.fundamentoLegal}</span>
                                </div>
                                {isCustom && (
                                  <button
                                    type="button"
                                    onClick={() => removeCustomAction(medida.id)}
                                    className="no-print text-stone-400 hover:text-red-700 cursor-pointer"
                                    aria-label="Remover medida personalizada"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>

                              <div className="text-xs font-bold text-[#14171A]">
                                {medida.titulo}
                              </div>
                              <p className="text-xs text-stone-700 leading-relaxed">
                                {medida.medidaMitigacao}
                              </p>

                              <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-1.5 text-xs">
                                <label
                                  htmlFor={`prazo-${medida.id}`}
                                  className="text-[11px] font-semibold text-stone-600 whitespace-nowrap shrink-0"
                                >
                                  Prazo para regularização:
                                </label>
                                <input
                                  id={`prazo-${medida.id}`}
                                  type="text"
                                  value={medida.prazoSugerido}
                                  onChange={(e) =>
                                    setDeadlineOverrides((prev) => ({
                                      ...prev,
                                      [medida.id]: e.target.value,
                                    }))
                                  }
                                  className="no-print flex-1 px-2 py-1 text-[11px] font-mono tabular-nums text-[#14171A] bg-stone-50 border border-stone-200 rounded focus:outline-none focus:border-[#1E3A2F] focus:bg-white"
                                />
                                <span className="hidden print:inline font-mono text-[11px] font-semibold text-[#14171A]">
                                  {medida.prazoSugerido}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Medidas Cautelares e Prazos */}
                <section className="space-y-3">
                  <h3 className="text-sm font-bold text-[#14171A] border-b border-stone-200 pb-1.5">
                    Medidas Cautelares, TAC e Prazos Processuais
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="border border-stone-200 rounded-md p-3.5 space-y-1.5">
                      <div className="font-semibold text-[#14171A]">Medidas Cautelares e Destinação</div>
                      {report.ritoProcessual.medidasCautelares.length === 0 ? (
                        <p className="text-stone-600">Nenhuma medida cautelar imediata aplicável.</p>
                      ) : (
                        <ul className="list-disc pl-4 space-y-1 text-stone-700">
                          {report.ritoProcessual.medidasCautelares.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      )}
                      <div className="pt-1 text-stone-600">
                        <span className="font-medium text-stone-800">Destinação: </span>
                        {report.ritoProcessual.destinacaoSanitaria}
                      </div>
                    </div>

                    <div className="border border-stone-200 rounded-md p-3.5 space-y-2">
                      <div>
                        <div className="font-semibold text-[#14171A]">
                          Termo de Ajustamento de Conduta (Art. 138)
                        </div>
                        <p className="text-stone-700 mt-1 leading-relaxed">
                          {report.ritoProcessual.elegibilidadeTac.motivo}
                        </p>
                      </div>
                      {report.ritoProcessual.analiseContraprova.aplicavel && (
                        <div className="pt-2 border-t border-stone-100">
                          <div className="font-semibold text-[#14171A]">
                            Perícia de Contraprova (Arts. 103, 107 e 128)
                          </div>
                          <p className="text-stone-700 mt-1 leading-relaxed">
                            {report.ritoProcessual.analiseContraprova.motivo}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border border-stone-200 rounded-md overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
                        <tr>
                          <th className="py-2 px-3 font-semibold">Etapa Processual</th>
                          <th className="py-2 px-3 font-semibold">Prazo Legal</th>
                          <th className="py-2 px-3 font-semibold">Fundamento</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {report.ritoProcessual.prazosChave.map((p, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3 text-stone-800">{p.etapa}</td>
                            <td className="py-2 px-3 font-mono tabular-nums font-medium text-[#14171A]">
                              {p.prazo}
                            </td>
                            <td className="py-2 px-3 font-mono text-stone-500">{p.fundamento}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              {/* ABA 2: Gráfico Recharts e Dosimetria */}
              <div className={reportTab === 'dosimetria' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                <LegalImpactPieChart input={input} report={report} />

                <section className="space-y-3">
                  <h3 className="text-sm font-bold text-[#14171A] border-b border-stone-200 pb-1.5">
                    Enquadramento Infracional e Dosimetria (Arts. 129 a 132)
                  </h3>

                  {report.infracoesAcionadas.length === 0 ? (
                    <p className="text-sm text-stone-600">
                      Nenhuma conduta infracional tipificada nos incisos do Art. 129 para os parâmetros selecionados.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      <div className="divide-y divide-stone-200 border border-stone-200 rounded-md">
                        {report.infracoesAcionadas.map((inf) => (
                          <div key={inf.inciso} className="p-3.5 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-mono font-semibold text-[#14171A]">
                                Art. 129, Inciso {inf.inciso} · {GRAVIDADE_LABELS[inf.gravidade]}
                              </span>
                              <span className="font-mono tabular-nums text-stone-500">
                                {inf.urmMin}–{inf.urmMax} URMs · {inf.artigosRelacionados.join(', ')}
                              </span>
                            </div>
                            <p className="text-xs text-stone-800 leading-relaxed">{inf.descricao}</p>
                            <p className="text-[11px] text-stone-500 leading-snug">
                              {inf.observacaoJuridica}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="bg-stone-50 border border-stone-200 rounded-md p-4 space-y-2 text-xs">
                        <div className="font-semibold text-[#14171A]">
                          Memória de Cálculo (URM = {formatCurrencyBRL(input.valorUrmReais)})
                        </div>
                        <p className="text-stone-700">{report.dosimetria.motivoAdvertencia}</p>
                        {report.dosimetria.fatoresAplicados.length > 0 && (
                          <ul className="list-disc pl-4 space-y-1 text-stone-700">
                            {report.dosimetria.fatoresAplicados.map((f, idx) => (
                              <li key={idx}>{f}</li>
                            ))}
                          </ul>
                        )}
                        {report.dosimetria.riscoCassacao && (
                          <p className="font-semibold text-red-800">
                            Atenção: Reincidência em infração gravíssima sujeita à cassação do registro e vedação por até 2 anos (Art. 131 VIII).
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              </div>

              {/* ABA 3: Impacto no Registro e Competência */}
              <div className={reportTab === 'registro' ? 'space-y-4' : 'hidden print:block space-y-4'}>
                <h3 className="text-sm font-bold text-[#14171A] border-b border-stone-200 pb-1.5">
                  Competência Institucional, Território e Efeitos no Registro
                </h3>
                <dl className="grid grid-cols-1 gap-2 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Órgão Competente</dt>
                    <dd className="sm:col-span-2 text-stone-800">{report.competenciaOrgao}</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Alcance Comercial</dt>
                    <dd className="sm:col-span-2 text-stone-800">{report.alcanceTerritorial}</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Situação do Título</dt>
                    <dd className="sm:col-span-2 font-medium text-[#14171A]">
                      {report.impactoRegistral.tituloStatus}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Vínculo Cadastral</dt>
                    <dd className="sm:col-span-2 text-stone-800">{report.impactoRegistral.vinculoCadastral}</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Regime de Inspeção</dt>
                    <dd className="sm:col-span-2 text-stone-800">{report.impactoRegistral.inspecaoModalidade}</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Enquadramento Art. 29</dt>
                    <dd className="sm:col-span-2 text-stone-800">
                      {report.impactoRegistral.motivoEnquadramento}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2 border-b border-stone-100">
                    <dt className="text-xs font-medium text-stone-500">Produtos e Rótulos</dt>
                    <dd className="sm:col-span-2 text-stone-800">
                      {report.impactoRegistral.impactoProdutosRotulos}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 py-2">
                    <dt className="text-xs font-medium text-stone-500">Articulação</dt>
                    <dd className="sm:col-span-2 text-stone-800">
                      {report.ritoProcessual.articulacaoOrgaos.join(' · ')}
                    </dd>
                  </div>
                </dl>

                {report.impactoRegistral.exigenciasEspecificas.length > 0 && (
                  <div className="bg-stone-50 border border-stone-200 rounded-md p-4 space-y-2">
                    <div className="text-xs font-semibold text-stone-700">
                      Condicionantes e Regras Específicas Acionadas
                    </div>
                    <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed list-disc pl-4">
                      {report.impactoRegistral.exigenciasEspecificas.map((ex, idx) => (
                        <li key={idx}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* ABA 4: Confronto Normativo e Alertas da Minuta */}
              <div className={reportTab === 'confronto' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#14171A]">
                        Confronto Normativo: Impacto Simulado × Leis e Normas de Referência
                      </h3>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {report.confrontoNormativo.possuiTextoLiteralLei
                          ? `Confrontando com ${artigosLeiImportados.length} dispositivo(s) literal(is)${
                              activeLeiDocs.length > 0
                                ? ` (${activeLeiDocs.map((d) => d.titulo).join(', ')})`
                                : ' carregado(s) da Lei nº 2.775/2025'
                            }.`
                          : 'Baseado nas remissões expressas da Minuta (Arts. 1º, 2º § 2º e 11 da Lei). Texto integral da Lei nº 2.775/2025 não anexado.'}
                      </p>
                    </div>

                    <div className="no-print flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                      {onOpenAcervoTab && (
                        <button
                          type="button"
                          onClick={onOpenAcervoTab}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Gerenciar no Acervo</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowLeiImporter((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded-md hover:bg-[#1E3A2F] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {report.confrontoNormativo.possuiTextoLiteralLei
                            ? 'Colar / Atualizar Lei'
                            : 'Carregar Lei nº 2.775/2025'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {showLeiImporter && (
                    <div className="no-print bg-stone-50 border border-stone-300 rounded-md p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="text-xs font-semibold text-[#14171A]">
                          Importar Redação Literal da Lei Municipal nº 2.775/2025
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded hover:bg-stone-100 cursor-pointer self-start sm:self-auto">
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Enviar arquivo .txt</span>
                          <input
                            type="file"
                            accept=".txt,.md,text/plain"
                            onChange={handleUploadLeiFile}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        Cole abaixo a íntegra ou os artigos da Lei Municipal nº 2.775/2025 (ex.: <span className="font-mono">Art. 1º ... Art. 2º ... Art. 11 ...</span>). O sistema separa os artigos automaticamente e exibe a redação literal ao lado de cada infração simulada.
                      </p>
                      <textarea
                        rows={6}
                        value={draftLeiText}
                        onChange={(e) => setDraftLeiText(e.target.value)}
                        placeholder="Cole aqui o texto oficial da Lei Municipal nº 2.775, de 11 de julho de 2025..."
                        className="w-full p-3 text-xs font-serif border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-stone-500">
                          {parseLei2775Text(draftLeiText).length} artigo(s) reconhecido(s) no rascunho
                        </span>
                        <div className="flex items-center gap-2">
                          {rawLeiText && (
                            <button
                              type="button"
                              onClick={() => {
                                saveLeiText('');
                                setShowLeiImporter(false);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Remover Lei</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowLeiImporter(false)}
                            className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 rounded-md hover:bg-stone-100 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              saveLeiText(draftLeiText);
                              setShowLeiImporter(false);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] cursor-pointer"
                          >
                            Aplicar ao Confronto
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {!report.confrontoNormativo.possuiTextoLiteralLei && !showLeiImporter && (
                    <div className="border border-stone-200 bg-stone-50 rounded-md p-3.5 text-xs text-stone-700 leading-relaxed">
                      <span className="font-semibold text-[#14171A]">Nota de fonte legal: </span>
                      O PDF enviado contém apenas a Minuta do Decreto, e o texto integral da Lei Municipal nº 2.775/2025 não consta indexado em bases públicas abertas. Abaixo estão confrontadas as{' '}
                      <strong className="font-semibold">remissões legais expressas na própria Minuta</strong> (limites de 10 a 500 URMs do Art. 11 e coordenação veterinária do Art. 2º § 2º). Clique em{' '}
                      <button
                        type="button"
                        onClick={() => setShowLeiImporter(true)}
                        className="no-print font-semibold text-[#1E3A2F] underline underline-offset-2 cursor-pointer"
                      >
                        Carregar Lei nº 2.775/2025
                      </button>{' '}
                      para comparar com a redação literal completa.
                    </div>
                  )}

                  <div className="space-y-3">
                    {report.confrontoNormativo.itens.map((item) => (
                      <div
                        key={item.id}
                        className="border border-stone-200 rounded-md overflow-hidden"
                      >
                        <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#14171A]">{item.tema}</span>
                          <span
                            className={`text-[11px] font-semibold ${
                              item.statusConformidade === 'atencao_legal'
                                ? 'text-red-700'
                                : item.statusConformidade === 'compativel'
                                ? 'text-emerald-800'
                                : 'text-stone-600'
                            }`}
                          >
                            {item.statusConformidade === 'atencao_legal'
                              ? 'Atenção de Legalidade (Teto/Piso Art. 11)'
                              : item.statusConformidade === 'compativel'
                              ? 'Confronto Literal Ativo'
                              : 'Confronto por Remissão Expressa da Minuta'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-200 text-xs">
                          <div className="p-3.5 space-y-1.5">
                            <div className="font-mono text-[11px] font-semibold text-[#1E3A2F]">
                              Minuta do Decreto · {item.dispositivoMinuta}
                            </div>
                            <p className="text-stone-800 leading-relaxed">{item.impactoMinuta}</p>
                          </div>

                          <div className="p-3.5 space-y-1.5 bg-[#FBFBF9]">
                            <div className="font-mono text-[11px] font-semibold text-stone-700">
                              Lei Municipal nº 2.775/2025 · {item.dispositivoLei}
                            </div>
                            {item.leiTextoLiteral ? (
                              <blockquote className="font-serif text-stone-900 leading-relaxed whitespace-pre-line">
                                “{item.leiTextoLiteral}”
                              </blockquote>
                            ) : (
                              <p className="text-stone-600 italic leading-relaxed">
                                {item.leiResumoReferencia}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-4 py-2.5 border-t border-stone-100 bg-white text-xs text-stone-700 leading-relaxed">
                          <strong className="text-[#14171A]">Parecer de Confronto: </strong>
                          {item.analiseJuridica}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {report.alertasMinutaRelacionados.length > 0 && (
                  <section className="border border-amber-200 bg-amber-50/60 rounded-md p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Alertas de Redação Identificados nos Artigos Acionados</span>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenAuditTab}
                        className="no-print text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-950 cursor-pointer"
                      >
                        Ver Auditoria Completa
                      </button>
                    </div>
                    <ul className="space-y-2 text-xs text-amber-950">
                      {report.alertasMinutaRelacionados.map((alerta) => (
                        <li key={alerta.id} className="leading-relaxed">
                          <span className="font-semibold">
                            {alerta.dispositivo} ({alerta.pagina}):
                          </span>{' '}
                          {alerta.problemaIdentificado}{' '}
                          <span className="text-amber-900">
                            Correção sugerida: {alerta.sugestaoRedacao}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
