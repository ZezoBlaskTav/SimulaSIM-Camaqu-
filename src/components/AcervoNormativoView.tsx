import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  GitCompare,
  Layers,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { ActiveTab } from './TopBar';
import { GRAVIDADE_LABELS } from '../data/decretoData';
import {
  ArticleDiffEntry,
  NORMA_TIPO_LABELS,
  NormaDocumento,
  NormaTipo,
  compareNormativeDocs,
  inferMetadataFromTextAndName,
  parseNormativeDocument,
} from '../data/normativeRepository';
import { extractTextFromPdfFile, extractTextFromPdfUrl } from '../utils/pdfTextExtractor';

interface AcervoNormativoViewProps {
  allDocs: NormaDocumento[];
  activeDecretoId: string;
  activeLeiIds: string[];
  onSelectActiveDecreto: (id: string) => void;
  onToggleActiveLei: (id: string) => void;
  onAddDoc: (doc: NormaDocumento, activateOnAdd: boolean) => { ok: boolean; error?: string };
  onUpdateDocText: (id: string, texto: string, numPaginas?: number) => { ok: boolean; error?: string };
  onDeleteDoc: (id: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

type InspectorTab = 'artigos' | 'infracoes' | 'auditoria' | 'comparador';

export function AcervoNormativoView({
  allDocs,
  activeDecretoId,
  activeLeiIds,
  onSelectActiveDecreto,
  onToggleActiveLei,
  onAddDoc,
  onUpdateDocText,
  onDeleteDoc,
  onNavigateTab,
}: AcervoNormativoViewProps) {
  // Estado do formulário de inclusão/upload
  const [tipo, setTipo] = useState<NormaTipo>('minuta_decreto');
  const [manualTipoSelected, setManualTipoSelected] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [numeroAno, setNumeroAno] = useState('');
  const [dataVersao, setDataVersao] = useState(() => new Date().toLocaleDateString('pt-BR'));
  const [esfera, setEsfera] = useState<'Municipal' | 'Estadual' | 'Federal'>('Municipal');
  const [origemArquivo, setOrigemArquivo] = useState('');
  const [numPaginas, setNumPaginas] = useState<number | undefined>(undefined);
  const [rawText, setRawText] = useState('');
  const [activateOnSave, setActivateOnSave] = useState(true);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<{
    message: string;
    savedTipo: NormaTipo;
  } | null>(null);
  const [updatingDocId, setUpdatingDocId] = useState<string | null>(null);

  // Estado da biblioteca e inspetor
  const [typeFilter, setTypeFilter] = useState<'todos' | NormaTipo>('todos');
  const [librarySearch, setLibrarySearch] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string>(activeDecretoId);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('artigos');
  const [articleSearch, setArticleSearch] = useState('');
  const [compareBaseId, setCompareBaseId] = useState<string>(
    allDocs.find((d) => d.id !== activeDecretoId)?.id || activeDecretoId
  );
  const [isLoadingBuiltinPdf, setIsLoadingBuiltinPdf] = useState(false);

  const activeDecretoDoc =
    allDocs.find((d) => d.id === activeDecretoId) ?? allDocs[0];
  const activeLeiDocs = allDocs.filter((d) => activeLeiIds.includes(d.id));
  const selectedDoc =
    allDocs.find((d) => d.id === selectedDocId) ?? activeDecretoDoc ?? allDocs[0];

  const draftPreview = useMemo(() => {
    if (!rawText.trim()) return null;
    return parseNormativeDocument(rawText, {
      titulo: titulo || 'Prévia',
      tipo,
      numeroAno,
      dataVersao,
      esfera,
      origemArquivo: origemArquivo || 'Texto colado',
      numPaginas,
    });
  }, [rawText, titulo, tipo, numeroAno, dataVersao, esfera, origemArquivo, numPaginas]);

  const filteredDocs = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return allDocs.filter((d) => {
      if (typeFilter !== 'todos' && d.tipo !== typeFilter) return false;
      if (!q) return true;
      return (
        d.titulo.toLowerCase().includes(q) ||
        d.numeroAno.toLowerCase().includes(q) ||
        d.origemArquivo.toLowerCase().includes(q)
      );
    });
  }, [allDocs, typeFilter, librarySearch]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setSaveFeedback(null);
    setOrigemArquivo(file.name);

    try {
      let extractedText = '';
      let pages: number | undefined;

      if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
        setIsExtractingPdf(true);
        const result = await extractTextFromPdfFile(file);
        extractedText = result.text;
        pages = result.numPages;
      } else {
        extractedText = await file.text();
      }

      if (!extractedText.trim()) {
        setUploadError(
          'Não foi possível extrair texto legível deste arquivo. Se o PDF for apenas imagem digitalizada, cole o texto manualmente abaixo.'
        );
      } else {
        setRawText(extractedText);
        setNumPaginas(pages);
        const inferred = inferMetadataFromTextAndName(extractedText, file.name);
        if (inferred.titulo) setTitulo(inferred.titulo);
        if (inferred.numeroAno) setNumeroAno(inferred.numeroAno);
        if (inferred.tipo && !manualTipoSelected) setTipo(inferred.tipo);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? `Erro ao processar o arquivo: ${err.message}`
          : 'Erro ao ler o arquivo selecionado.'
      );
    } finally {
      setIsExtractingPdf(false);
    }
  };

  const handleSaveNewDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) {
      setUploadError('Envie um arquivo (.pdf, .txt, .md) ou cole o texto da norma antes de salvar.');
      return;
    }
    setUploadError(null);

    const parsed = parseNormativeDocument(rawText, {
      titulo: titulo.trim() || origemArquivo || `${NORMA_TIPO_LABELS[tipo]} (${dataVersao})`,
      tipo,
      numeroAno: numeroAno.trim() || 'Documento adicionado',
      dataVersao: dataVersao.trim() || new Date().toLocaleDateString('pt-BR'),
      esfera,
      origemArquivo: origemArquivo || 'Entrada manual',
      numPaginas,
    });

    const saveResult = onAddDoc(parsed, activateOnSave);
    if (!saveResult.ok && saveResult.error) {
      setUploadError(saveResult.error);
    }
    setSelectedDocId(parsed.id);
    setSaveFeedback({
      message: `"${parsed.titulo}" salvo (${parsed.artigos.length} artigos, ${parsed.auditoriaExtraida.length} alerta(s) na auditoria)${
        activateOnSave ? ' e ativado no sistema.' : '.'
      }`,
      savedTipo: parsed.tipo,
    });

    // Limpa campos para permitir novo cadastro
    setManualTipoSelected(false);
    setTitulo('');
    setNumeroAno('');
    setOrigemArquivo('');
    setNumPaginas(undefined);
    setRawText('');
  };

  const handleReplaceExistingDocFile = async (
    doc: NormaDocumento,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setSaveFeedback(null);
    setUpdatingDocId(doc.id);

    try {
      let extractedText = '';
      let pages: number | undefined;
      if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
        const result = await extractTextFromPdfFile(file);
        extractedText = result.text;
        pages = result.numPages;
      } else {
        extractedText = await file.text();
      }
      if (!extractedText.trim()) {
        setUploadError('Não foi possível extrair texto legível do arquivo selecionado.');
        return;
      }
      const res = onUpdateDocText(doc.id, extractedText, pages);
      if (!res.ok && res.error) {
        setUploadError(res.error);
      }
      setSelectedDocId(doc.id);
      if (doc.tipo === 'minuta_decreto' || doc.tipo === 'decreto_vigente') {
        onSelectActiveDecreto(doc.id);
      }
      setSaveFeedback({
        message: `Texto de "${doc.titulo}" atualizado com "${file.name}" e reauditado.`,
        savedTipo: doc.tipo,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? `Erro ao atualizar arquivo: ${err.message}` : 'Erro ao ler o arquivo.'
      );
    } finally {
      setUpdatingDocId(null);
    }
  };

  const handleLoadBuiltinPdfText = async (doc: NormaDocumento) => {
    if (!doc.pdfUrl) return;
    setIsLoadingBuiltinPdf(true);
    try {
      const { text, numPages: pages } = await extractTextFromPdfUrl(doc.pdfUrl);
      if (text.trim()) {
        onUpdateDocText(doc.id, text, pages);
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Falha ao extrair o texto do PDF integrado.'
      );
    } finally {
      setIsLoadingBuiltinPdf(false);
    }
  };

  const openFeatureWithDoc = (doc: NormaDocumento, tab: ActiveTab) => {
    if (doc.tipo === 'minuta_decreto' || doc.tipo === 'decreto_vigente') {
      onSelectActiveDecreto(doc.id);
    } else if (!activeLeiIds.includes(doc.id)) {
      onToggleActiveLei(doc.id);
    }
    onNavigateTab(tab);
  };

  // Dados filtrados do inspetor
  const filteredArticles = useMemo(() => {
    if (!selectedDoc) return [];
    const q = articleSearch.trim().toLowerCase();
    if (!q) return selectedDoc.artigos;
    return selectedDoc.artigos.filter(
      (a) =>
        a.rotulo.toLowerCase().includes(q) ||
        a.textoLiteral.toLowerCase().includes(q)
    );
  }, [selectedDoc, articleSearch]);

  const compareDoc = allDocs.find((d) => d.id === compareBaseId) ?? null;
  const diffResult = useMemo<{
    totalAlterados: number;
    totalAdicionados: number;
    totalRemovidos: number;
    entries: ArticleDiffEntry[];
  } | null>(() => {
    if (!selectedDoc || !compareDoc || selectedDoc.id === compareDoc.id) return null;
    if (selectedDoc.artigos.length === 0 || compareDoc.artigos.length === 0) return null;
    return compareNormativeDocs(compareDoc, selectedDoc);
  }, [selectedDoc, compareDoc]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho e Contexto Ativo */}
      <section className="border-b border-stone-200 pb-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-stone-500">
              Repositório Dinâmico de Minutas, Decretos, Leis e Normas Complementares
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14171A] mt-1 text-balance">
              Acervo Normativo e Gestão de Versões
            </h1>
            <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
              Adicione novas versões de minutas, decretos, leis ou instruções normativas (via PDF, arquivo .txt ou colagem de texto). O documento selecionado alimenta diretamente o Simulador, a Matriz Penal, o Fluxo de Registro, a Auditoria e o Confronto Normativo.
            </p>
          </div>
        </div>

        {/* Barra de Contexto Ativo no Sistema */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-[11px] font-semibold text-stone-500">
              Norma Regulamentar Ativa (Simulador · Matriz · Registro · Auditoria)
            </div>
            <div className="text-sm font-bold text-[#14171A] mt-1">
              {activeDecretoDoc?.titulo}
            </div>
            <div className="text-xs text-stone-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums">
              <span>{activeDecretoDoc?.numeroAno}</span>
              <span aria-hidden="true">·</span>
              <span>Versão {activeDecretoDoc?.dataVersao}</span>
              <span aria-hidden="true">·</span>
              <span>{activeDecretoDoc?.parametros.totalArtigos} artigos</span>
              <span aria-hidden="true">·</span>
              <span>
                {(activeDecretoDoc?.infracoesExtraidas.length ?? 0)} infrações
              </span>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-lg p-4">
            <div className="text-[11px] font-semibold text-stone-500">
              Leis e Normas Ativas no Confronto Normativo ({activeLeiDocs.length})
            </div>
            {activeLeiDocs.length === 0 ? (
              <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                Nenhuma lei literal ativada ainda — utilizando remissões da Lei Municipal nº 2.775/2025 extraídas da minuta. Adicione ou ative uma lei ao lado para confronto literal.
              </p>
            ) : (
              <div className="mt-1.5 space-y-1">
                {activeLeiDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-2 text-xs text-[#14171A]"
                  >
                    <span className="font-semibold truncate">{doc.titulo}</span>
                    <span className="font-mono tabular-nums text-stone-500 shrink-0">
                      {doc.artigos.length} art(s)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Grade Principal: Cadastro (5 cols) + Biblioteca e Inspetor (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Coluna Esquerda: Adicionar Nova Minuta / Decreto / Lei */}
        <aside className="lg:col-span-5 bg-white border border-stone-200 rounded-lg p-5 space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="text-base font-bold text-[#14171A] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#1E3A2F]" aria-hidden="true" />
              <span>Adicionar Minuta, Decreto ou Lei</span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Extração automática de artigos, infrações, prazos, URMs e falhas de redação.
            </p>
          </div>

          <form onSubmit={handleSaveNewDoc} className="space-y-3.5">
            {/* Upload de Arquivo PDF / TXT / MD */}
            <div>
              <label className="flex flex-col items-center justify-center gap-1.5 p-4 border border-dashed border-stone-300 rounded-md bg-stone-50 hover:bg-stone-100/70 hover:border-[#1E3A2F] transition-colors cursor-pointer text-center">
                <Upload className="w-5 h-5 text-[#1E3A2F]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#14171A]">
                  {isExtractingPdf
                    ? 'Extraindo texto do PDF...'
                    : 'Enviar arquivo (.pdf, .txt, .md)'}
                </span>
                <span className="text-[11px] text-stone-500">
                  {origemArquivo
                    ? `Arquivo carregado: ${origemArquivo}${numPaginas ? ` (${numPaginas} págs.)` : ''}`
                    : 'Suporta PDF da nova minuta, decreto publicado ou lei municipal'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain"
                  onChange={handleFileUpload}
                  disabled={isExtractingPdf}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="norma-tipo" className="block text-xs font-medium text-stone-700 mb-1">
                  Tipo de Documento
                </label>
                <select
                  id="norma-tipo"
                  value={tipo}
                  onChange={(e) => {
                    setTipo(e.target.value as NormaTipo);
                    setManualTipoSelected(true);
                  }}
                  className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                >
                  <option value="minuta_decreto">Minuta de Decreto</option>
                  <option value="decreto_vigente">Decreto Vigente</option>
                  <option value="lei">Lei (Municipal / Estadual / Federal)</option>
                  <option value="norma_complementar">Instrução Normativa / Portaria</option>
                </select>
              </div>

              <div>
                <label htmlFor="norma-esfera" className="block text-xs font-medium text-stone-700 mb-1">
                  Esfera
                </label>
                <select
                  id="norma-esfera"
                  value={esfera}
                  onChange={(e) =>
                    setEsfera(e.target.value as 'Municipal' | 'Estadual' | 'Federal')
                  }
                  className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                >
                  <option value="Municipal">Municipal (Camaquã/RS)</option>
                  <option value="Estadual">Estadual (RS)</option>
                  <option value="Federal">Federal (Brasil / MAPA)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="norma-titulo" className="block text-xs font-medium text-stone-700 mb-1">
                Título Identificador
              </label>
              <input
                id="norma-titulo"
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: Minuta Revisada SIM (Dez/2026) ou Lei nº 2.775/2025"
                className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="norma-numero" className="block text-xs font-medium text-stone-700 mb-1">
                  Número / Referência
                </label>
                <input
                  id="norma-numero"
                  type="text"
                  value={numeroAno}
                  onChange={(e) => setNumeroAno(e.target.value)}
                  placeholder="Ex.: Decreto nº ... / Lei nº 2.775"
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                />
              </div>
              <div>
                <label htmlFor="norma-data" className="block text-xs font-medium text-stone-700 mb-1">
                  Data / Versão
                </label>
                <input
                  id="norma-data"
                  type="text"
                  value={dataVersao}
                  onChange={(e) => setDataVersao(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="norma-texto" className="block text-xs font-medium text-stone-700 mb-1">
                Texto Integral da Norma (ou revisão extraída do PDF)
              </label>
              <textarea
                id="norma-texto"
                rows={7}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Cole aqui o texto integral com Art. 1º, Art. 2º... ou envie o PDF acima."
                className="w-full p-2.5 text-xs font-serif border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
              />
            </div>

            {draftPreview && (
              <div className="p-3 rounded-md bg-stone-50 border border-stone-200 text-xs space-y-1">
                <div className="font-semibold text-[#14171A]">Pré-análise Automática</div>
                <div className="text-stone-700 font-mono tabular-nums">
                  {draftPreview.artigos.length} artigo(s) ·{' '}
                  {draftPreview.infracoesExtraidas.length} infração(ões) ·{' '}
                  {draftPreview.auditoriaExtraida.length} alerta(s) de redação
                </div>
                {(tipo === 'minuta_decreto' || tipo === 'decreto_vigente') && (
                  <div className="text-[11px] text-stone-600 font-mono tabular-nums">
                    Parâmetros: Pequeno porte ≤ {draftPreview.parametros.tetoPequenoPorteM2} m² ·
                    Microqueijaria ≤ {draftPreview.parametros.tetoMicroqueijariaLitros} L/dia ·
                    Multas {draftPreview.parametros.valorMinUrm}–{draftPreview.parametros.valorMaxUrm} URMs
                  </div>
                )}
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={activateOnSave}
                onChange={(e) => setActivateOnSave(e.target.checked)}
                className="rounded border-stone-300 accent-[#1E3A2F]"
              />
              <span>
                {tipo === 'minuta_decreto' || tipo === 'decreto_vigente'
                  ? 'Ativar imediatamente no Simulador, Matriz Penal e Auditoria'
                  : 'Ativar imediatamente no Confronto Normativo'}
              </span>
            </label>

            {uploadError && (
              <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-900">
                {uploadError}
              </div>
            )}
            {saveFeedback && (
              <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                <div className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{saveFeedback.message}</span>
                </div>
                {(saveFeedback.savedTipo === 'minuta_decreto' ||
                  saveFeedback.savedTipo === 'decreto_vigente') && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('auditoria')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1E3A2F] rounded hover:bg-[#162C23] cursor-pointer"
                  >
                    <span>Ver Auditoria da Minuta Atualizada</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isExtractingPdf || !rawText.trim()}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Salvar Norma no Acervo
            </button>
          </form>
        </aside>

        {/* Coluna Direita: Lista de Normas + Inspetor Completo */}
        <div className="lg:col-span-7 space-y-5">
          {/* Filtro e Lista de Documentos */}
          <section className="bg-white border border-stone-200 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-stone-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#14171A] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#1E3A2F]" aria-hidden="true" />
                  <span>Documentos Cadastrados ({allDocs.length})</span>
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search
                    className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={librarySearch}
                    onChange={(e) => setLibrarySearch(e.target.value)}
                    placeholder="Buscar documento..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-md overflow-x-auto">
                {(
                  [
                    { id: 'todos', label: 'Todos' },
                    { id: 'minuta_decreto', label: 'Minutas' },
                    { id: 'decreto_vigente', label: 'Decretos' },
                    { id: 'lei', label: 'Leis' },
                    { id: 'norma_complementar', label: 'INs / Portarias' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTypeFilter(t.id)}
                    className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                      typeFilter === t.id
                        ? 'bg-white text-[#14171A] shadow-xs'
                        : 'text-stone-600 hover:text-[#14171A]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-stone-200">
              {filteredDocs.map((doc) => {
                const isRegulatory =
                  doc.tipo === 'minuta_decreto' || doc.tipo === 'decreto_vigente';
                const isActiveMain = isRegulatory && doc.id === activeDecretoId;
                const isActiveLei = !isRegulatory && activeLeiIds.includes(doc.id);
                const isSelected = selectedDoc?.id === doc.id;

                return (
                  <div
                    key={doc.id}
                    className={`p-4 transition-colors ${
                      isSelected ? 'bg-[#1E3A2F]/[0.04]' : 'hover:bg-stone-50/70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedDocId(doc.id)}
                        className="text-left min-w-0 flex-1 space-y-1 cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                          <span className="font-semibold text-[#1E3A2F]">
                            {NORMA_TIPO_LABELS[doc.tipo]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.esfera}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{doc.dataVersao}</span>
                          {(isActiveMain || isActiveLei) && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-emerald-800">
                                {isActiveMain ? 'Ativa no Sistema' : 'Ativa no Confronto'}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-sm font-bold text-[#14171A]">{doc.titulo}</div>
                        <div className="text-xs text-stone-600 font-mono tabular-nums">
                          {doc.numeroAno} · {doc.parametros.totalArtigos} art(s)
                          {doc.infracoesExtraidas.length > 0
                            ? ` · ${doc.infracoesExtraidas.length} infrações`
                            : ''}
                          {doc.auditoriaExtraida.length > 0
                            ? ` · ${doc.auditoriaExtraida.length} alertas de redação`
                            : ''}
                        </div>
                        {doc.notasResumo && (
                          <p className="text-xs text-stone-600 pt-0.5 leading-relaxed">
                            {doc.notasResumo}
                          </p>
                        )}
                      </button>

                      <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0">
                        {isRegulatory ? (
                          <button
                            type="button"
                            onClick={() => onSelectActiveDecreto(doc.id)}
                            disabled={isActiveMain}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border whitespace-nowrap cursor-pointer ${
                              isActiveMain
                                ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                                : 'bg-white text-[#1E3A2F] border-[#1E3A2F]/40 hover:bg-[#1E3A2F] hover:text-white'
                            }`}
                          >
                            {isActiveMain && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            <span>{isActiveMain ? 'Norma Base Ativa' : 'Usar no Sistema'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleActiveLei(doc.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border whitespace-nowrap cursor-pointer ${
                              isActiveLei
                                ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                                : 'bg-white text-[#1E3A2F] border-[#1E3A2F]/40 hover:bg-[#1E3A2F] hover:text-white'
                            }`}
                          >
                            {isActiveLei && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            <span>
                              {isActiveLei ? 'No Confronto' : 'Usar no Confronto'}
                            </span>
                          </button>
                        )}

                        {!doc.builtIn && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#1E3A2F] bg-white border border-stone-300 rounded hover:border-[#1E3A2F] cursor-pointer">
                              <Upload className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {updatingDocId === doc.id ? 'Atualizando...' : 'Atualizar Arquivo'}
                              </span>
                              <input
                                type="file"
                                accept=".pdf,.txt,.md,application/pdf,text/plain"
                                onChange={(e) => handleReplaceExistingDocFile(doc, e)}
                                disabled={updatingDocId === doc.id}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteDoc(doc.id);
                                if (selectedDoc?.id === doc.id) {
                                  setSelectedDocId(allDocs[0].id);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Remover</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Atalhos diretos para todas as funcionalidades atuais usando este documento */}
                    <div className="mt-3 pt-2.5 border-t border-stone-100 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-stone-500">Abrir com esta norma:</span>
                      <button
                        type="button"
                        onClick={() => openFeatureWithDoc(doc, 'simulador')}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-stone-700 bg-white border border-stone-200 rounded hover:border-[#1E3A2F] hover:text-[#1E3A2F] cursor-pointer"
                      >
                        <span>Simulador</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                      {isRegulatory && (
                        <>
                          <button
                            type="button"
                            onClick={() => openFeatureWithDoc(doc, 'infracoes')}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-stone-700 bg-white border border-stone-200 rounded hover:border-[#1E3A2F] hover:text-[#1E3A2F] cursor-pointer"
                          >
                            <span>Matriz Penal</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openFeatureWithDoc(doc, 'registro')}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-stone-700 bg-white border border-stone-200 rounded hover:border-[#1E3A2F] hover:text-[#1E3A2F] cursor-pointer"
                          >
                            <span>Registro e Carimbos</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openFeatureWithDoc(doc, 'auditoria')}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-stone-700 bg-white border border-stone-200 rounded hover:border-[#1E3A2F] hover:text-[#1E3A2F] cursor-pointer"
                          >
                            <span>Auditoria da Minuta</span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDocId(doc.id);
                          setInspectorTab('artigos');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-stone-700 bg-stone-50 border border-stone-200 rounded hover:border-[#1E3A2F] cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3" aria-hidden="true" />
                        <span>Inspecionar Conteúdo</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Inspetor Analítico do Documento Selecionado */}
          {selectedDoc && (
            <section className="bg-white border border-stone-200 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-stone-500">
                    Inspetor Normativo · {NORMA_TIPO_LABELS[selectedDoc.tipo]}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#14171A] truncate">
                    {selectedDoc.titulo}
                  </h3>
                </div>

                {selectedDoc.pdfUrl && !selectedDoc.textoIntegral && (
                  <button
                    type="button"
                    onClick={() => handleLoadBuiltinPdfText(selectedDoc)}
                    disabled={isLoadingBuiltinPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded-md hover:bg-[#1E3A2F] hover:text-white transition-colors shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isLoadingBuiltinPdf
                        ? 'Lendo PDF...'
                        : 'Carregar Texto Integral do PDF'}
                    </span>
                  </button>
                )}
              </div>

              {/* Abas do Inspetor */}
              <div className="flex items-center gap-1 px-4 pt-3 bg-stone-50 border-b border-stone-200 overflow-x-auto">
                {(
                  [
                    {
                      id: 'artigos',
                      label: `Artigos (${selectedDoc.artigos.length})`,
                    },
                    {
                      id: 'infracoes',
                      label: `Infrações (${selectedDoc.infracoesExtraidas.length})`,
                    },
                    {
                      id: 'auditoria',
                      label: `Auditoria (${selectedDoc.auditoriaExtraida.length})`,
                    },
                    {
                      id: 'comparador',
                      label: 'Comparar Versões',
                    },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInspectorTab(t.id)}
                    className={`px-3.5 py-2 text-xs font-semibold border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                      inspectorTab === t.id
                        ? 'border-[#1E3A2F] text-[#14171A] bg-white rounded-t-md'
                        : 'border-transparent text-stone-500 hover:text-[#14171A]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {/* ABA 1: Artigos */}
                {inspectorTab === 'artigos' && (
                  <div className="space-y-4">
                    {selectedDoc.artigos.length === 0 ? (
                      <div className="p-6 bg-stone-50 border border-stone-200 rounded-md text-center space-y-3">
                        <p className="text-xs text-stone-700 leading-relaxed max-w-md mx-auto">
                          O índice resumido deste PDF está pronto para simulação. Para ler artigo por artigo ou comparar com outra minuta, carregue o texto integral do arquivo PDF.
                        </p>
                        {selectedDoc.pdfUrl && (
                          <button
                            type="button"
                            onClick={() => handleLoadBuiltinPdfText(selectedDoc)}
                            disabled={isLoadingBuiltinPdf}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {isLoadingBuiltinPdf
                                ? 'Extraindo páginas do PDF...'
                                : 'Extrair e Ler Artigos do PDF'}
                            </span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <div className="relative flex-1">
                            <Search
                              className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2"
                              aria-hidden="true"
                            />
                            <input
                              type="text"
                              value={articleSearch}
                              onChange={(e) => setArticleSearch(e.target.value)}
                              placeholder="Pesquisar artigo ou termo no texto literal..."
                              className="w-full pl-8 pr-3 py-1.5 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
                            />
                          </div>
                          <span className="text-xs font-mono tabular-nums text-stone-500 shrink-0">
                            {filteredArticles.length} / {selectedDoc.artigos.length}
                          </span>
                        </div>

                        <div className="max-h-[440px] overflow-y-auto divide-y divide-stone-200 border border-stone-200 rounded-md">
                          {filteredArticles.map((art, idx) => (
                            <div key={`${art.numero}-${idx}`} className="p-3.5 space-y-1">
                              <div className="text-xs font-mono font-bold text-[#1E3A2F]">
                                {art.rotulo}
                              </div>
                              <p className="text-xs text-stone-800 whitespace-pre-line leading-relaxed font-serif">
                                {art.textoLiteral}
                              </p>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* ABA 2: Infrações e Parâmetros Extraídos */}
                {inspectorTab === 'infracoes' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded">
                        <div className="text-[11px] text-stone-500">Pequeno Porte</div>
                        <div className="font-mono tabular-nums font-bold text-[#14171A] mt-0.5">
                          ≤ {selectedDoc.parametros.tetoPequenoPorteM2} m²
                        </div>
                      </div>
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded">
                        <div className="text-[11px] text-stone-500">Microqueijaria</div>
                        <div className="font-mono tabular-nums font-bold text-[#14171A] mt-0.5">
                          ≤ {selectedDoc.parametros.tetoMicroqueijariaLitros} L/dia
                        </div>
                      </div>
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded">
                        <div className="text-[11px] text-stone-500">Defesa / Contraprova</div>
                        <div className="font-mono tabular-nums font-bold text-[#14171A] mt-0.5">
                          {selectedDoc.parametros.prazoDefesaDiasUteis}d · {selectedDoc.parametros.prazoContraprovaHoras}h
                        </div>
                      </div>
                      <div className="p-3 bg-stone-50 border border-stone-200 rounded">
                        <div className="text-[11px] text-stone-500">Multas (URMs)</div>
                        <div className="font-mono tabular-nums font-bold text-[#14171A] mt-0.5">
                          {selectedDoc.parametros.valorMinUrm} a {selectedDoc.parametros.valorMaxUrm}
                        </div>
                      </div>
                    </div>

                    {selectedDoc.infracoesExtraidas.length === 0 ? (
                      <p className="text-xs text-stone-600 p-4 bg-stone-50 border border-stone-200 rounded">
                        Este documento não possui rol tipificado de infrações sanitárias com incisos romanos extraídos (ex.: lei geral de princípios ou texto sem incisos sancionadores).
                      </p>
                    ) : (
                      <div className="max-h-[380px] overflow-y-auto divide-y divide-stone-200 border border-stone-200 rounded-md">
                        {selectedDoc.infracoesExtraidas.map((inf) => (
                          <div key={inf.inciso} className="p-3 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono font-bold text-[#14171A]">
                                Inciso {inf.inciso} · {GRAVIDADE_LABELS[inf.gravidade]}
                              </span>
                              <span className="font-mono tabular-nums text-stone-500">
                                {inf.urmMin}–{inf.urmMax} URMs
                              </span>
                            </div>
                            <p className="text-xs text-stone-700 leading-relaxed">{inf.descricao}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ABA 3: Auditoria de Redação */}
                {inspectorTab === 'auditoria' && (
                  <div className="space-y-3">
                    {selectedDoc.auditoriaExtraida.length === 0 ? (
                      <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-md text-xs text-emerald-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          Nenhuma inconsistência automática (artigos duplicados, remissões circulares ou erros estruturais) detectada neste documento.
                        </span>
                      </div>
                    ) : (
                      selectedDoc.auditoriaExtraida.map((a) => (
                        <div
                          key={a.id}
                          className="p-3.5 border border-stone-200 rounded-md space-y-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            {a.severidade === 'alta' ? (
                              <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                            )}
                            <span className="font-mono font-bold text-[#14171A]">{a.dispositivo}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-stone-700">{a.titulo}</span>
                          </div>
                          <p className="text-stone-700 leading-relaxed">{a.problemaIdentificado}</p>
                          <p className="text-[#1E3A2F] font-medium leading-relaxed">
                            Sugestão: {a.sugestaoRedacao}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ABA 4: Comparador de Versões (Diff) */}
                {inspectorTab === 'comparador' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-stone-50 border border-stone-200 rounded-md p-3.5 text-xs">
                      <GitCompare className="w-4 h-4 text-[#1E3A2F] shrink-0" aria-hidden="true" />
                      <div className="flex-1 flex flex-wrap items-center gap-2">
                        <span className="font-medium text-stone-600">Comparar</span>
                        <strong className="text-[#14171A]">{selectedDoc.titulo}</strong>
                        <span className="font-medium text-stone-600">contra:</span>
                        <select
                          aria-label="Documento base para comparação"
                          value={compareBaseId}
                          onChange={(e) => setCompareBaseId(e.target.value)}
                          className="px-2.5 py-1 text-xs border border-stone-300 rounded bg-white max-w-xs"
                        >
                          {allDocs
                            .filter((d) => d.id !== selectedDoc.id)
                            .map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.titulo}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    {compareDoc && (selectedDoc.artigos.length === 0 || compareDoc.artigos.length === 0) ? (
                      <div className="p-5 bg-stone-50 border border-stone-200 rounded-md space-y-3 text-xs text-stone-700">
                        <p>
                          Para comparar artigo por artigo, ambos os documentos precisam estar com o texto integral extraído.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedDoc.artigos.length === 0 && selectedDoc.pdfUrl && (
                            <button
                              type="button"
                              onClick={() => handleLoadBuiltinPdfText(selectedDoc)}
                              disabled={isLoadingBuiltinPdf}
                              className="px-3 py-1.5 font-semibold text-white bg-[#1E3A2F] rounded hover:bg-[#162C23] cursor-pointer"
                            >
                              Extrair {selectedDoc.titulo}
                            </button>
                          )}
                          {compareDoc.artigos.length === 0 && compareDoc.pdfUrl && (
                            <button
                              type="button"
                              onClick={() => handleLoadBuiltinPdfText(compareDoc)}
                              disabled={isLoadingBuiltinPdf}
                              className="px-3 py-1.5 font-semibold text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded hover:bg-[#1E3A2F] hover:text-white cursor-pointer"
                            >
                              Extrair {compareDoc.titulo}
                            </button>
                          )}
                        </div>
                      </div>
                    ) : diffResult ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums bg-stone-50 border border-stone-200 rounded px-3.5 py-2">
                          <span>Alterados: {diffResult.totalAlterados}</span>
                          <span>Adicionados: {diffResult.totalAdicionados}</span>
                          <span>Removidos: {diffResult.totalRemovidos}</span>
                        </div>

                        {diffResult.entries.length === 0 ? (
                          <p className="text-xs text-emerald-800 p-4 bg-emerald-50/50 border border-emerald-200 rounded">
                            Não há diferenças textuais nos artigos numerados entre estas duas versões.
                          </p>
                        ) : (
                          <div className="max-h-[420px] overflow-y-auto space-y-3">
                            {diffResult.entries.map((entry) => (
                              <div
                                key={`${entry.status}-${entry.numero}`}
                                className="border border-stone-200 rounded-md overflow-hidden text-xs"
                              >
                                <div className="px-3.5 py-2 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
                                  <span className="font-mono font-bold text-[#14171A]">
                                    {entry.rotulo}
                                  </span>
                                  <span
                                    className={`font-semibold uppercase text-[11px] ${
                                      entry.status === 'adicionado'
                                        ? 'text-emerald-800'
                                        : entry.status === 'removido'
                                        ? 'text-red-700'
                                        : 'text-amber-800'
                                    }`}
                                  >
                                    {entry.status}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone-200">
                                  <div className="p-3 bg-stone-50/40 space-y-1">
                                    <div className="text-[11px] font-semibold text-stone-500">
                                      {compareDoc?.titulo}
                                    </div>
                                    <p className="text-stone-700 font-serif leading-relaxed whitespace-pre-line">
                                      {entry.textoAnterior || '— Dispositivo inexistente nesta versão —'}
                                    </p>
                                  </div>
                                  <div className="p-3 bg-white space-y-1">
                                    <div className="text-[11px] font-semibold text-[#1E3A2F]">
                                      {selectedDoc.titulo}
                                    </div>
                                    <p className="text-[#14171A] font-serif leading-relaxed whitespace-pre-line">
                                      {entry.textoNovo || '— Dispositivo removido nesta versão —'}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500">
                        Selecione outro documento acima para comparar alterações.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
