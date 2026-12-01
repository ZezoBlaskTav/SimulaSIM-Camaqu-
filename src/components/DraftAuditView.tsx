import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  Upload,
} from 'lucide-react';
import { AUDITORIA_MINUTA, AuditoriaMinutaItem } from '../data/decretoData';
import {
  NormaDocumento,
  evaluateBaselineChecklist,
  inferMetadataFromTextAndName,
  parseNormativeDocument,
} from '../data/normativeRepository';
import { extractTextFromPdfFile } from '../utils/pdfTextExtractor';

interface DraftAuditViewProps {
  auditoriaItems?: AuditoriaMinutaItem[];
  documentoTitulo?: string;
  totalArtigos?: number;
  activeDoc?: NormaDocumento;
  regulatoryDocs?: NormaDocumento[];
  onSelectActiveDecreto?: (id: string) => void;
  onAddAndActivateDoc?: (doc: NormaDocumento) => { ok: boolean; error?: string };
  onOpenAcervoTab?: () => void;
}

const SEVERITY_LABEL: Record<'alta' | 'media' | 'baixa', string> = {
  alta: 'Risco Jurídico Alto (Nulidade / Remissão Penal)',
  media: 'Inconsistência Redacional Média',
  baixa: 'Ajuste Gráfico / Diagramação',
};

