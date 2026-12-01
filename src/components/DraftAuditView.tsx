import { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Download } from 'lucide-react';
import { AUDITORIA_MINUTA, AuditoriaMinutaItem } from '../data/decretoData';

interface DraftAuditViewProps {
  auditoriaItems?: AuditoriaMinutaItem[];
  documentoTitulo?: string;
  totalArtigos?: number;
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
}: DraftAuditViewProps) {
  const [filter, setFilter] = useState<'todas' | 'alta' | 'media' | 'baixa'>('todas');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sourceItems = auditoriaItems ?? AUDITORIA_MINUTA;
  const items = sourceItems.filter((item) =>
    filter === 'todas' ? true : item.severidade === filter
  );

  const countAlta = sourceItems.filter((i) => i.severidade === 'alta').length;
  const countMedia = sourceItems.filter((i) => i.severidade === 'media').length;
  const countBaixa = sourceItems.filter((i) => i.severidade === 'baixa').length;

  const copyFix = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const downloadAuditMemo = () => {
    const lines = [
      `# Nota Técnica de Auditoria Legislativa — ${documentoTitulo}`,
      'Regulamentação da Lei Municipal nº 2.775/2025 · Revisão de remissões e numeração',
      '',
      ...sourceItems.flatMap((a, i) => [
        `## ${i + 1}. ${a.dispositivo} (${a.pagina}) — ${SEVERITY_LABEL[a.severidade]}`,
        `**Título:** ${a.titulo}`,
        `**Texto Atual:** ${a.textoAtual}`,
        `**Problema Identificado:** ${a.problemaIdentificado}`,
        `**Sugestão de Redação:** ${a.sugestaoRedacao}`,
        '',
      ]),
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

        <button
          type="button"
          onClick={downloadAuditMemo}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded-md hover:bg-[#1E3A2F] hover:text-white transition-colors self-start lg:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Baixar Nota Técnica (.MD)</span>
        </button>
      </div>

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

      {items.length === 0 && (
        <div className="bg-white border border-emerald-200 rounded-lg p-6 text-xs text-emerald-900 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Nenhum achado nesta categoria de severidade para o documento selecionado.</span>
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
