import { useState } from 'react';
import { DraftAuditView } from './components/DraftAuditView';
import { InfractionMatrixView } from './components/InfractionMatrixView';
import { RegistrationFlowView } from './components/RegistrationFlowView';
import { ScenarioSimulatorView } from './components/ScenarioSimulatorView';
import { ActiveTab, TopBar } from './components/TopBar';
import {
  CENARIOS_PREDEFINIDOS,
  InfracaoDecreto,
  SimulationInput,
  SituacaoEventoId,
} from './data/decretoData';

function mapInfractionToSimulation(
  inf: InfracaoDecreto,
  currentInput: SimulationInput
): SimulationInput {
  const eventos: SituacaoEventoId[] = [];
  let conduta: SimulationInput['conduta'] = 'culposa_boa_fe';
  let risco = false;
  let embaraco = false;
  let categoria = currentInput.categoria;

  switch (inf.inciso) {
    case 'I':
      eventos.push('reforma_sem_aprovacao_previa');
      break;
    case 'II':
      eventos.push('transferencia_sem_comunicacao');
      break;
    case 'IV':
    case 'XXXIII':
    case 'L':
      eventos.push('atraso_cronograma_analises');
      break;
    case 'V':
    case 'X':
    case 'XII':
    case 'XXXV':
      eventos.push('rotulagem_irregular_ou_leite_cru');
      if (inf.inciso === 'XXXV') conduta = 'dolosa_ma_fe';
      break;
    case 'VII':
      categoria = 'microqueijaria';
      eventos.push('microqueijaria_leite_terceiros_ou_excesso');
      break;
    case 'XVII':
      eventos.push('agua_nao_conforme');
      risco = true;
      break;
    case 'XXIII':
      eventos.push('quebra_cadeia_frio_recongelamento');
      risco = true;
      break;
    case 'XXV':
      eventos.push('comercio_intermunicipal_sem_equivalencia');
      break;
    case 'XXVI':
    case 'XXXVI':
    case 'XXXVIII':
    case 'XL':
    case 'XLV':
    case 'XLVIII':
      eventos.push('fraude_adulteracao_ou_embaraco');
      conduta = 'dolosa_ma_fe';
      embaraco = true;
      risco = true;
      break;
    case 'XLI':
    case 'XLVI':
      eventos.push('analise_fiscal_produto_perecivel');
      risco = true;
      break;
    case 'XLIV':
      categoria = 'abatedouro_frigorifico';
      eventos.push('abate_sem_inspecao_ou_aviso');
      risco = true;
      break;
    default:
      if (inf.tema === 'Registro e Alterações') {
        eventos.push('novo_registro_viabilidade');
      } else if (inf.tema === 'Análises Laboratoriais') {
        eventos.push('analise_fiscal_produto_perecivel');
      } else if (inf.tema === 'Rotulagem e Embalagem') {
        eventos.push('rotulagem_irregular_ou_leite_cru');
      } else if (inf.tema === 'Abate e Bem-Estar') {
        categoria = 'abatedouro_frigorifico';
        eventos.push('abate_sem_inspecao_ou_aviso');
      } else {
        eventos.push('fraude_adulteracao_ou_embaraco');
        conduta = 'dolosa_ma_fe';
      }
      break;
  }

  return {
    ...currentInput,
    nomeEstabelecimento: `Simulação · Art. 129, Inciso ${inf.inciso}`,
    categoria,
    registroPrevio: inf.inciso === 'XXXI' ? 'nenhum' : 'sim_camaqua',
    ambitoComercial: inf.inciso === 'XXV' ? 'intermunicipal_rs' : currentInput.ambitoComercial,
    aderidoSusafRs: inf.inciso === 'XXV' ? false : currentInput.aderidoSusafRs,
    volumeLeiteDia: categoria === 'microqueijaria' ? 300 : currentInput.volumeLeiteDia,
    eventos,
    conduta,
    riscoIminenteSaude: risco,
    tentativaEmbaracoOuArtilugio: embaraco,
    reincidencia:
      inf.inciso === 'L'
        ? 'segunda_consecutiva_analise'
        : inf.inciso === 'XXXIII'
        ? 'generica_2anos'
        : 'primario',
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulador');
  const [simInput, setSimInput] = useState<SimulationInput>(CENARIOS_PREDEFINIDOS[0].input);

  const handleExportReport = () => {
    if (activeTab !== 'simulador') {
      setActiveTab('simulador');
      setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const handleSimulateInfraction = (inf: InfracaoDecreto) => {
    setSimInput((prev) => mapInfractionToSimulation(inf, prev));
    setActiveTab('simulador');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#14171A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportReport={handleExportReport}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8">
        {activeTab === 'simulador' && (
          <ScenarioSimulatorView
            input={simInput}
            onChangeInput={setSimInput}
            onOpenAuditTab={() => {
              setActiveTab('auditoria');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'infracoes' && (
          <InfractionMatrixView
            valorUrmReais={simInput.valorUrmReais}
            onChangeValorUrm={(urm) => setSimInput((prev) => ({ ...prev, valorUrmReais: urm }))}
            onSimulateInfraction={handleSimulateInfraction}
          />
        )}

        {activeTab === 'registro' && <RegistrationFlowView />}

        {activeTab === 'auditoria' && <DraftAuditView />}
      </main>

      <footer className="no-print border-t border-stone-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500">
          <span>
            SimulaSIM Camaquã · Base normativa: Minuta do Decreto (Memorando nº 3.254/2026 · Lei Municipal nº 2.775/2025)
          </span>
          <span>
            152 artigos mapeados · Uso consultivo para análise de impacto regulatório
          </span>
        </div>
      </footer>
    </div>
  );
}