export function DraftAuditView({
  auditoriaItems,
  documentoTitulo = 'Minuta do Decreto SIM Camaquã (Revisão 01/12/2026)',
  totalArtigos = 152,
  activeDoc,
  regulatoryDocs = [],
  onSelectActiveDecreto,
  onAddAndActivateDoc,
  onOpenAcervoTab,
}: DraftAuditViewProps) {
  const [filter, setFilter] = useState<'todas' | 'alta' | 'media' | 'baixa'>('todas');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const sourceItems = auditoriaItems ?? AUDITORIA_MINUTA;
  const items = sourceItems.filter((item) =>
    filter === 'todas' ? true : item.severidade === filter
  );

  const countAlta = sourceItems.filter((i) => i.severidade === 'alta').length;
  const countMedia = sourceItems.filter((i) => i.severidade === 'media').length;
  const countBaixa = sourceItems.filter((i) => i.severidade === 'baixa').length;

  const baselineChecklist = activeDoc ? evaluateBaselineChecklist(activeDoc) : [];
  const resolvedCount = baselineChecklist.filter((c) => c.resolvido).length;

  const copyFix = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleQuickUploadMinuta = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onAddAndActivateDoc) return;

    setIsUploading(true);
    setUploadMsg(null);
    try {
      let text = '';
      let numPages: number | undefined;
      if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
        const res = await extractTextFromPdfFile(file);
        text = res.text;
        numPages = res.numPages;
      } else {
        text = await file.text();
      }
      if (!text.trim()) {
        setUploadMsg({
          type: 'err',
          text: 'Não foi possível extrair texto legível deste arquivo.',
        });
        return;
      }

      const inferred = inferMetadataFromTextAndName(text, file.name);
      const parsed = parseNormativeDocument(text, {
        titulo: inferred.titulo || file.name,
        tipo:
          inferred.tipo === 'decreto_vigente' || inferred.tipo === 'minuta_decreto'
            ? inferred.tipo
            : 'minuta_decreto',
        numeroAno: inferred.numeroAno || 'Minuta Revisada',
        dataVersao: new Date().toLocaleDateString('pt-BR'),
        esfera: 'Municipal',
        origemArquivo: file.name,
        numPaginas: numPages,
      });

      const saveRes = onAddAndActivateDoc(parsed);
      if (!saveRes.ok && saveRes.error) {
        setUploadMsg({ type: 'err', text: saveRes.error });
      } else {
        setUploadMsg({
          type: 'ok',
          text: `Auditoria atualizada para "${parsed.titulo}" (${parsed.artigos.length} artigos · ${parsed.auditoriaExtraida.length} pendência(s) encontrada(s)).`,
        });
      }
    } catch (err) {
      setUploadMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao ler o arquivo selecionado.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const downloadAuditMemo = () => {
    const lines = [
      `# Nota Técnica de Auditoria Legislativa — ${documentoTitulo}`,
      'Regulamentação da Lei Municipal nº 2.775/2025 · Revisão de remissões e numeração',
      '',
      ...(sourceItems.length === 0
        ? ['Nenhuma inconsistência automática pendente detectada nesta versão da minuta.']
        : sourceItems.flatMap((a, i) => [
            `## ${i + 1}. ${a.dispositivo} (${a.pagina}) — ${SEVERITY_LABEL[a.severidade]}`,
            `**Título:** ${a.titulo}`,
            `**Texto Atual:** ${a.textoAtual}`,
            `**Problema Identificado:** ${a.problemaIdentificado}`,
            `**Sugestão de Redação:** ${a.sugestaoRedacao}`,
            '',
          ])),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria-tecnica-minuta-decreto-sim.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Documento ativo: {documentoTitulo} · Apoio à Técnica Legislativa (Art. 9º § 2º II)
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14171A] mt-1 text-balance">
            Auditoria de Consistência e Técnica Legislativa
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {onAddAndActivateDoc && (
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isUploading ? 'Processando Minuta...' : 'Enviar Minuta Revisada (.PDF/.TXT)'}</span>
              <input
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                onChange={handleQuickUploadMinuta}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
          )}

          <button
            type="button"
            onClick={downloadAuditMemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded-md hover:bg-[#1E3A2F] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Baixar Nota Técnica (.MD)</span>
          </button>
        </div>
      </div>

      {/* Seletor da versão auditada */}
      {(regulatoryDocs.length > 0 || onOpenAcervoTab) && (
        <div className="bg-white border border-stone-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
            <label
              htmlFor="audit-doc-select"
              className="text-xs font-semibold text-stone-700 whitespace-nowrap"
            >
              Versão auditada:
            </label>
            <select
              id="audit-doc-select"
              value={activeDoc?.id ?? ''}
              onChange={(e) => onSelectActiveDecreto?.(e.target.value)}
              className="flex-1 min-w-0 max-w-xl px-3 py-1.5 text-xs font-medium text-[#14171A] border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
            >
              {regulatoryDocs.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.titulo} ({doc.dataVersao} · {doc.auditoriaExtraida.length} pendência(s))
                </option>
              ))}
            </select>
          </div>

          {onOpenAcervoTab && (
            <button
              type="button"
              onClick={onOpenAcervoTab}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A2F] hover:underline self-start md:self-auto whitespace-nowrap cursor-pointer"
            >
              <span>Gerenciar versões no Acervo Normativo</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {uploadMsg && (
        <div
          className={`p-3.5 rounded-lg border text-xs flex items-center gap-2 ${
            uploadMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {uploadMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{uploadMsg.text}</span>
        </div>
      )}

      {/* Resumo e Filtro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-stone-200 rounded-lg p-4">
        <div className="text-xs text-stone-700 leading-relaxed max-w-2xl">
          Durante o mapeamento normativo dos{' '}
          <strong className="font-mono tabular-nums text-[#14171A]">{totalArtigos} artigos</strong>{' '}
          do texto selecionado, foram identificadas{' '}
          <strong className="font-mono tabular-nums text-[#14171A]">
            {sourceItems.length} inconsistência(s) formal(is)
          </strong>{' '}
          (remissões cruzadas, duplicidades ou ajustes de diagramação). Corrigi-las antes da publicação evita arguições de nulidade em processos administrativos sancionadores.
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-md shrink-0">
          {(
            [
              { id: 'todas', label: `Todas (${sourceItems.length})` },
              { id: 'alta', label: `Risco Alto (${countAlta})` },
              { id: 'media', label: `Média (${countMedia})` },
              { id: 'baixa', label: `Gráfica (${countBaixa})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#14171A] shadow-xs'
                  : 'text-stone-600 hover:text-[#14171A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist de Pontos Críticos Verificados nesta Versão */}
      {baselineChecklist.length > 0 && (
        <section className="bg-white border border-stone-200 rounded-lg p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
            <h2 className="text-sm font-bold text-[#14171A] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#1E3A2F]" aria-hidden="true" />
              <span>Painel de Verificação das Correções na Versão Ativa</span>
            </h2>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#1E3A2F]">
              {resolvedCount} / {baselineChecklist.length} pontos sem pendência
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {baselineChecklist.map((chk) => (
              <div
                key={chk.id}
                className={`p-2.5 rounded border flex items-start gap-2 ${
                  chk.resolvido
                    ? 'bg-emerald-50/40 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50/40 border-amber-200 text-stone-800'
                }`}
              >
                {chk.resolvido ? (
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-mono font-semibold text-[11px]">
                    {chk.dispositivo} · {chk.resolvido ? 'Corrigido / Sem falha' : 'Pendente'}
                  </div>
                  <div className="text-stone-700 leading-snug">{chk.titulo}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {items.length === 0 && (
        <div className="bg-white border border-emerald-200 rounded-lg p-6 text-xs text-emerald-900 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {sourceItems.length === 0
              ? 'Nenhuma inconsistência automática detectada nesta versão da minuta!'
              : 'Nenhum achado nesta categoria de severidade para o documento selecionado.'}
          </span>
        </div>
      )}

      {/* Lista de Achados */}
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="bg-white border border-stone-200 rounded-lg p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 ${
                    item.severidade === 'alta'
                      ? 'text-red-700'
                      : item.severidade === 'media'
                      ? 'text-amber-700'
                      : 'text-stone-500'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-mono font-bold text-[#14171A]">{item.dispositivo}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-stone-500">{item.pagina}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold ${
                    item.severidade === 'alta'
                      ? 'text-red-700'
                      : item.severidade === 'media'
                      ? 'text-amber-800'
                      : 'text-stone-600'
                  }`}
                >
                  {SEVERITY_LABEL[item.severidade]}
                </span>
              </div>

              <button
                type="button"
                onClick={() => copyFix(item.id, item.sugestaoRedacao)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-stone-700 bg-stone-50 border border-stone-200 rounded hover:bg-stone-100 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Sugestão Copiada</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar Sugestão</span>
                  </>
                )}
              </button>
            </div>

            <h2 className="text-base font-bold text-[#14171A]">{item.titulo}</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
                <div className="font-semibold text-stone-600">Texto Atual na Minuta</div>
                <p className="font-serif italic text-stone-800 leading-relaxed">
                  “{item.textoAtual}”
                </p>
              </div>

              <div className="p-3.5 rounded-md bg-emerald-50/50 border border-emerald-200 space-y-1.5">
                <div className="font-semibold text-[#1E3A2F]">Sugestão de Ajuste Redacional</div>
                <p className="text-stone-800 leading-relaxed">{item.sugestaoRedacao}</p>
              </div>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              <strong className="text-[#14171A]">Impacto Jurídico/Operacional: </strong>
              {item.problemaIdentificado}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
