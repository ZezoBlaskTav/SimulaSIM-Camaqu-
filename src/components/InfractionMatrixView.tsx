import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  GRAVIDADE_FAIXAS,
  GRAVIDADE_LABELS,
  Gravidade,
  INFRACOES_ART_129,
  InfracaoDecreto,
  TemaInfracao,
} from '../data/decretoData';

interface InfractionMatrixViewProps {
  valorUrmReais: number;
  onChangeValorUrm: (urm: number) => void;
  onSimulateInfraction: (inf: InfracaoDecreto) => void;
  infracoesCatalogo?: InfracaoDecreto[];
  faixasUrm?: Record<Gravidade, { min: number; max: number; incisos: string }>;
  documentoTitulo?: string;
}

const TEMAS: Array<'Todos' | TemaInfracao> = [
  'Todos',
  'Registro e Alterações',
  'Autocontrole e Higiene',
  'Rotulagem e Embalagem',
  'Análises Laboratoriais',
  'Abate e Bem-Estar',
  'Trânsito e Procedência',
  'Fraude, Risco e Fiscalização',
];

const GRAVIDADES: Array<'todas' | Gravidade> = ['todas', 'leve', 'moderada', 'grave', 'gravissima'];

export function InfractionMatrixView({
  valorUrmReais,
  onChangeValorUrm,
  onSimulateInfraction,
  infracoesCatalogo,
  faixasUrm,
  documentoTitulo = 'Minuta do Decreto SIM Camaquã (Revisão 01/12/2026)',
}: InfractionMatrixViewProps) {
  const [search, setSearch] = useState('');
  const [gravidadeFilter, setGravidadeFilter] = useState<'todas' | Gravidade>('todas');
  const [temaFilter, setTemaFilter] = useState<'Todos' | TemaInfracao>('Todos');

  const catalogo =
    infracoesCatalogo && infracoesCatalogo.length > 0
      ? infracoesCatalogo
      : INFRACOES_ART_129;
  const faixas = faixasUrm ?? GRAVIDADE_FAIXAS;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalogo.filter((inf) => {
      if (gravidadeFilter !== 'todas' && inf.gravidade !== gravidadeFilter) return false;
      if (temaFilter !== 'Todos' && inf.tema !== temaFilter) return false;
      if (!q) return true;
      return (
        inf.inciso.toLowerCase().includes(q) ||
        inf.descricao.toLowerCase().includes(q) ||
        inf.observacaoJuridica.toLowerCase().includes(q) ||
        inf.artigosRelacionados.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [catalogo, search, gravidadeFilter, temaFilter]);

  const formatBRL = (urm: number) =>
    (urm * valorUrmReais).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Norma ativa: {documentoTitulo} · Teto da Lei nº 2.775/2025 ({faixas.leve.min} a {faixas.gravissima.max} URMs)
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14171A] mt-1 text-balance">
            Matriz Completa de Infrações e Dosimetria ({catalogo.length} Incisos)
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="urm-matrix" className="text-xs font-medium text-stone-600 whitespace-nowrap">
            Valor da URM (R$):
          </label>
          <input
            id="urm-matrix"
            type="number"
            step="0.10"
            min={1}
            value={valorUrmReais}
            onChange={(e) => onChangeValorUrm(Number(e.target.value) || 0)}
            className="w-24 px-2.5 py-1.5 text-sm font-mono tabular-nums border border-stone-300 rounded-md bg-white"
          />
        </div>
      </div>

      {/* Resumo das 4 Faixas Legais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {(['leve', 'moderada', 'grave', 'gravissima'] as Gravidade[]).map((g) => {
          const faixa = faixas[g];
          const count = catalogo.filter((i) => i.gravidade === g).length;
          return (
            <div key={g} className="bg-white border border-stone-200 rounded-lg p-4">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{faixa.incisos}</span>
                <span className="font-mono tabular-nums">{count} tipos</span>
              </div>
              <div className="text-base font-bold text-[#14171A] mt-1">{GRAVIDADE_LABELS[g]}</div>
              <div className="text-sm font-mono tabular-nums font-semibold text-[#1E3A2F] mt-1">
                {faixa.min} a {faixa.max} URMs
              </div>
              <div className="text-xs font-mono tabular-nums text-stone-500 mt-0.5">
                {formatBRL(faixa.min)} a {formatBRL(faixa.max)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filtros e Busca */}
      <div className="bg-white border border-stone-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por inciso, palavra-chave ou artigo (ex.: rótulo, Art. 98, água)..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-stone-300 rounded-md bg-white focus:outline-none focus:border-[#1E3A2F]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-md overflow-x-auto">
            {GRAVIDADES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGravidadeFilter(g)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  gravidadeFilter === g
                    ? 'bg-white text-[#14171A] shadow-xs'
                    : 'text-stone-600 hover:text-[#14171A]'
                }`}
              >
                {g === 'todas' ? 'Todas' : GRAVIDADE_LABELS[g]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-100">
          <span className="text-xs font-medium text-stone-500 mr-1">Tema:</span>
          {TEMAS.map((tema) => (
            <button
              key={tema}
              type="button"
              onClick={() => setTemaFilter(tema)}
              className={`px-2.5 py-1 text-xs rounded border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                temaFilter === tema
                  ? 'bg-[#1E3A2F] text-white border-[#1E3A2F]'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
              }`}
            >
              {tema}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela de Infrações */}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between text-xs text-stone-500">
          <span>Exibindo {filtered.length} de {catalogo.length} infrações</span>
          <span>Redução SUSAF-RS até 50% (Art. 132 § 3º) · Dobra na reincidência até {faixas.gravissima.max} URMs</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-stone-800">
              Nenhuma infração encontrada para os filtros selecionados.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setGravidadeFilter('todas');
                setTemaFilter('Todos');
              }}
              className="text-xs font-semibold text-[#1E3A2F] underline underline-offset-2 cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone-200">
            {filtered.map((inf) => (
              <div key={inf.inciso} className="p-4 hover:bg-stone-50/70 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span className="font-mono font-bold text-[#14171A]">
                        Inciso {inf.inciso}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          inf.gravidade === 'gravissima'
                            ? 'text-red-700'
                            : inf.gravidade === 'grave'
                            ? 'text-amber-800'
                            : inf.gravidade === 'moderada'
                            ? 'text-stone-800'
                            : 'text-emerald-800'
                        }`}
                      >
                        {GRAVIDADE_LABELS[inf.gravidade]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{inf.tema}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{inf.artigosRelacionados.join(', ')}</span>
                    </div>

                    <p className="text-sm text-[#14171A] leading-relaxed">{inf.descricao}</p>
                    <p className="text-xs text-stone-600 leading-relaxed">{inf.observacaoJuridica}</p>
                  </div>

                  <div className="lg:w-64 shrink-0 flex lg:flex-col items-start lg:items-end justify-between gap-2 border-t lg:border-t-0 pt-3 lg:pt-0 border-stone-100">
                    <div className="lg:text-right">
                      <div className="text-sm font-mono tabular-nums font-bold text-[#14171A]">
                        {inf.urmMin}–{inf.urmMax} URMs
                      </div>
                      <div className="text-xs font-mono tabular-nums text-stone-500">
                        {formatBRL(inf.urmMin)} a {formatBRL(inf.urmMax)}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-1">
                        {inf.admiteAdvertencia ? 'Admite advertência · ' : ''}
                        {inf.admiteTacRegraGeral ? 'Elegível a TAC' : 'TAC vedado/restrito'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSimulateInfraction(inf)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3A2F] bg-white border border-[#1E3A2F]/40 rounded-md hover:bg-[#1E3A2F] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Simular Cenário</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
