import { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { CATEGORIAS_ESTABELECIMENTO, CategoriaEstabelecimento } from '../data/decretoData';

type ModeloCarimbo = 'modelo1' | 'modelo2' | 'modelo3' | 'modelo4' | 'modelo5';

interface RegistrationFlowViewProps {
  tetoPequenoPorteM2?: number;
  documentoTitulo?: string;
}

export function RegistrationFlowView({
  tetoPequenoPorteM2 = 250,
  documentoTitulo = 'Minuta do Decreto SIM Camaquã (Revisão 01/12/2026)',
}: RegistrationFlowViewProps) {
  // Calculadora de Área Útil (Art. 29 § 1º)
  const [areaTotalEdificada, setAreaTotalEdificada] = useState(295);
  const [areaAnexosExcluidos, setAreaAnexosExcluidos] = useState(65);
  const [agricultorFamiliar, setAgricultorFamiliar] = useState(true);
  const [escalaArtesanal, setEscalaArtesanal] = useState(true);

  const areaUtilComputavel = Math.max(0, areaTotalEdificada - areaAnexosExcluidos);
  const enquadraPequenoPorte =
    areaUtilComputavel <= tetoPequenoPorteM2 && escalaArtesanal && agricultorFamiliar;
  const enquadraEquivalenteUrbano =
    areaUtilComputavel <= tetoPequenoPorteM2 && escalaArtesanal && !agricultorFamiliar;

  // Checklist interativo das etapas do registro (Arts. 19–28)
  const [categoriaChecklist, setCategoriaChecklist] =
    useState<CategoriaEstabelecimento>('microqueijaria');
  const [etapasConcluidas, setEtapasConcluidas] = useState<string[]>(['etapa1', 'etapa2']);

  const toggleEtapa = (id: string) => {
    setEtapasConcluidas((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Simulador de Carimbos e Rótulos (Arts. 53–66)
  const [numeroRegistroSim, setNumeroRegistroSim] = useState('042');
  const [tipoUsoCarimbo, setTipoUsoCarimbo] = useState<
    'grandes_animais' | 'suideos_ovinos' | 'embalado' | 'aproveitamento' | 'condenado'
  >('embalado');
  const [pesoLiquidoKg, setPesoLiquidoKg] = useState(1.0);
  const [areaRotulagemCm2, setAreaRotulagemCm2] = useState(40);
  const [dispensaAvesPescadoOvos, setDispensaAvesPescadoOvos] = useState(false);

  const [leiteCru, setLeiteCru] = useState(false);
  const [melOuAbelhas, setMelOuAbelhas] = useState(false);
  const [leiteNaoBovino, setLeiteNaoBovino] = useState('');
  const [terceirizado, setTerceirizado] = useState(false);

  let modeloAtivo: ModeloCarimbo = 'modelo3';
  let especificacaoCarimbo = '';

  if (tipoUsoCarimbo === 'grandes_animais') {
    modeloAtivo = 'modelo1';
    especificacaoCarimbo =
      'Modelo 1 (Elíptico · 7 cm × 5 cm): aplicação direta sobre carcaças ou quartos de bovinos, bubalinos, equídeos e grandes animais de açougue (Art. 64 I).';
  } else if (tipoUsoCarimbo === 'suideos_ovinos') {
    modeloAtivo = 'modelo2';
    especificacaoCarimbo =
      'Modelo 2 (Elíptico · 5 cm × 3 cm): aplicação direta sobre carcaças ou cortes primários de suídeos, ovinos e caprinos (Art. 64 II).';
  } else if (tipoUsoCarimbo === 'aproveitamento') {
    modeloAtivo = 'modelo4';
    especificacaoCarimbo =
      'Modelo 4 (Quadrado · 7 cm × 7 cm): aplicado em carcaças, partes ou embalagens destinadas ao aproveitamento condicional (Art. 64 IV).';
  } else if (tipoUsoCarimbo === 'condenado') {
    modeloAtivo = 'modelo5';
    especificacaoCarimbo =
      'Modelo 5 (Retangular · 7 cm × 6 cm): aplicado em carcaças, órgãos e partes condenadas no abate, com destaque para a palavra CONDENADO (Art. 64 V).';
  } else {
    modeloAtivo = 'modelo3';
    let diametro = '2 cm ou 3 cm';
    let alinea = 'alínea "b" (peso líquido de até 1 kg)';
    if (areaRotulagemCm2 <= 10) {
      diametro = '1 cm (admitida redução proporcional pelo § 1º)';
      alinea = 'alínea "a" (área de rotulagem ≤ 10 cm²)';
    } else if (pesoLiquidoKg > 10) {
      diametro = '5 cm';
      alinea = 'alínea "d" (peso líquido > 10 kg ou sacarias)';
    } else if (pesoLiquidoKg > 1) {
      diametro = '4 cm';
      alinea = 'alínea "c" (peso líquido > 1 kg até 10 kg)';
    }
    especificacaoCarimbo = `Modelo 3 (Circular · Diâmetro ${diametro}): aplicado em rótulos, invólucros e etiquetas — Art. 64 III, ${alinea}.`;
  }

  const catSelected = CATEGORIAS_ESTABELECIMENTO.find((c) => c.id === categoriaChecklist);
  const isAbate =
    categoriaChecklist === 'abatedouro_frigorifico' ||
    categoriaChecklist === 'abatedouro_pescado';

  const etapasRegistro = [
    {
      id: 'etapa1',
      titulo: '1. Requerimento Eletrônico de Registro',
      artigo: 'Art. 19',
      detalhe:
        'Protocolo no sistema eletrônico oficial consolidando o Formulário de Solicitação ao Coordenador do SIM. A abertura marca o início da contagem de 6 meses para conclusão (Art. 28 § 4º).',
    },
    {
      id: 'etapa2',
      titulo: '2. Vistoria Prévia de Localização (6 Critérios)',
      artigo: 'Art. 20',
      detalhe: `Verifica: (I) afastamento de odores/contaminantes, (II) pavimentação/acesso, (III) água potável, (IV) escoamento de efluentes, (V) compatibilidade contra contaminação cruzada${isAbate ? ', e (VI) condições estruturais de bem-estar animal para abate' : ''}. Laudo desfavorável suspende o processo (§ 2º).`,
    },
    {
      id: 'etapa3',
      titulo: '3. Projeto Completo e Licenças Complementares',
      artigo: 'Art. 21',
      detalhe:
        'Plantas baixas (escala 1:100), projeto hidrossanitário, layout de equipamentos/barreiras sanitárias, fluxos de produção/colaboradores, cortes de fachada, planta de situação + Certidão de Zoneamento + Alvará de Localização + Licença ou Dispensa Ambiental.',
    },
    {
      id: 'etapa4',
      titulo: '4. Instrução Documental Final',
      artigo: 'Art. 22',
      detalhe: `RG/CPF do responsável, ${agricultorFamiliar ? 'CAF vigente + Inscrição Estadual/Talão de Produtor (Art. 22 IV)' : 'CNPJ + Contrato Social atualizado (Art. 22 II-III)'}, Memorial Econômico-Sanitário, ART do conselho de classe e Termo de Compromisso assinado.`,
    },
    {
      id: 'etapa5',
      titulo: '5. Qualificação Técnica Prévia à Vistoria Final',
      artigo: 'Art. 23 e Art. 24',
      detalhe:
        'Comprovação ANTES da Vistoria Final: BPF para todos os manipuladores (curso individual ou treinamento interno documentado por multiplicador), curso de PAC para o RT e responsável pela produção, e ASO atualizado de cada manipulador.',
    },
    {
      id: 'etapa6',
      titulo: '6. Registro de Produtos e Artes de Rótulos',
      artigo: 'Art. 25 e Art. 45',
      detalhe:
        'Lista completa de matérias-primas/ingredientes/aditivos, memorial descritivo de fabricação, métodos de controle, correlação com PAC e arte dos rótulos (pode ser protocolado junto à documentação final).',
    },
    {
      id: 'etapa7',
      titulo: '7. Vistoria Final e Emissão do Título de Registro',
      artigo: 'Art. 18 § 1º e Art. 28',
      detalhe:
        'Conferência da obra executada com o projeto aprovado. Somente após emissão do Título de Registro e liberação formal pelo SIM é permitido iniciar a produção.',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-stone-200 pb-5">
        <p className="text-xs font-medium text-stone-500">
          {documentoTitulo} · Título IV (Arts. 18–29) e Título V (Arts. 44–66) · Planejamento Registral e Rotulagem
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14171A] mt-1 text-balance">
          Simulador de Enquadramento, Registro, Rótulos e Carimbos
        </h1>
      </div>

      {/* Seção 1: Calculadora de Área Útil e Enquadramento Art. 29 */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-lg p-5 space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <h2 className="text-base font-semibold text-[#14171A]">
              Calculadora de Enquadramento (Art. 29)
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Aplica o desconto legal de áreas de apoio previsto no Art. 29 § 1º.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="area-total" className="block text-xs font-medium text-stone-700 mb-1">
                Área Construída Total (m²)
              </label>
              <input
                id="area-total"
                type="number"
                min={0}
                value={areaTotalEdificada}
                onChange={(e) => setAreaTotalEdificada(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="area-anexos" className="block text-xs font-medium text-stone-700 mb-1">
                Áreas Excluídas (§ 1º) (m²)
              </label>
              <input
                id="area-anexos"
                type="number"
                min={0}
                value={areaAnexosExcluidos}
                onChange={(e) => setAreaAnexosExcluidos(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-md"
              />
            </div>
          </div>
          <p className="text-[11px] text-stone-500 leading-snug">
            Não computam no limite de {tetoPequenoPorteM2} m²: vestiários, sanitários, escritórios, refeitórios, depósitos de embalagens e áreas de circulação externa (Art. 29 § 1º).
          </p>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={agricultorFamiliar}
                onChange={(e) => setAgricultorFamiliar(e.target.checked)}
                className="rounded border-stone-300 accent-[#1E3A2F]"
              />
              <span>Pertence a agricultor familiar ou produtor rural (Art. 29 I)</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={escalaArtesanal}
                onChange={(e) => setEscalaArtesanal(e.target.checked)}
                className="rounded border-stone-300 accent-[#1E3A2F]"
              />
              <span>Processo predominantemente artesanal / pequena escala (Art. 29 III)</span>
            </label>
          </div>

          <div className="p-4 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-600">Área Útil Computável:</span>
              <span className="font-mono tabular-nums font-bold text-base text-[#14171A]">
                {areaUtilComputavel} m² / {tetoPequenoPorteM2} m²
              </span>
            </div>
            <div className="text-xs font-semibold text-[#1E3A2F]">
              {enquadraPequenoPorte
                ? 'Enquadramento: Agroindústria de Pequeno Porte (Art. 29)'
                : enquadraEquivalenteUrbano
                ? 'Enquadramento Possível: Equivalente Urbano / MEI (avaliação caso a caso — Art. 29 § 2º)'
                : 'Enquadramento: Estabelecimento em Regime Geral (não atende requisitos cumulativos do Art. 29)'}
            </div>
            {(enquadraPequenoPorte || enquadraEquivalenteUrbano) && (
              <p className="text-[11px] text-stone-600 leading-relaxed">
                Direito a normas simplificadas, orientação técnica gratuita (Art. 18 § 5º), PAC proporcional (Art. 88 § 1º) e possível registro via CPF+CAF se agricultura familiar (Art. 18 § 4º).
              </p>
            )}
          </div>
        </div>

        {/* Checklist das 7 Etapas do Processo Eletrônico */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-lg p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-[#14171A]">
                Roteiro Documental do Processo de Registro (Arts. 18–28)
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {catSelected?.resumoRegras}
              </p>
            </div>
            <select
              aria-label="Classificação para roteiro"
              value={categoriaChecklist}
              onChange={(e) => setCategoriaChecklist(e.target.value as CategoriaEstabelecimento)}
              className="px-2.5 py-1.5 text-xs border border-stone-300 rounded-md bg-white shrink-0"
            >
              {CATEGORIAS_ESTABELECIMENTO.filter((c) => c.id !== 'comercio_varejista').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {etapasRegistro.map((etapa) => {
              const done = etapasConcluidas.includes(etapa.id);
              return (
                <button
                  key={etapa.id}
                  type="button"
                  onClick={() => toggleEtapa(etapa.id)}
                  className={`w-full text-left p-3 rounded-md border flex items-start gap-3 transition-colors cursor-pointer ${
                    done
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                      done
                        ? 'bg-[#1E3A2F] border-[#1E3A2F] text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {done && <Check className="w-3 h-3" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#14171A]">{etapa.titulo}</span>
                      <span className="text-[11px] font-mono text-stone-500 shrink-0">
                        {etapa.artigo}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">{etapa.detalhe}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-stone-600 pt-1">
            <span>
              Progresso simulado:{' '}
              <strong className="font-mono tabular-nums text-[#14171A]">
                {etapasConcluidas.length} / {etapasRegistro.length}
              </strong>{' '}
              etapas
            </span>
            <span className="font-mono">Caducidade sem Vistoria Final: 6 meses (Art. 28 § 4º)</span>
          </div>
        </div>
      </section>

      {/* Seção 2: Simulador de Carimbos Oficiais e Regras de Rotulagem */}
      <section className="bg-white border border-stone-200 rounded-lg p-6 space-y-6">
        <div className="border-b border-stone-200 pb-4">
          <h2 className="text-lg font-serif font-bold text-[#14171A]">
            Simulador de Carimbos Oficiais (Art. 63–66) e Advertências de Rótulo (Art. 53–61)
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Visualização vetorial baseada nos modelos das págs. 35–36 da Minuta e validação automática de dimensões e textos obrigatórios.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controles de Carimbo e Rotulagem */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tipo-uso-carimbo" className="block text-xs font-medium text-stone-700 mb-1">
                  Aplicação / Destinação do Carimbo
                </label>
                <select
                  id="tipo-uso-carimbo"
                  value={tipoUsoCarimbo}
                  onChange={(e) =>
                    setTipoUsoCarimbo(e.target.value as typeof tipoUsoCarimbo)
                  }
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white"
                >
                  <option value="embalado">Produto Embalado / Rótulo (Modelo 3)</option>
                  <option value="grandes_animais">Carcaças Grandes Animais — Bovino/Equídeo (Modelo 1)</option>
                  <option value="suideos_ovinos">Carcaças Suídeos, Ovinos e Caprinos (Modelo 2)</option>
                  <option value="aproveitamento">Aproveitamento Condicional (Modelo 4)</option>
                  <option value="condenado">Produto/Carcaça Condenada (Modelo 5)</option>
                </select>
              </div>

              <div>
                <label htmlFor="num-sim" className="block text-xs font-medium text-stone-700 mb-1">
                  Número de Registro SIM (3 dígitos)
                </label>
                <input
                  id="num-sim"
                  type="text"
                  maxLength={5}
                  value={numeroRegistroSim}
                  onChange={(e) => setNumeroRegistroSim(e.target.value || '000')}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-stone-300 rounded-md"
                />
              </div>
            </div>

            {tipoUsoCarimbo === 'embalado' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-stone-50 border border-stone-200">
                <div>
                  <label htmlFor="peso-liq" className="block text-xs font-medium text-stone-700 mb-1">
                    Peso Líquido da Embalagem (kg)
                  </label>
                  <input
                    id="peso-liq"
                    type="number"
                    step="0.1"
                    min={0.05}
                    value={pesoLiquidoKg}
                    onChange={(e) => setPesoLiquidoKg(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-stone-300 rounded-md bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="area-rotulo" className="block text-xs font-medium text-stone-700 mb-1">
                    Área de Rotulagem (cm²)
                  </label>
                  <input
                    id="area-rotulo"
                    type="number"
                    min={1}
                    value={areaRotulagemCm2}
                    onChange={(e) => setAreaRotulagemCm2(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 text-sm font-mono tabular-nums border border-stone-300 rounded-md bg-white"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              <div className="text-xs font-semibold text-stone-700">
                Condições Especiais de Rotulagem e Dispensa (Arts. 53–66)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dispensaAvesPescadoOvos}
                    onChange={(e) => setDispensaAvesPescadoOvos(e.target.checked)}
                    className="rounded border-stone-300 accent-[#1E3A2F]"
                  />
                  <span>Aves/coelhos, pescado ou ovos em embalagem inviolável</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leiteCru}
                    onChange={(e) => setLeiteCru(e.target.checked)}
                    className="rounded border-stone-300 accent-[#1E3A2F]"
                  />
                  <span>Queijo / derivado lácteo de leite cru (Art. 57 § 4º)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={melOuAbelhas}
                    onChange={(e) => setMelOuAbelhas(e.target.checked)}
                    className="rounded border-stone-300 accent-[#1E3A2F]"
                  />
                  <span>Mel, própolis, cera ou geleia real (Art. 61)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={terceirizado}
                    onChange={(e) => setTerceirizado(e.target.checked)}
                    className="rounded border-stone-300 accent-[#1E3A2F]"
                  />
                  <span>Produção, fracionamento ou embalagem terceirizada (Art. 53 § 4º)</span>
                </label>
              </div>
              <div>
                <label htmlFor="especie-leite" className="block text-xs font-medium text-stone-700 mb-1">
                  Derivado lácteo de espécie não bovina (Art. 57 § 3º)
                </label>
                <select
                  id="especie-leite"
                  value={leiteNaoBovino}
                  onChange={(e) => setLeiteNaoBovino(e.target.value)}
                  className="w-full sm:w-64 px-3 py-1.5 text-xs border border-stone-300 rounded-md bg-white"
                >
                  <option value="">Não aplicável / Leite bovino</option>
                  <option value="Leite de Cabra">Leite de Cabra</option>
                  <option value="Leite de Ovelha">Leite de Ovelha</option>
                  <option value="Leite de Búfala">Leite de Búfala</option>
                </select>
              </div>
            </div>

            {/* Resultado de Regras de Rótulo */}
            <div className="p-4 rounded-md bg-stone-50 border border-stone-200 space-y-2 text-xs text-stone-700">
              <div className="font-semibold text-[#14171A] flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#1E3A2F]" aria-hidden="true" />
                <span>Requisitos Obrigatórios Resultantes para o Rótulo</span>
              </div>
              <ul className="list-disc pl-4 space-y-1">
                <li>{especificacaoCarimbo}</li>
                {dispensaAvesPescadoOvos && (
                  <li className="font-medium text-[#1E3A2F]">
                    Art. 66: Dispensada a carimbagem direta no produto/carcaça desde que o carimbo Modelo 3 conste de forma legível no rótulo da embalagem primária inviolável.
                  </li>
                )}
                {leiteCru && (
                  <li className="font-bold text-[#14171A]">
                    Advertência obrigatória no painel principal (caixa-alta e negrito — Art. 57 § 4º): “ESTE PRODUTO FOI ELABORADO A PARTIR DE LEITE CRU”.
                  </li>
                )}
                {melOuAbelhas && (
                  <li className="font-bold text-[#14171A]">
                    Advertência obrigatória em local visível (Art. 61): “Este produto não deve ser consumido por crianças menores de um ano de idade”.
                  </li>
                )}
                {leiteNaoBovino && (
                  <li>
                    Indicação expressa obrigatória da espécie de origem (Art. 57 § 3º): “{leiteNaoBovino}”.
                  </li>
                )}
                {terceirizado && (
                  <li>
                    Expressões obrigatórias “Fabricado por”, “Fracionado por” ou “Embalado por” com identificação do executor e contratante (Art. 53 § 4º).
                  </li>
                )}
                <li>
                  Itens gerais (Art. 53 § 3º): denominação de venda, razão social/CPF+CAF, endereço, expressão “Indústria Brasileira”, lote/fabricação/validade, tabela nutricional/frontal ANVISA, alergênicos/glúten/lactose (§ 5º) e conservação.
                </li>
              </ul>
            </div>
          </div>

          {/* Preview Vetorial do Carimbo */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 border border-stone-200 rounded-lg bg-[#FBFBF9] space-y-4">
            <div className="text-xs font-medium text-stone-500">
              Pré-visualização Oficial (Arts. 63 e 64)
            </div>

            {modeloAtivo === 'modelo1' || modeloAtivo === 'modelo2' ? (
              <svg
                viewBox="0 0 280 200"
                className="w-64 h-44"
                role="img"
                aria-label="Carimbo elíptico SIM Camaquã"
              >
                <ellipse
                  cx="140"
                  cy="100"
                  rx={modeloAtivo === 'modelo1' ? 128 : 104}
                  ry={modeloAtivo === 'modelo1' ? 86 : 64}
                  fill="none"
                  stroke="#14171A"
                  strokeWidth="3.5"
                />
                <text
                  x="140"
                  y={modeloAtivo === 'modelo1' ? 55 : 64}
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize={modeloAtivo === 'modelo1' ? '18' : '15'}
                  fill="#14171A"
                >
                  CAMAQUÃ-RS
                </text>
                <text
                  x="140"
                  y="102"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize={modeloAtivo === 'modelo1' ? '22' : '17'}
                  fill="#14171A"
                >
                  INSPECIONADO
                </text>
                <text
                  x="140"
                  y={modeloAtivo === 'modelo1' ? 132 : 126}
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fontSize={modeloAtivo === 'modelo1' ? '22' : '17'}
                  fill="#14171A"
                >
                  {numeroRegistroSim}
                </text>
                <text
                  x="140"
                  y={modeloAtivo === 'modelo1' ? 166 : 150}
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize={modeloAtivo === 'modelo1' ? '20' : '16'}
                  fill="#14171A"
                >
                  S.I.M.
                </text>
              </svg>
            ) : modeloAtivo === 'modelo3' ? (
              <svg
                viewBox="0 0 240 240"
                className="w-56 h-56"
                role="img"
                aria-label="Carimbo circular Modelo 3 SIM Camaquã"
              >
                <circle cx="120" cy="120" r="108" fill="none" stroke="#14171A" strokeWidth="2.5" />
                <circle cx="120" cy="120" r="82" fill="none" stroke="#14171A" strokeWidth="2" />
                <defs>
                  <path id="topArc" d="M 30,120 A 90,90 0 0,1 210,120" />
                  <path id="bottomArc" d="M 28,125 A 92,92 0 0,0 212,125" />
                </defs>
                <text
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="600"
                  fontSize="11.5"
                  fill="#14171A"
                >
                  <textPath href="#topArc" startOffset="50%" textAnchor="middle">
                    SECRETARIA MUNICIPAL DE
                  </textPath>
                </text>
                <text
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="600"
                  fontSize="11"
                  fill="#14171A"
                >
                  <textPath href="#bottomArc" startOffset="50%" textAnchor="middle">
                    DESENVOLVIMENTO RURAL
                  </textPath>
                </text>
                <text
                  x="120"
                  y="78"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize="13.5"
                  fill="#14171A"
                >
                  CAMAQUÃ-RS
                </text>
                <text
                  x="120"
                  y="118"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize="16"
                  fill="#14171A"
                >
                  INSPECIONADO
                </text>
                <text
                  x="120"
                  y="145"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fontSize="20"
                  fill="#14171A"
                >
                  {numeroRegistroSim}
                </text>
                <text
                  x="120"
                  y="174"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize="15"
                  fill="#14171A"
                >
                  S.I.M.
                </text>
              </svg>
            ) : modeloAtivo === 'modelo4' ? (
              <svg
                viewBox="0 0 220 220"
                className="w-52 h-52"
                role="img"
                aria-label="Carimbo quadrado Modelo 4 Aproveitamento Condicional"
              >
                <rect
                  x="15"
                  y="15"
                  width="190"
                  height="190"
                  fill="none"
                  stroke="#14171A"
                  strokeWidth="3.5"
                />
                <text
                  x="68"
                  y="45"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize="12"
                  fill="#14171A"
                >
                  CAMAQUÃ-RS
                </text>
                <text
                  x="160"
                  y="95"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="800"
                  fontSize="64"
                  fill="#14171A"
                >
                  T
                </text>
                <text
                  x="68"
                  y="165"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="700"
                  fontSize="26"
                  fill="#14171A"
                >
                  S.I.M.
                </text>
                <text
                  x="160"
                  y="182"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="800"
                  fontSize="64"
                  fill="#14171A"
                >
                  F
                </text>
              </svg>
            ) : (
              <svg
                viewBox="0 0 240 200"
                className="w-56 h-48"
                role="img"
                aria-label="Carimbo retangular Modelo 5 Condenado"
              >
                <rect
                  x="15"
                  y="15"
                  width="210"
                  height="170"
                  fill="none"
                  stroke="#14171A"
                  strokeWidth="3.5"
                />
                <text
                  x="120"
                  y="55"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="600"
                  fontSize="18"
                  fill="#14171A"
                >
                  CAMAQUÃ-RS
                </text>
                <text
                  x="120"
                  y="102"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="600"
                  fontSize="22"
                  fill="#14171A"
                >
                  S.I.M.
                </text>
                <text
                  x="120"
                  y="148"
                  textAnchor="middle"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight="800"
                  fontSize="28"
                  fill="#14171A"
                >
                  CONDENADO
                </text>
              </svg>
            )}

            <div className="text-center text-xs text-stone-600 max-w-xs leading-relaxed">
              Aplicação admitida por gravação em relevo, impressão gráfica, etiqueta autoadesiva inviolável, carimbagem a fogo ou tinta atóxica indelével (Art. 64 § 2º).
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
