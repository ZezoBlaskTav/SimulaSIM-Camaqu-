import { useMemo, useState } from 'react';
import { AcervoNormativoView } from './components/AcervoNormativoView';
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
import { parseLei2775Text } from './data/lei2775Data';
import {
  BUILTIN_NORMA_DOCS,
  NormaDocumento,
  loadActiveDecretoId,
  loadActiveLeiIds,
  loadCustomNormaDocs,
  parseNormativeDocument,
  saveActiveDecretoId,
  saveActiveLeiIds,
  saveCustomNormaDocs,
} from './data/normativeRepository';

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

  // Acervo Normativo (Minutas, Decretos, Leis e Normas Complementares)
  const [customDocs, setCustomDocs] = useState<NormaDocumento[]>(() => loadCustomNormaDocs());
  const [builtinOverrides, setBuiltinOverrides] = useState<
    Record<string, { texto: string; artigos: ReturnType<typeof parseLei2775Text>; numPaginas?: number }>
  >({});
  const [activeDecretoId, setActiveDecretoId] = useState<string>(() => loadActiveDecretoId());
  const [activeLeiIds, setActiveLeiIds] = useState<string[]>(() => loadActiveLeiIds());

  const allDocs = useMemo<NormaDocumento[]>(() => {
    const hydratedBuiltins = BUILTIN_NORMA_DOCS.map((doc) => {
      const ov = builtinOverrides[doc.id];
      if (!ov) return doc;
      return {
        ...doc,
        textoIntegral: ov.texto,
        artigos: ov.artigos,
        numPaginas: ov.numPaginas ?? doc.numPaginas,
        parametros: {
          ...doc.parametros,
          totalArtigos: ov.artigos.filter((a) => a.numero > 0).length || doc.parametros.totalArtigos,
        },
      };
    });
    return [...hydratedBuiltins, ...customDocs];
  }, [builtinOverrides, customDocs]);

  const activeDecretoDoc = useMemo(() => {
    return (
      allDocs.find(
        (d) =>
          d.id === activeDecretoId &&
          (d.tipo === 'minuta_decreto' || d.tipo === 'decreto_vigente')
      ) ?? allDocs[0]
    );
  }, [allDocs, activeDecretoId]);

  const activeLeiDocs = useMemo(
    () => allDocs.filter((d) => activeLeiIds.includes(d.id)),
    [allDocs, activeLeiIds]
  );

  const activeLeiArtigos = useMemo(
    () =>
      activeLeiDocs.flatMap((doc) =>
        doc.artigos.map((art) => ({
          ...art,
          fonteDocumento: art.fonteDocumento || doc.titulo,
        }))
      ),
    [activeLeiDocs]
  );

  const handleSelectActiveDecreto = (id: string) => {
    setActiveDecretoId(id);
    saveActiveDecretoId(id);
  };

  const handleToggleActiveLei = (id: string) => {
    setActiveLeiIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      saveActiveLeiIds(next);
      return next;
    });
  };

  const handleAddDoc = (doc: NormaDocumento, activateOnAdd: boolean) => {
    setCustomDocs((prev) => {
      const next = [doc, ...prev];
      saveCustomNormaDocs(next);
      return next;
    });
    if (activateOnAdd) {
      if (doc.tipo === 'minuta_decreto' || doc.tipo === 'decreto_vigente') {
        handleSelectActiveDecreto(doc.id);
      } else {
        setActiveLeiIds((prev) => {
          const next = prev.includes(doc.id) ? prev : [...prev, doc.id];
          saveActiveLeiIds(next);
          return next;
        });
      }
    }
  };

  const handleUpdateDocText = (id: string, texto: string, numPaginas?: number) => {
    const targetBuiltin = BUILTIN_NORMA_DOCS.find((d) => d.id === id);
    if (targetBuiltin) {
      const artigos = parseLei2775Text(texto, targetBuiltin.titulo);
      setBuiltinOverrides((prev) => ({
        ...prev,
        [id]: { texto, artigos, numPaginas },
      }));
      return;
    }

    setCustomDocs((prev) => {
      const next = prev.map((d) => {
        if (d.id !== id) return d;
        return parseNormativeDocument(texto, {
          id: d.id,
          titulo: d.titulo,
          tipo: d.tipo,
          numeroAno: d.numeroAno,
          dataVersao: d.dataVersao,
          esfera: d.esfera,
          origemArquivo: d.origemArquivo,
          numPaginas: numPaginas ?? d.numPaginas,
        });
      });
      saveCustomNormaDocs(next);
      return next;
    });
  };

  const handleDeleteDoc = (id: string) => {
    setCustomDocs((prev) => {
      const next = prev.filter((d) => d.id !== id);
      saveCustomNormaDocs(next);
      return next;
    });
    if (activeDecretoId === id) {
      handleSelectActiveDecreto(BUILTIN_NORMA_DOCS[0].id);
    }
    setActiveLeiIds((prev) => {
      if (!prev.includes(id)) return prev;
      const next = prev.filter((item) => item !== id);
      saveActiveLeiIds(next);
      return next;
    });
  };

  const handleAddLeiToAcervo = (rawText: string) => {
    const id = 'lei-2775-2025-manual';
    const parsed = parseNormativeDocument(rawText, {
      id,
      titulo: 'Lei Municipal nº 2.775/2025 (SIM Camaquã)',
      tipo: 'lei',
      numeroAno: 'Lei Municipal nº 2.775/2025',
      dataVersao: '11/07/2025',
      esfera: 'Municipal',
      origemArquivo: 'Importador Confronto Normativo',
    });

    setCustomDocs((prev) => {
      const exists = prev.some((d) => d.id === id);
      const next = exists ? prev.map((d) => (d.id === id ? parsed : d)) : [parsed, ...prev];
      saveCustomNormaDocs(next);
      return next;
    });

    setActiveLeiIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      saveActiveLeiIds(next);
      return next;
    });
  };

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
            activeDecretoDoc={activeDecretoDoc}
            activeLeiDocs={activeLeiDocs}
            activeLeiArtigos={activeLeiArtigos}
            onOpenAcervoTab={() => {
              setActiveTab('acervo');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onAddLeiToAcervo={handleAddLeiToAcervo}
          />
        )}

        {activeTab === 'infracoes' && (
          <InfractionMatrixView
            valorUrmReais={simInput.valorUrmReais}
            onChangeValorUrm={(urm) => setSimInput((prev) => ({ ...prev, valorUrmReais: urm }))}
            onSimulateInfraction={handleSimulateInfraction}
            infracoesCatalogo={activeDecretoDoc?.infracoesExtraidas}
            faixasUrm={activeDecretoDoc?.parametros.faixasUrm}
            documentoTitulo={activeDecretoDoc?.titulo}
          />
        )}

        {activeTab === 'registro' && (
          <RegistrationFlowView
            tetoPequenoPorteM2={activeDecretoDoc?.parametros.tetoPequenoPorteM2}
            documentoTitulo={activeDecretoDoc?.titulo}
          />
        )}

        {activeTab === 'auditoria' && (
          <DraftAuditView
            auditoriaItems={activeDecretoDoc?.auditoriaExtraida}
            documentoTitulo={activeDecretoDoc?.titulo}
            totalArtigos={activeDecretoDoc?.parametros.totalArtigos}
          />
        )}

        {activeTab === 'acervo' && (
          <AcervoNormativoView
            allDocs={allDocs}
            activeDecretoId={activeDecretoDoc?.id ?? BUILTIN_NORMA_DOCS[0].id}
            activeLeiIds={activeLeiIds}
            onSelectActiveDecreto={handleSelectActiveDecreto}
            onToggleActiveLei={handleToggleActiveLei}
            onAddDoc={handleAddDoc}
            onUpdateDocText={handleUpdateDocText}
            onDeleteDoc={handleDeleteDoc}
            onNavigateTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <footer className="no-print border-t border-stone-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500">
          <span>
            SimulaSIM Camaquã · Base ativa: {activeDecretoDoc?.titulo} ({activeDecretoDoc?.numeroAno})
          </span>
          <span className="font-mono tabular-nums">
            {activeDecretoDoc?.parametros.totalArtigos ?? 152} artigos · {allDocs.length} norma(s) no acervo · Uso consultivo
          </span>
        </div>
      </footer>
    </div>
  );
}
