import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { GRAVIDADE_LABELS, SimulationInput } from '../data/decretoData';
import { ComplianceReport } from '../engine/simulatorEngine';

interface LegalImpactPieChartProps {
  input: SimulationInput;
  report: ComplianceReport;
}

export interface ImpactSlice {
  name: string;
  key: 'gravidade' | 'risco' | 'reincidencia' | 'conforme';
  value: number;
  percent: number;
  color: string;
  detalhe: string;
}

const GRAVIDADE_BASE_PONTOS: Record<ComplianceReport['dosimetria']['gravidadeMaxima'], number> = {
  nenhuma: 0,
  leve: 25,
  moderada: 50,
  grave: 75,
  gravissima: 100,
};

export function computeImpactSlices(input: SimulationInput, report: ComplianceReport): {
  slices: ImpactSlice[];
  breakdown: ImpactSlice[];
  isSemImpacto: boolean;
} {
  // 1. Gravidade Infracional (Art. 130)
  const baseGrav = GRAVIDADE_BASE_PONTOS[report.dosimetria.gravidadeMaxima];
  const extraInf = Math.max(0, report.infracoesAcionadas.length - 1) * 10;
  const gravidadePts = report.infracoesAcionadas.length > 0 ? Math.min(100, baseGrav + extraInf) : 0;

  const gravidadeDetalhe =
    report.infracoesAcionadas.length === 0 || report.dosimetria.gravidadeMaxima === 'nenhuma'
      ? 'Nenhuma infração do Art. 129 tipificada.'
      : `${report.infracoesAcionadas.length} inciso(s) acionado(s) · grau máximo ${GRAVIDADE_LABELS[report.dosimetria.gravidadeMaxima]} (${report.dosimetria.faixaAjustadaUrmMin}–${report.dosimetria.faixaAjustadaUrmMax} URMs).`;

  // 2. Risco Sanitário e Medidas Cautelares (Arts. 2º § 1º, 110, 123)
  let riscoPts = 0;
  if (input.riscoIminenteSaude) riscoPts += 45;
  if (report.ritoProcessual.medidasCautelares.length > 0) {
    riscoPts += Math.min(40, report.ritoProcessual.medidasCautelares.length * 15);
  }
  if (input.conduta === 'dolosa_ma_fe') riscoPts += 15;
  if (riscoPts === 0 && report.impactoRegistral.exigenciasEspecificas.length > 0) {
    riscoPts = 15;
  }
  riscoPts = Math.min(100, riscoPts);

  const riscoDetalhe = input.riscoIminenteSaude
    ? `Risco iminente à saúde pública sinalizado · ${report.ritoProcessual.medidasCautelares.length} medida(s) cautelar(es).`
    : report.ritoProcessual.medidasCautelares.length > 0
    ? `${report.ritoProcessual.medidasCautelares.length} medida(s) cautelar(es) aplicável(is) sem risco iminente declarado.`
    : report.impactoRegistral.exigenciasEspecificas.length > 0
    ? 'Pendência registral/operacional sem risco sanitário imediato.'
    : 'Sem risco sanitário ou medida cautelar ativa.';

  // 3. Reincidência e Agravamento (Arts. 130 § 6º, 132 §§ 1º–2º)
  let reincidenciaPts = 0;
  if (input.reincidencia === 'generica_2anos') reincidenciaPts += 50;
  if (input.reincidencia === 'especifica_2anos') reincidenciaPts += 75;
  if (input.reincidencia === 'segunda_consecutiva_analise') reincidenciaPts += 90;
  if (input.tentativaEmbaracoOuArtilugio) reincidenciaPts += 25;
  reincidenciaPts = Math.min(100, reincidenciaPts);

  const reincidenciaDetalhe =
    reincidenciaPts === 0
      ? 'Infrator primário e sem artifício, simulação ou embaraço à ação fiscal.'
      : `${
          input.reincidencia === 'primario'
            ? 'Primário, porém com agravante de artifício/embaraço (Art. 132 § 2º).'
            : input.reincidencia === 'generica_2anos'
            ? 'Reincidência genérica em até 2 anos (Art. 130 § 6º II) — dobra de multa.'
            : input.reincidencia === 'especifica_2anos'
            ? 'Reincidência específica em até 2 anos (Art. 130 § 6º I) — dobra/cassação se gravíssima.'
            : '2ª reincidência consecutiva em análises laboratoriais (Art. 111 § 2º).'
        }${input.tentativaEmbaracoOuArtilugio && input.reincidencia !== 'primario' ? ' Inclui agravamento até 500 URMs.' : ''}`;

  const total = gravidadePts + riscoPts + reincidenciaPts;

  const rawList: Omit<ImpactSlice, 'percent'>[] = [
    {
      key: 'gravidade',
      name: 'Gravidade Infracional',
      value: gravidadePts,
      color: '#1E3A2F',
      detalhe: gravidadeDetalhe,
    },
    {
      key: 'risco',
      name: 'Risco Sanitário e Cautelar',
      value: riscoPts,
      color: '#B45309',
      detalhe: riscoDetalhe,
    },
    {
      key: 'reincidencia',
      name: 'Reincidência e Agravamento',
      value: reincidenciaPts,
      color: '#B91C1C',
      detalhe: reincidenciaDetalhe,
    },
  ];

  const breakdown: ImpactSlice[] = rawList.map((item) => ({
    ...item,
    percent: total > 0 ? Math.round((item.value / total) * 100) : 0,
  }));

  if (total === 0) {
    return {
      isSemImpacto: true,
      breakdown,
      slices: [
        {
          key: 'conforme',
          name: 'Conformidade Preventiva',
          value: 100,
          percent: 100,
          color: '#047857',
          detalhe: 'Nenhuma incidência sancionadora ou risco detectado na simulação.',
        },
      ],
    };
  }

  return {
    isSemImpacto: false,
    breakdown,
    slices: breakdown.filter((b) => b.value > 0),
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ImpactSlice }>;
}

function ImpactTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-white border border-stone-200 rounded-md px-3 py-2 shadow-sm max-w-xs text-xs">
      <div className="font-semibold text-[#14171A]">{item.name}</div>
      <div className="font-mono tabular-nums text-stone-700 mt-0.5">
        Participação: {item.percent}% · Peso relativo: {item.value} pts
      </div>
      <div className="text-[11px] text-stone-500 mt-1 leading-snug">{item.detalhe}</div>
    </div>
  );
}

export function LegalImpactPieChart({ input, report }: LegalImpactPieChartProps) {
  const { slices, breakdown, isSemImpacto } = computeImpactSlices(input, report);

  return (
    <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-[#14171A]">
            Distribuição do Impacto Jurídico (Risco, Gravidade e Reincidência)
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Proporção relativa dos três vetores de dosimetria previstos nos Arts. 123, 130 e 132 da Minuta.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-stone-500 shrink-0">
          {isSemImpacto ? 'Sem impacto sancionador' : 'Composição 100% dinâmica'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Gráfico de Pizza Recharts */}
        <div className="md:col-span-5 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={86}
                paddingAngle={slices.length > 1 ? 2 : 0}
                stroke="#FFFFFF"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {slices.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ImpactTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Detalhamento Tabular dos 3 Eixos */}
        <div className="md:col-span-7 divide-y divide-stone-100 border border-stone-200 rounded-md">
          {breakdown.map((item) => (
            <div key={item.key} className="p-3 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className="w-3 h-3 rounded-xs mt-1 shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#14171A]">{item.name}</div>
                  <p className="text-[11px] text-stone-600 leading-snug mt-0.5">{item.detalhe}</p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-mono tabular-nums font-bold text-[#14171A]">
                  {item.percent}%
                </div>
                <div className="text-[11px] font-mono tabular-nums text-stone-500">
                  {item.value} pts
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
