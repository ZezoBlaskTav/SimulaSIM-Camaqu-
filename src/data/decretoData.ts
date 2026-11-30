export type Gravidade = 'leve' | 'moderada' | 'grave' | 'gravissima';

export type TemaInfracao =
  | 'Registro e Alterações'
  | 'Autocontrole e Higiene'
  | 'Rotulagem e Embalagem'
  | 'Análises Laboratoriais'
  | 'Abate e Bem-Estar'
  | 'Trânsito e Procedência'
  | 'Fraude, Risco e Fiscalização';

export interface InfracaoDecreto {
  inciso: string;
  numero: number;
  descricao: string;
  gravidade: Gravidade;
  tema: TemaInfracao;
  artigosRelacionados: string[];
  urmMin: number;
  urmMax: number;
  admiteAdvertencia: boolean;
  admiteTacRegraGeral: boolean;
  observacaoJuridica: string;
}

export const GRAVIDADE_LABELS: Record<Gravidade, string> = {
  leve: 'Leve',
  moderada: 'Moderada',
  grave: 'Grave',
  gravissima: 'Gravíssima',
};

export const GRAVIDADE_FAIXAS: Record<Gravidade, { min: number; max: number; incisos: string }> = {
  leve: { min: 10, max: 50, incisos: 'Incisos I a IV' },
  moderada: { min: 51, max: 150, incisos: 'Incisos V a XVIII' },
  grave: { min: 151, max: 300, incisos: 'Incisos XIX a XXXIV' },
  gravissima: { min: 301, max: 500, incisos: 'Incisos XXXV a L' },
};

export const INFRACOES_ART_129: InfracaoDecreto[] = [
  {
    inciso: 'I',
    numero: 1,
    descricao:
      'Construir, ampliar, remodelar ou reformar instalações destinadas ao abate, industrialização, manipulação ou armazenamento de produtos de origem animal sem a prévia aprovação do projeto junto ao SIM, ou sem prévia atualização da documentação depositada quando houver aumento de capacidade de produção ou alteração do fluxo de matérias-primas, produtos ou funcionários.',
    gravidade: 'leve',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 40', 'Art. 41', 'Art. 42', 'Art. 131 IX'],
    urmMin: 10,
    urmMax: 50,
    admiteAdvertencia: true,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Sujeita também a embargo de obras ou interdição de áreas irregulares (Art. 40 parágrafo único e Art. 131 IX). Caso haja risco sanitário na obra sem isolamento, cabe paralisação imediata (Art. 42 § 1º).',
  },
  {
    inciso: 'II',
    numero: 2,
    descricao:
      'Deixar de realizar a transferência de responsabilidade ou de notificar o comprador, locatário ou arrendatário sobre essa exigência legal por ocasião da venda, locação, arrendamento ou cessão de estabelecimentos sujeitos à inspeção municipal.',
    gravidade: 'leve',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 30 §§ 1º a 8º', 'Art. 31'],
    urmMin: 10,
    urmMax: 50,
    admiteAdvertencia: true,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Enquanto não deferida a transferência, o titular registrado permanece integralmente responsável. Após comunicação do alienante, o novo titular tem 30 dias úteis para regularizar sob pena de suspensão e cancelamento (Art. 30 § 6º).',
  },
  {
    inciso: 'III',
    numero: 3,
    descricao: 'Deixar de fornecer os dados estatísticos de interesse do SIM nos prazos regulamentares.',
    gravidade: 'leve',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 44 § 2º', 'Art. 67/68 IV'],
    urmMin: 10,
    urmMax: 50,
    admiteAdvertencia: true,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'O envio mensal dos dados estatísticos pelo sistema oficial condiciona inclusive a manutenção da validade do registro de produtos (Art. 44 § 2º).',
  },
  {
    inciso: 'IV',
    numero: 4,
    descricao:
      'Deixar de apresentar análise microbiológica ou físico-química de produto pronto, matéria-prima ou água de abastecimento dentro dos prazos estabelecidos, sem justificativa acolhida pelo SIM.',
    gravidade: 'leve',
    tema: 'Análises Laboratoriais',
    artigosRelacionados: ['Art. 101', 'Art. 111', 'Art. 112'],
    urmMin: 10,
    urmMax: 50,
    admiteAdvertencia: true,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Atenção à progressão normativa: a 1ª reincidência tipifica o inciso XXXIII (infração grave) com possibilidade de suspensão cautelar do produto; a 2ª reincidência consecutiva tipifica o inciso L (gravíssima) com suspensão temporária do registro (Art. 111 §§ 1º e 2º).',
  },
  {
    inciso: 'V',
    numero: 5,
    descricao:
      'Utilizar rótulo que não atenda ao disposto na legislação aplicável, inclusive pela omissão ou incorreção de informações obrigatórias sobre composição, prazo de validade, lote, origem ou identificação do estabelecimento.',
    gravidade: 'moderada',
    tema: 'Rotulagem e Embalagem',
    artigosRelacionados: ['Art. 53 § 3º', 'Art. 55', 'Art. 57', 'Art. 61'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Se a rotulagem for falsa, enganosa ou induzir o consumidor a erro, há reclassificação ou enquadramento no inciso XXXV (gravíssima).',
  },
  {
    inciso: 'VI',
    numero: 6,
    descricao:
      'Receber ou expedir matérias-primas, ingredientes, produtos ou embalagens em condições inadequadas de higiene, conservação ou acondicionamento.',
    gravidade: 'moderada',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 51', 'Art. 69', 'Art. 85', 'Art. 116'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Pode ensejar apreensão cautelar e destinação a aproveitamento condicional ou inutilização (Art. 120 e Art. 123).',
  },
  {
    inciso: 'VII',
    numero: 7,
    descricao:
      'Ultrapassar a capacidade produtiva máxima de abate, industrialização, beneficiamento ou armazenagem autorizada no registro do SIM.',
    gravidade: 'moderada',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 16 § 5º', 'Art. 29 III', 'Art. 68 § 3º'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Impacta diretamente microqueijarias (teto de 250 L/dia) e agroindústrias de pequeno porte (enquadramento simplificado do Art. 29).',
  },
  {
    inciso: 'VIII',
    numero: 8,
    descricao:
      'Elaborar produtos de origem animal sem formulação, memorial descritivo ou registro devidamente aprovados pelo SIM.',
    gravidade: 'moderada',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 25', 'Art. 44', 'Art. 45', 'Art. 46'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Mesmo produtos artesanais ou não padronizados exigem aprovação prévia (Art. 46). Lotes experimentais exigem comunicação prévia (Art. 50).',
  },
  {
    inciso: 'IX',
    numero: 9,
    descricao:
      'Alterar a formulação, a composição, os ingredientes, os aditivos, os coadjuvantes de tecnologia, o processo tecnológico ou as informações de rotulagem de produtos já registrados sem a prévia aprovação da alteração junto ao SIM.',
    gravidade: 'moderada',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 47', 'Art. 48'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Exige também revisão dos Programas de Autocontrole conforme Art. 87 § 4º.',
  },
  {
    inciso: 'X',
    numero: 10,
    descricao:
      'Expedir, expor à venda ou comercializar produtos de origem animal sem rótulo aprovado ou sem registro prévio no SIM.',
    gravidade: 'moderada',
    tema: 'Rotulagem e Embalagem',
    artigosRelacionados: ['Art. 44', 'Art. 53', 'Art. 123 I'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Sujeito à apreensão cautelar in loco dos lotes expostos sem aprovação de rótulo/registro.',
  },
  {
    inciso: 'XI',
    numero: 11,
    descricao:
      'Inobservar as exigências sanitárias relativas ao funcionamento, à manutenção e à higiene das instalações, equipamentos, utensílios e operações de manipulação e preparo de matérias-primas e produtos.',
    gravidade: 'moderada',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 69', 'Art. 70', 'Art. 74', 'Art. 80', 'Art. 86'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Inclui uso vedado de madeira/materiais porosos (Art. 80), ausência de esterilizador a 82,2 °C (Art. 86) ou falhas de higiene pessoal.',
  },
  {
    inciso: 'XII',
    numero: 12,
    descricao:
      'Omitir elementos informativos sobre composição centesimal e tecnológica do processo de fabricação nos rótulos ou nos processos de registro.',
    gravidade: 'moderada',
    tema: 'Rotulagem e Embalagem',
    artigosRelacionados: ['Art. 45 I-II', 'Art. 53 § 3º VII'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Pode motivar indeferimento ou suspensão do registro do produto até retificação eletrônica.',
  },
  {
    inciso: 'XIII',
    numero: 13,
    descricao:
      'Descumprir os prazos fixados em documentos expedidos pelo SIM referentes a planos de ação, fiscalizações, autuações, intimações ou notificações.',
    gravidade: 'moderada',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 67/68 II', 'Art. 77', 'Art. 106 § 2º'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Possível pedido de prorrogação motivada antes do vencimento (Art. 67/68 II).',
  },
  {
    inciso: 'XIV',
    numero: 14,
    descricao:
      'Elaborar produtos que não atendam à legislação específica ou que estejam em desacordo com os processos de fabricação, formulação e composição aprovados pelo SIM.',
    gravidade: 'moderada',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 8º', 'Art. 47', 'Art. 57'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Pode gerar aproveitamento condicional ou condenação conforme avaliação técnica do SIM.',
  },
  {
    inciso: 'XV',
    numero: 15,
    descricao:
      'Prestar ou apresentar informações incorretas ou inexatas referentes à quantidade, à qualidade, à composição ou à procedência de matérias-primas, ingredientes e produtos.',
    gravidade: 'moderada',
    tema: 'Trânsito e Procedência',
    artigosRelacionados: ['Art. 67/68 XI', 'Art. 117'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Se configurada falsidade documental ou simulação dolosa, desloca-se para os incisos XXX, XXXIX, XLV ou XLVIII.',
  },
  {
    inciso: 'XVI',
    numero: 16,
    descricao:
      'Iniciar atividade sem atender às exigências ou pendências estabelecidas por ocasião da concessão do título de registro.',
    gravidade: 'moderada',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 18 § 1º', 'Art. 28 § 3º'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'O início operacional exige Título de Registro e liberação operacional formal pelo SIM.',
  },
  {
    inciso: 'XVII',
    numero: 17,
    descricao:
      'Apresentar amostra de análise fiscal microbiológica ou físico-química de água de abastecimento em desacordo com os padrões legais vigentes.',
    gravidade: 'moderada',
    tema: 'Análises Laboratoriais',
    artigosRelacionados: ['Art. 82', 'Art. 91', 'Art. 106 § 1º', 'Art. 110'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Efeito cautelar severo e automático (Art. 110): lavratura de Auto de Infração e suspensão cautelar de TODA a produção do estabelecimento até restauração da potabilidade comprovada por nova análise oficial.',
  },
  {
    inciso: 'XVIII',
    numero: 18,
    descricao:
      'Em análise de matéria-prima não conforme, deixar de apresentar ao SIM documento assinado pelo Responsável Técnico informando as ações corretivas adotadas em até 5 (cinco) dias úteis da ciência da análise não conforme, devendo ser realizada nova análise.',
    gravidade: 'moderada',
    tema: 'Análises Laboratoriais',
    artigosRelacionados: ['Art. 87 § 1º IV', 'Art. 106 § 2º'],
    urmMin: 51,
    urmMax: 150,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Prazo fatal de 5 dias úteis com assinatura obrigatória do Responsável Técnico.',
  },
  {
    inciso: 'XIX',
    numero: 19,
    descricao:
      'Inobservar os preceitos de bem-estar animal estabelecidos na legislação municipal, nas normas complementares e no RIISPOA durante o transporte, o abate ou a manipulação.',
    gravidade: 'grave',
    tema: 'Abate e Bem-Estar',
    artigosRelacionados: ['Art. 20 VI', 'Art. 67/68 XV', 'Art. 90', 'Art. 94'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Pode acarretar suspensão imediata da linha de abate até adequação do manejo pré-abate ou insensibilização.',
  },
  {
    inciso: 'XX',
    numero: 20,
    descricao:
      'Receber, utilizar, transportar, armazenar ou expedir matéria-prima, ingrediente ou produto desprovido de comprovação de procedência sanitária oficial.',
    gravidade: 'grave',
    tema: 'Trânsito e Procedência',
    artigosRelacionados: ['Art. 67/68 XI', 'Art. 117', 'Art. 120'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Apreensão cautelar imediata e inutilização ou aproveitamento condicional; despesas correm por conta do detentor/transportador (Art. 120 parágrafo único).',
  },
  {
    inciso: 'XXI',
    numero: 21,
    descricao:
      'Utilizar processo, substância, ingrediente, aditivo ou coadjuvante de tecnologia não autorizado pela legislação específica ou em quantidades acima dos limites permitidos, comprometendo a inocuidade, a identidade ou a qualidade do produto.',
    gravidade: 'grave',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 8º', 'Art. 45 I', 'Art. 123'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Se comprometer gravemente a saúde pública, pode ensejar reclassificação para infração gravíssima (Art. 130 § 5º) e recall obrigatório.',
  },
  {
    inciso: 'XXII',
    numero: 22,
    descricao:
      'Adquirir, manipular, expedir ou distribuir produtos de origem animal elaborados em estabelecimentos não registrados no SIM ou sem a devida equivalência sanitária reconhecida.',
    gravidade: 'grave',
    tema: 'Trânsito e Procedência',
    artigosRelacionados: ['Art. 2º § 4º', 'Art. 44 § 3º', 'Art. 115'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Envolve combate à clandestinidade; requer atuação articulada com VISA e órgãos de segurança pública (Art. 4º § 2º e Art. 129 § 2º).',
  },
  {
    inciso: 'XXIII',
    numero: 23,
    descricao:
      'Utilizar, expor à venda ou expedir produtos com prazo de validade vencido ou em desacordo com os critérios de conservação térmica estabelecidos.',
    gravidade: 'grave',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 84', 'Art. 98', 'Art. 120'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Art. 98 proíbe expressamente recuperação de temperatura (recongelamento/resfriamento corretivo) após quebra da cadeia de frio, impondo apreensão imediata.',
  },
  {
    inciso: 'XXIV',
    numero: 24,
    descricao:
      'Sonegar ou ocultar ao SIM ou ao consumidor informações de interesse sanitário ou regulatório, inclusive dados sobre produção primária, abate, movimentação de produtos ou riscos à saúde pública.',
    gravidade: 'grave',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 88 § 2º', 'Art. 146'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'A omissão de comunicação imediata de risco à saúde pública agrava a responsabilidade e impede redução por boa-fé.',
  },
  {
    inciso: 'XXV',
    numero: 25,
    descricao:
      'Expedir para comércio estadual ou interestadual produtos elaborados sem observância das normas de equivalência ou certificação sanitária aplicáveis.',
    gravidade: 'grave',
    tema: 'Trânsito e Procedência',
    artigosRelacionados: ['Art. 2º § 6º', 'Art. 115 §§ 1º e 2º'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Comércio intermunicipal exige adesão ao SUSAF-RS ou consórcio; interestadual exige integração ao SISBI-POA/SUASA.',
  },
  {
    inciso: 'XXVI',
    numero: 26,
    descricao:
      'Embaraçar a ação de servidor fiscal do SIM no exercício de suas funções, visando dificultar, retardar, impedir, restringir ou burlar os trabalhos de fiscalização.',
    gravidade: 'grave',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 11 § 3º', 'Art. 122', 'Art. 131 VI', 'Art. 132 § 2º'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Atenção: Art. 132 § 2º autoriza agravamento da multa até o limite máximo de 500 URMs nos casos de embaraço ou resistência à ação fiscal, além de suspensão de até 90 dias (Art. 131 VI) e requisição de apoio policial.',
  },
  {
    inciso: 'XXVII',
    numero: 27,
    descricao:
      'Descumprir os Programas de Autocontrole (PAC), incluindo Boas Práticas de Fabricação (BPF), Procedimento Padrão de Higiene Operacional (PPHO) e Análise de Perigos e Pontos Críticos de Controle (APPCC).',
    gravidade: 'grave',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 87', 'Art. 88', 'Art. 89'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Para pequeno porte e agroindústria artesanal, a profundidade dos PAC deve observar proporcionalidade ao risco (Art. 88 § 1º). Cabe TAC para adequação complexa se não houver risco iminente.',
  },
  {
    inciso: 'XXVIII',
    numero: 28,
    descricao:
      'Comercializar produtos de animais exóticos, silvestres ou de caça sem autorização específica do SIM, ou expandir as atividades ou instalações do estabelecimento sem o devido registro ou atualização.',
    gravidade: 'grave',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 6º XV-XVI', 'Art. 12 § 1º', 'Art. 40'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: true,
    observacaoJuridica:
      'Estabelecimento com múltiplas atividades deve cumprir exigências de cada classificação e declará-las expressamente (Art. 12 § 1º).',
  },
  {
    inciso: 'XXIX',
    numero: 29,
    descricao:
      'Deixar de apresentar produtos de origem animal sujeitos à reinspeção obrigatória no local autorizado, ou expedir e comercializar tais produtos antes da realização da reinspeção.',
    gravidade: 'grave',
    tema: 'Trânsito e Procedência',
    artigosRelacionados: ['Art. 67/68 VIII', 'Art. 96', 'Art. 97'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Produtos devolvidos ou oriundos de outros estabelecimentos exigem local próprio de reinspeção (Art. 67/68 VIII).',
  },
  {
    inciso: 'XXX',
    numero: 30,
    descricao:
      'Utilizar de forma irregular ou inserir informações ou documentação falsas, enganosas ou inexatas nos sistemas, formulários ou cadastros do SIM.',
    gravidade: 'grave',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 19', 'Art. 129 XLV', 'Art. 132 § 2º'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Concorre potencialmente com os incisos XLV/XLVIII (gravíssima) e envio de indícios ao Ministério Público (Art. 144 § 1º).',
  },
  {
    inciso: 'XXXI',
    numero: 31,
    descricao:
      'Receber, manipular, beneficiar, industrializar, fracionar, conservar, armazenar, acondicionar, embalar, rotular ou expedir produtos de origem animal sem possuir registro no órgão de fiscalização competente.',
    gravidade: 'grave',
    tema: 'Registro e Alterações',
    artigosRelacionados: ['Art. 18', 'Art. 129 § 2º'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Caracteriza clandestinidade industrial; enseja interdição e apreensão total de matérias-primas e produtos.',
  },
  {
    inciso: 'XXXII',
    numero: 32,
    descricao:
      'Deixar de realizar os tratamentos de destinação industrial ou de aproveitamento condicional previstos neste Decreto ou em normas complementares, ou não dar a destinação adequada aos produtos condenados.',
    gravidade: 'grave',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 67/68 IX', 'Art. 118', 'Art. 125'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Trânsito para graxaria, aproveitamento condicional ou inutilização exige Certificado Sanitário do SIM e lacre oficial (Art. 118).',
  },
  {
    inciso: 'XXXIII',
    numero: 33,
    descricao: 'Reincidir no descumprimento do cronograma oficial de análises laboratoriais de produto.',
    gravidade: 'grave',
    tema: 'Análises Laboratoriais',
    artigosRelacionados: ['Art. 101', 'Art. 111 § 1º'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Autoriza suspensão cautelar da fabricação do produto correspondente (Art. 111 § 1º).',
  },
  {
    inciso: 'XXXIV',
    numero: 34,
    descricao:
      'Praticar outras condutas que violem a inocuidade, a identidade, a qualidade ou a integridade dos produtos de origem animal, incluindo fraudes em análises fiscais ou periciais, descumprimento de rastreabilidade ou controle de resíduos.',
    gravidade: 'grave',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 6º XXX', 'Art. 93 X-XI', 'Art. 107 § 6º'],
    urmMin: 151,
    urmMax: 300,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Inclui violação/degradação da amostra de contraprova sob guarda do estabelecimento (Art. 107 § 6º).',
  },
  {
    inciso: 'XXXV',
    numero: 35,
    descricao:
      'Fabricar, expedir, comercializar ou distribuir produtos de origem animal com rotulagem falsa, enganosa ou que induza o consumidor a erro.',
    gravidade: 'gravissima',
    tema: 'Rotulagem e Embalagem',
    artigosRelacionados: ['Art. 8º parágrafo único', 'Art. 54', 'Art. 60'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Infração gravíssima: veda celebração de TAC (Art. 138 § 4º II) e gera indeferimento/suspensão imediata do registro do produto.',
  },
  {
    inciso: 'XXXVI',
    numero: 36,
    descricao:
      'Fraudar registros sujeitos à verificação pelo SIM, tais como controles de programas de autocontrole, planilhas operacionais ou resultados de análises laboratoriais.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 87', 'Art. 108', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Gera suspensão cautelar imediata (Art. 108), vedação de TAC e possível comunicação ao Ministério Público.',
  },
  {
    inciso: 'XXXVII',
    numero: 37,
    descricao:
      'Ceder, alienar, transferir ou utilizar de forma irregular lacres, marcas, carimbos, selos oficiais, rótulos ou embalagens sob controle do SIM.',
    gravidade: 'gravissima',
    tema: 'Rotulagem e Embalagem',
    artigosRelacionados: ['Art. 33', 'Art. 56', 'Art. 63', 'Art. 65'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Inclui uso de carimbos após cancelamento (Art. 56) ou transferência sem autorização excepcional do Art. 33.',
  },
  {
    inciso: 'XXXVIII',
    numero: 38,
    descricao:
      'Adulterar matéria-prima, ingrediente ou produto de origem animal, comprometendo sua identidade, integridade, composição ou qualidade.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 108', 'Art. 123', 'Art. 131 VII'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Suspensão cautelar da linha/estabelecimento (Art. 108), interdição até 180 dias se reiterada (Art. 131 VII), vedado TAC.',
  },
  {
    inciso: 'XXXIX',
    numero: 39,
    descricao:
      'Simular a legalidade sanitária de matérias-primas, ingredientes ou produtos de origem desconhecida, irregular ou não inspecionada.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 132 § 2º', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Simulação autoriza aplicação de multa no teto de 500 URMs (Art. 132 § 2º) e envio ao Ministério Público.',
  },
  {
    inciso: 'XL',
    numero: 40,
    descricao: 'Desacatar, intimidar, ameaçar, agredir ou tentar subornar servidor do SIM.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 11 § 3º', 'Art. 132 § 2º', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Requisição imediata de força policial, multa agravável até 500 URMs e comunicação obrigatória ao Ministério Público por ilícito penal.',
  },
  {
    inciso: 'XLI',
    numero: 41,
    descricao:
      'Produzir, armazenar ou expedir produtos que representem risco à saúde pública, tais como contaminação microbiológica ou presença de contaminantes acima dos limites legais.',
    gravidade: 'gravissima',
    tema: 'Análises Laboratoriais',
    artigosRelacionados: ['Art. 88 § 2º', 'Art. 106', 'Art. 109', 'Art. 123'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Impõe recall imediato, plano de ação em 5 dias úteis, suspensão cautelar e liberação apenas após Teste para Liberação (TL) aprovado.',
  },
  {
    inciso: 'XLII',
    numero: 42,
    descricao:
      'Utilizar matérias-primas ou produtos condenados, impróprios para o consumo, não inspecionados ou sem procedência conhecida na elaboração de produtos destinados à alimentação humana.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 96 § 1º', 'Art. 125', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Condenação sumária, inutilização às expensas do infrator e eventual interdição/cassação em reincidência.',
  },
  {
    inciso: 'XLIII',
    numero: 43,
    descricao:
      'Utilizar, substituir, subtrair, remover ou violar, total ou parcialmente, matéria-prima, produto, lote, rótulo ou embalagem apreendidos pelo SIM e mantidos sob custódia cautelar.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 123 I', 'Art. 135', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Violação de depósito/apreensão cautelar configura ilícito administrativo gravíssimo e possível crime contra a administração.',
  },
  {
    inciso: 'XLIV',
    numero: 44,
    descricao:
      'Deixar de realizar inspeção ante mortem e post mortem adequada para as respectivas espécies animais.',
    gravidade: 'gravissima',
    tema: 'Abate e Bem-Estar',
    artigosRelacionados: ['Art. 5º § 1º', 'Art. 67/68 VI', 'Art. 94'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Abate sem presença da inspeção oficial permanente viola o Art. 5º § 1º e Art. 94; condenação dos produtos e suspensão das atividades.',
  },
  {
    inciso: 'XLV',
    numero: 45,
    descricao: 'Fraudar documentos oficiais.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 132 § 2º', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Comunicação direta ao Ministério Público (Art. 144 § 1º) e impossibilidade de TAC.',
  },
  {
    inciso: 'XLVI',
    numero: 46,
    descricao:
      'Deixar de realizar o recolhimento (recall) de produtos que possam representar risco à saúde ou que tenham sido adulterados.',
    gravidade: 'gravissima',
    tema: 'Autocontrole e Higiene',
    artigosRelacionados: ['Art. 88 § 2º', 'Art. 106 § 2º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Obrigação imediata de comunicação ao SIM, recolhimento e suporte aos consumidores.',
  },
  {
    inciso: 'XLVII',
    numero: 47,
    descricao: 'Apor aos produtos novos prazos de validade depois de expirado o prazo original.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 53 § 3º V', 'Art. 54', 'Art. 108'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Fraude gravíssima contra o consumidor e saúde pública; suspensão cautelar imediata.',
  },
  {
    inciso: 'XLVIII',
    numero: 48,
    descricao: 'Prestar ou apresentar informações, declarações ou documentos falsos ao SIM.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 132 § 2º', 'Art. 144 § 1º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Agravamento até 500 URMs (artifício/simulação) e remessa ao Ministério Público.',
  },
  {
    inciso: 'XLIX',
    numero: 49,
    descricao:
      'Descumprir determinações sanitárias de interdição total ou parcial de instalações ou equipamentos, de suspensão de atividades ou outras imposições decorrentes de fiscalizações ou autuações, incluídas aquelas determinadas em caráter cautelar.',
    gravidade: 'gravissima',
    tema: 'Fraude, Risco e Fiscalização',
    artigosRelacionados: ['Art. 35 § 2º', 'Art. 39', 'Art. 123 II', 'Art. 131 VI-VIII'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Inclui produzir durante paralisação temporária ou após interdição; pode levar à cassação do registro (Art. 131 VIII).',
  },
  {
    inciso: 'L',
    numero: 50,
    descricao:
      'Reincidir pela segunda vez consecutiva no descumprimento do cronograma oficial de análises laboratoriais.',
    gravidade: 'gravissima',
    tema: 'Análises Laboratoriais',
    artigosRelacionados: ['Art. 101', 'Art. 111 § 2º'],
    urmMin: 301,
    urmMax: 500,
    admiteAdvertencia: false,
    admiteTacRegraGeral: false,
    observacaoJuridica:
      'Autoriza suspensão temporária do registro do estabelecimento pelo SIM (Art. 111 § 2º).',
  },
];

export interface AuditoriaMinutaItem {
  id: string;
  dispositivo: string;
  pagina: string;
  severidade: 'alta' | 'media' | 'baixa';
  titulo: string;
  textoAtual: string;
  problemaIdentificado: string;
  sugestaoRedacao: string;
}

export const AUDITORIA_MINUTA: AuditoriaMinutaItem[] = [
  {
    id: 'aud-130',
    dispositivo: 'Art. 130, §§ 1º a 4º e § 6º, I',
    pagina: 'Págs. 62–63',
    severidade: 'alta',
    titulo: 'Remissão errada nos parágrafos classificatórios das infrações',
    textoAtual:
      '§ 1º São consideradas infrações leves aquelas compreendidas nos incisos I a IV do art. 130... (§§ 2º, 3º, 4º e § 6º I também citam art. 130).',
    problemaIdentificado:
      'O rol dos incisos I a L das infrações sanitárias está no Art. 129, e não no Art. 130 (cujo caput possui apenas os incisos I a V de critérios de gradação). Em processo administrativo sancionador, esse erro de remissão pode gerar nulidade ou arguição de atipicidade pela defesa.',
    sugestaoRedacao:
      'Substituir "do art. 130" por "do art. 129" nos §§ 1º, 2º, 3º e 4º do art. 130, e "caput do art. 130" por "caput do art. 129" no inciso I do § 6º do art. 130.',
  },
  {
    id: 'aud-132',
    dispositivo: 'Art. 132, caput e § 1º',
    pagina: 'Pág. 64',
    severidade: 'alta',
    titulo: 'Remissão circular no caput do Art. 132 e remissão deslocada no § 1º',
    textoAtual:
      'Art. 132 Os valores das multas de que trata o inciso II do caput do art. 132... / § 1º ...observará a classe de infração correspondente na forma do art. 131.',
    problemaIdentificado:
      'A penalidade de multa está prevista no inciso II do caput do Art. 131 (não do próprio Art. 132). Da mesma forma, a classificação da infração (leve, moderada, grave, gravíssima) está no Art. 130 (não no Art. 131).',
    sugestaoRedacao:
      'Alterar o caput para "inciso II do caput do art. 131 deste Decreto" e a parte final do § 1º para "na forma do art. 130".',
  },
  {
    id: 'aud-67',
    dispositivo: 'Art. 67 / Art. 68 (Numeração duplicada)',
    pagina: 'Págs. 37–38',
    severidade: 'alta',
    titulo: 'Rótulo duplo "Art. 67 Art. 68." seguido de outro "Art. 68"',
    textoAtual:
      'Pág. 37: "Art. 67 Art. 68. Os responsáveis pelos estabelecimentos registrados..." | Pág. 38: "Art. 68 Não será autorizado o funcionamento..."',
    problemaIdentificado:
      'Há dois artigos identificados como Art. 68 e um prefixo "Art. 67" colado ao primeiro. Além de quebrar a sequência numérica do decreto, compromete a remissão do Art. 149 (que cita arts. 70 a 93).',
    sugestaoRedacao:
      'Fixar o artigo das obrigações dos responsáveis (pág. 37) exclusivamente como "Art. 67" e manter o artigo subsequente (pág. 38) como "Art. 68", revisando as remissões do Art. 149.',
  },
  {
    id: 'aud-41',
    dispositivo: 'Art. 41, caput',
    pagina: 'Pág. 24',
    severidade: 'media',
    titulo: 'Remissão circular no Art. 41 sobre reformas e alterações estruturais',
    textoAtual:
      'Art. 41 Para a análise e aprovação prévia das alterações estruturais de que trata o art. 41, o interessado protocolará...',
    problemaIdentificado:
      'A vedação de iniciar obras sem prévia aprovação está no Art. 40, e não no próprio Art. 41.',
    sugestaoRedacao:
      'Corrigir para "das alterações estruturais de que trata o art. 40 deste Decreto".',
  },
  {
    id: 'aud-16',
    dispositivo: 'Art. 16, §§ 3º e 4º',
    pagina: 'Pág. 13',
    severidade: 'media',
    titulo: 'Parágrafos 3º e 4º duplicados para Unidade de Beneficiamento de Leite',
    textoAtual:
      '§ 3º Entende-se por Unidade de Beneficiamento de Leite e Derivados... / § 4º Para os fins deste Decreto, entende-se por unidade de beneficiamento de leite e derivados...',
    problemaIdentificado:
      'Os dois parágrafos possuem conteúdo praticamente idêntico definindo o mesmo tipo de estabelecimento (Unidade de Beneficiamento de Leite e Derivados), gerando redundância normativa.',
    sugestaoRedacao:
      'Suprimir o § 3º (ou unificar com o § 4º) e renumerar os §§ 5º, 6º e 7º do Art. 16.',
  },
  {
    id: 'aud-64',
    dispositivo: 'Art. 63 § 1º vs. Ilustração do Modelo 3 e legenda do Modelo 4',
    pagina: 'Págs. 33, 35 e 36',
    severidade: 'baixa',
    titulo: 'Divergência entre texto dos carimbos e diagramas gráficos',
    textoAtual:
      'Pág. 35 traz o texto "MODELO 4" isolado no rodapé sem imagem, enquanto a figura do Modelo 4 está no topo da pág. 36; o desenho do Modelo 3 inclui arco externo "SECRETARIA MUNICIPAL DE DESENVOLVIMENTO RURAL" não listado no Art. 63 § 1º.',
    problemaIdentificado:
      'Pode gerar dúvida nas gráficas e estabelecimentos sobre se a frase "Secretaria Municipal de Desenvolvimento Rural" é obrigatória nos rótulos pequenos (1 cm a 5 cm) do Modelo 3.',
    sugestaoRedacao:
      'Manter a legenda "MODELO 4" junto à respectiva figura na pág. 36 e esclarecer no Art. 64 III se o arco externo institucional integra ou é facultativo no Modelo 3 (especialmente na variação de 1 cm).',
  },
  {
    id: 'aud-19-ref',
    dispositivo: 'Art. 21 § 10 e Art. 33 § 2º (remissão ao § 4º do art. 19)',
    pagina: 'Págs. 21 e 22',
    severidade: 'media',
    titulo: 'Remissão ao § 4º do Art. 19 em vez do § 4º do Art. 18',
    textoAtual:
      'observado, neste último caso, o disposto no § 4º do art. 19 deste Decreto... (também repetido no Art. 33 § 2º e Art. 53 § 3º II).',
    problemaIdentificado:
      'O Art. 19 possui apenas um Parágrafo único (Requerimento Eletrônico). A regra que vincula o registro de agroindústria familiar ao CPF + CAF vigente está no § 4º do Art. 18.',
    sugestaoRedacao:
      'Substituir "§ 4º do art. 19" por "§ 4º do art. 18" nos arts. 30 § 10, 33 § 2º e 53 § 3º II.',
  },
];

export type CategoriaEstabelecimento =
  | 'abatedouro_frigorifico'
  | 'unidade_carnes'
  | 'abatedouro_pescado'
  | 'unidade_pescado'
  | 'unidade_ovos'
  | 'granja_leiteira'
  | 'posto_refrigeracao'
  | 'unidade_leite'
  | 'queijaria'
  | 'microqueijaria'
  | 'unidade_abelhas'
  | 'comercio_varejista';

export interface CategoriaInfo {
  id: CategoriaEstabelecimento;
  nome: string;
  grupo: 'Carnes' | 'Pescado' | 'Ovos' | 'Leite' | 'Abelhas' | 'Varejo';
  artigo: string;
  inspecao: 'permanente' | 'periodica' | 'visa';
  carimboModelo: string;
  resumoRegras: string;
}

export const CATEGORIAS_ESTABELECIMENTO: CategoriaInfo[] = [
  {
    id: 'abatedouro_frigorifico',
    nome: 'Abatedouro Frigorífico (Carnes)',
    grupo: 'Carnes',
    artigo: 'Art. 13, I',
    inspecao: 'permanente',
    carimboModelo: 'Modelo 1 (7×5 cm) ou Modelo 2 (5×3 cm)',
    resumoRegras:
      'Exige inspeção permanente ante e post mortem (Art. 5º § 1º), bem-estar animal (Art. 90), aviso prévio de 24h para abate (Art. 67/68 VI), esterilizador ≥ 82,2 °C (Art. 86) e controle de MER.',
  },
  {
    id: 'unidade_carnes',
    nome: 'Unidade de Beneficiamento de Carne e Produtos Cárneos',
    grupo: 'Carnes',
    artigo: 'Art. 13, II',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 (Circular 1–5 cm) ou etiqueta/lacre (peças)',
    resumoRegras:
      'Recepção, manipulação, industrialização de comestíveis, rotulagem e expedição. Vedada recuperação térmica após quebra da cadeia do frio (Art. 98).',
  },
  {
    id: 'abatedouro_pescado',
    nome: 'Abatedouro Frigorífico de Pescado',
    grupo: 'Pescado',
    artigo: 'Art. 14, I',
    inspecao: 'permanente',
    carimboModelo: 'Modelo 3 (Circular) — dispensada carimbagem direta se embalagem inviolável',
    resumoRegras:
      'Abate de pescado e anfíbios com instalações de frio industrial, gelo de água potável (Art. 83) e indicação de espécie comum/científica no rótulo (Art. 57 § 1º).',
  },
  {
    id: 'unidade_pescado',
    nome: 'Unidade de Beneficiamento de Pescado',
    grupo: 'Pescado',
    artigo: 'Art. 14, II',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 no rótulo (dispensado carimbo direto no pescado — Art. 66 II)',
    resumoRegras:
      'Recepção, lavagem, manipulação, acondicionamento e eventual industrialização. Rótulo com denominação comum e científica quando exigida.',
  },
  {
    id: 'unidade_ovos',
    nome: 'Unidade de Beneficiamento de Ovos e Derivados',
    grupo: 'Ovos',
    artigo: 'Art. 15, I',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 no estojo/embalagem comercial (dispensado no ovo — Art. 66 III)',
    resumoRegras:
      'Dispensa etapa de classificação se receber ovos já classificados em estabelecimento registrado (Art. 15 § 2º). Dispensa industrialização se expedir apenas in natura (Art. 15 § 3º).',
  },
  {
    id: 'granja_leiteira',
    nome: 'Granja Leiteira',
    grupo: 'Leite',
    artigo: 'Art. 16, I',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 (Circular)',
    resumoRegras:
      'Produção, pré-beneficiamento, envase e derivados lácteos a partir de leite exclusivo de sua produção. Obrigatório plano de gerenciamento de resíduos e efluentes (Art. 16 § 7º).',
  },
  {
    id: 'posto_refrigeracao',
    nome: 'Posto de Refrigeração de Leite',
    grupo: 'Leite',
    artigo: 'Art. 16, II',
    inspecao: 'periodica',
    carimboModelo: 'Lacre oficial numerado em tanques isotérmicos (Art. 66 parágrafo único)',
    resumoRegras:
      'Intermediário entre propriedades e unidades de beneficiamento. Transporte a granel exige lacre numerado SIM em válvulas, portas e escotilhas.',
  },
  {
    id: 'unidade_leite',
    nome: 'Unidade de Beneficiamento de Leite e Derivados',
    grupo: 'Leite',
    artigo: 'Art. 16, III/IV',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 (Circular)',
    resumoRegras:
      'Recepção, pré-beneficiamento, envase, fabricação e maturação de derivados, inclusive recebendo leite de terceiros. Obrigatório plano de resíduos (Art. 16 § 7º).',
  },
  {
    id: 'queijaria',
    nome: 'Queijaria',
    grupo: 'Leite',
    artigo: 'Art. 16, IV',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 (Circular)',
    resumoRegras:
      'Fabricação e maturação de queijos. Se não realizar processamento completo, deve encaminhar a uma unidade de beneficiamento (Art. 16 § 6º). Obrigatório plano de resíduos.',
  },
  {
    id: 'microqueijaria',
    nome: 'Microqueijaria Artesanal (≤ 250 L/dia)',
    grupo: 'Leite',
    artigo: 'Art. 16, V e § 5º',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 (Circular)',
    resumoRegras:
      'Pequeno porte com estrutura simplificada. Volume máximo de processamento de até 250 L/dia de leite obtido EXCLUSIVAMENTE em propriedade própria — vedado leite de terceiros.',
  },
  {
    id: 'unidade_abelhas',
    nome: 'Unidade de Beneficiamento de Produtos de Abelhas',
    grupo: 'Abelhas',
    artigo: 'Art. 17, I',
    inspecao: 'periodica',
    carimboModelo: 'Modelo 3 (Circular)',
    resumoRegras:
      'Recepção, classificação, beneficiamento ou extração de matérias-primas de produtores. Rótulos devem conter advertência obrigatória para menores de 1 ano (Art. 61).',
  },
  {
    id: 'comercio_varejista',
    nome: 'Comércio Varejista (Açougue, Supermercado, Consumo)',
    grupo: 'Varejo',
    artigo: 'Art. 4º § 1º e Art. 99',
    inspecao: 'visa',
    carimboModelo: 'Não possui carimbo SIM próprio',
    resumoRegras:
      'Fiscalização higiênico-sanitária de armazenamento, fracionamento no balcão e exposição compete EXCLUSIVAMENTE à Vigilância Sanitária Municipal (VISA). SIM atua apenas de forma supletiva/articulada (Art. 99 e 113).',
  },
];

export type SituacaoEventoId =
  | 'novo_registro_viabilidade'
  | 'novo_registro_prazo_expirado'
  | 'transferencia_sem_comunicacao'
  | 'transferencia_com_uso_rotulos'
  | 'paralisacao_temporaria'
  | 'reforma_sem_alteracao_fluxo'
  | 'reforma_sem_aprovacao_previa'
  | 'mudanca_endereco'
  | 'adequacao_pos_publicacao'
  | 'comercio_intermunicipal_sem_equivalencia'
  | 'microqueijaria_leite_terceiros_ou_excesso'
  | 'agua_nao_conforme'
  | 'analise_fiscal_produto_perecivel'
  | 'atraso_cronograma_analises'
  | 'quebra_cadeia_frio_recongelamento'
  | 'abate_sem_inspecao_ou_aviso'
  | 'rotulagem_irregular_ou_leite_cru'
  | 'fraude_adulteracao_ou_embaraco'
  | 'atuacao_varejo_conflito_visa';

export interface SimulationInput {
  nomeEstabelecimento: string;
  naturezaJuridica: 'agroindustria_familiar_caf' | 'mei_epp' | 'empresa_geral';
  categoria: CategoriaEstabelecimento;
  multiplasAtividades: boolean;
  areaUtilM2: number;
  volumeLeiteDia: number;
  registroPrevio: 'nenhum' | 'sim_camaqua' | 'sie_rs' | 'sif_mapa' | 'outro_sim_equivalente';
  aderidoSusafRs: boolean;
  aderidoSisbiPoa: boolean;
  ambitoComercial: 'municipal' | 'intermunicipal_rs' | 'interestadual' | 'varejo_balcao';
  eventos: SituacaoEventoId[];
  duracaoParalisacaoDias: number;
  horasDesdeCienciaLaudo: number;
  validadeProdutoDias: number;
  tipoAnalise: 'microbiologica' | 'fisico_quimica';
  conduta: 'culposa_boa_fe' | 'dolosa_ma_fe';
  riscoIminenteSaude: boolean;
  reincidencia: 'primario' | 'generica_2anos' | 'especifica_2anos' | 'segunda_consecutiva_analise';
  tentativaEmbaracoOuArtilugio: boolean;
  valorUrmReais: number;
}

export interface CenarioPredefinido {
  id: string;
  titulo: string;
  categoriaTag: string;
  resumo: string;
  input: SimulationInput;
}

export const CENARIOS_PREDEFINIDOS: CenarioPredefinido[] = [
  {
    id: 'microqueijaria-excesso',
    titulo: 'Microqueijaria familiar processando leite de vizinho e acima de 250 L/dia',
    categoriaTag: 'Enquadramento e Leite',
    resumo:
      'Testa os limites do Art. 16 § 5º, Art. 29 (agroindústria de pequeno porte) e os efeitos da infração moderada vs. redução de multa pelo SUSAF-RS.',
    input: {
      nomeEstabelecimento: 'Queijaria Sítio Bela Vista',
      naturezaJuridica: 'agroindustria_familiar_caf',
      categoria: 'microqueijaria',
      multiplasAtividades: false,
      areaUtilM2: 140,
      volumeLeiteDia: 320,
      registroPrevio: 'sim_camaqua',
      aderidoSusafRs: true,
      aderidoSisbiPoa: false,
      ambitoComercial: 'municipal',
      eventos: ['microqueijaria_leite_terceiros_ou_excesso', 'rotulagem_irregular_ou_leite_cru'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 24,
      validadeProdutoDias: 30,
      tipoAnalise: 'microbiologica',
      conduta: 'culposa_boa_fe',
      riscoIminenteSaude: false,
      reincidencia: 'primario',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    },
  },
  {
    id: 'abatedouro-agua-abate',
    titulo: 'Abatedouro com água não conforme e abate sem inspeção permanente',
    categoriaTag: 'Risco Sanitário Crítico',
    resumo:
      'Avalia a cumulação de suspensão cautelar integral por água fora do padrão (Art. 110) e infração gravíssima de abate sem inspeção ante/post mortem (Art. 129 XLIV).',
    input: {
      nomeEstabelecimento: 'Frigorífico Passo do Salso Ltda.',
      naturezaJuridica: 'empresa_geral',
      categoria: 'abatedouro_frigorifico',
      multiplasAtividades: false,
      areaUtilM2: 680,
      volumeLeiteDia: 0,
      registroPrevio: 'sim_camaqua',
      aderidoSusafRs: false,
      aderidoSisbiPoa: false,
      ambitoComercial: 'municipal',
      eventos: ['agua_nao_conforme', 'abate_sem_inspecao_ou_aviso'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 12,
      validadeProdutoDias: 15,
      tipoAnalise: 'microbiologica',
      conduta: 'dolosa_ma_fe',
      riscoIminenteSaude: true,
      reincidencia: 'primario',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    },
  },
  {
    id: 'transferencia-rotulos',
    titulo: 'Venda de estabelecimento com uso de estoque remanescente de rótulos',
    categoriaTag: 'Ciclo Registral',
    resumo:
      'Simula o impacto jurídico da alienação de agroindústria (Arts. 30 a 33): responsabilidade solidária, prazo de 30 dias úteis e transição excepcional de 180 dias para embalagens.',
    input: {
      nomeEstabelecimento: 'Embutidos Tradição Gaúcha EPP',
      naturezaJuridica: 'mei_epp',
      categoria: 'unidade_carnes',
      multiplasAtividades: false,
      areaUtilM2: 210,
      volumeLeiteDia: 0,
      registroPrevio: 'sim_camaqua',
      aderidoSusafRs: true,
      aderidoSisbiPoa: false,
      ambitoComercial: 'intermunicipal_rs',
      eventos: ['transferencia_com_uso_rotulos'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 24,
      validadeProdutoDias: 60,
      tipoAnalise: 'fisico_quimica',
      conduta: 'culposa_boa_fe',
      riscoIminenteSaude: false,
      reincidencia: 'primario',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    },
  },
  {
    id: 'reforma-e-endereco',
    titulo: 'Reforma iniciada sem projeto prévio vs. regra simplificada',
    categoriaTag: 'Obras e Projetos',
    resumo:
      'Demonstra as consequências do Art. 40 (embargo/interdição e multa leve Art. 129 I) e as possibilidades de regularização ou TAC.',
    input: {
      nomeEstabelecimento: 'Entreposto de Ovos Santa Rita',
      naturezaJuridica: 'mei_epp',
      categoria: 'unidade_ovos',
      multiplasAtividades: false,
      areaUtilM2: 190,
      volumeLeiteDia: 0,
      registroPrevio: 'sim_camaqua',
      aderidoSusafRs: false,
      aderidoSisbiPoa: false,
      ambitoComercial: 'municipal',
      eventos: ['reforma_sem_aprovacao_previa'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 24,
      validadeProdutoDias: 30,
      tipoAnalise: 'fisico_quimica',
      conduta: 'culposa_boa_fe',
      riscoIminenteSaude: false,
      reincidencia: 'primario',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    },
  },
  {
    id: 'laudo-contraprova-perecivel',
    titulo: 'Laudo fiscal microbiológico desfavorável e pedido de contraprova',
    categoriaTag: 'Laboratório e Defesa',
    resumo:
      'Testa a exceção de triplicata do Art. 103 § 3º (análise microbiológica / validade < 45 dias), prazo preclusivo de 48h, recall e Teste para Liberação (TL).',
    input: {
      nomeEstabelecimento: 'Laticínios Arroio Duro',
      naturezaJuridica: 'empresa_geral',
      categoria: 'unidade_leite',
      multiplasAtividades: false,
      areaUtilM2: 450,
      volumeLeiteDia: 4000,
      registroPrevio: 'sim_camaqua',
      aderidoSusafRs: false,
      aderidoSisbiPoa: false,
      ambitoComercial: 'municipal',
      eventos: ['analise_fiscal_produto_perecivel', 'atraso_cronograma_analises'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 60,
      validadeProdutoDias: 25,
      tipoAnalise: 'microbiologica',
      conduta: 'culposa_boa_fe',
      riscoIminenteSaude: true,
      reincidencia: 'generica_2anos',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    },
  },
  {
    id: 'sie-varejo-competencia',
    titulo: 'Estabelecimento com SIE/RS e conflito de fiscalização em açougue varejista',
    categoriaTag: 'Competência e Isenção',
    resumo:
      'Verifica a isenção de registro/fiscalização industrial pelo SIM (Art. 2º §§ 2º–3º) frente à competência exclusiva da VISA no balcão varejista (Art. 4º § 1º).',
    input: {
      nomeEstabelecimento: 'Casa de Carnes Central & Distribuidora',
      naturezaJuridica: 'empresa_geral',
      categoria: 'comercio_varejista',
      multiplasAtividades: false,
      areaUtilM2: 310,
      volumeLeiteDia: 0,
      registroPrevio: 'sie_rs',
      aderidoSusafRs: false,
      aderidoSisbiPoa: false,
      ambitoComercial: 'varejo_balcao',
      eventos: ['atuacao_varejo_conflito_visa', 'quebra_cadeia_frio_recongelamento'],
      duracaoParalisacaoDias: 0,
      horasDesdeCienciaLaudo: 12,
      validadeProdutoDias: 20,
      tipoAnalise: 'microbiologica',
      conduta: 'culposa_boa_fe',
      riscoIminenteSaude: true,
      reincidencia: 'primario',
      tentativaEmbaracoOuArtilugio: false,
      valorUrmReais: 5.5,
    },
  },
];

export const EVENTOS_DISPONIVEIS: Array<{
  id: SituacaoEventoId;
  grupo: 'Registro e Estrutura' | 'Operação, Higiene e Trânsito' | 'Laboratório e Fiscalização';
  titulo: string;
  resumo: string;
}> = [
  {
    id: 'novo_registro_viabilidade',
    grupo: 'Registro e Estrutura',
    titulo: 'Solicitação de novo registro inicial no SIM',
    resumo: 'Avalia trâmite eletrônico (Arts. 18–28), enquadramento em pequeno porte e qualificação prévia.',
  },
  {
    id: 'novo_registro_prazo_expirado',
    grupo: 'Registro e Estrutura',
    titulo: 'Processo de registro parado há mais de 6 meses sem Vistoria Final',
    resumo: 'Verifica hipótese de encerramento e arquivamento (Art. 28 § 4º).',
  },
  {
    id: 'transferencia_sem_comunicacao',
    grupo: 'Registro e Estrutura',
    titulo: 'Venda, locação ou arrendamento sem requerer transferência',
    resumo: 'Responsabilidade contínua do titular anterior e prazo de 30 dias úteis (Art. 30).',
  },
  {
    id: 'transferencia_com_uso_rotulos',
    grupo: 'Registro e Estrutura',
    titulo: 'Transferência de titularidade com pedido de uso de estoque de rótulos',
    resumo: 'Cancelamento automático de rótulos anteriores e transição excepcional de 180 dias (Arts. 32–33).',
  },
  {
    id: 'paralisacao_temporaria',
    grupo: 'Registro e Estrutura',
    titulo: 'Paralisação temporária das atividades',
    resumo: 'Limites de 180 + 180 dias, vedação produtiva, vistoria de retomada e risco de cancelamento (Arts. 34–39).',
  },
  {
    id: 'reforma_sem_alteracao_fluxo',
    grupo: 'Registro e Estrutura',
    titulo: 'Reforma interna sem alterar fluxo, capacidade ou controle sanitário',
    resumo: 'Verifica dispensa de projeto arquitetônico completo (Art. 41 § 1º).',
  },
  {
    id: 'reforma_sem_aprovacao_previa',
    grupo: 'Registro e Estrutura',
    titulo: 'Início de obra de ampliação ou reforma sem aprovação prévia do SIM',
    resumo: 'Aplica vedação do Art. 40, embargo e infração leve do Art. 129 I.',
  },
  {
    id: 'mudanca_endereco',
    grupo: 'Registro e Estrutura',
    titulo: 'Mudança de endereço do estabelecimento registrado',
    resumo: 'Cancelamento obrigatório do registro original e exigência de novo processo completo (Art. 43).',
  },
  {
    id: 'adequacao_pos_publicacao',
    grupo: 'Registro e Estrutura',
    titulo: 'Estabelecimento já registrado adaptando-se às novas exigências do Decreto',
    resumo: 'Prazo transitório de 1 ano previsto no Art. 149.',
  },
  {
    id: 'comercio_intermunicipal_sem_equivalencia',
    grupo: 'Operação, Higiene e Trânsito',
    titulo: 'Comercialização fora do município sem equivalência SUSAF-RS / SISBI-POA',
    resumo: 'Restrição territorial do Art. 2º §§ 5º–6º, Art. 115 e infração grave (Art. 129 XXV).',
  },
  {
    id: 'microqueijaria_leite_terceiros_ou_excesso',
    grupo: 'Operação, Higiene e Trânsito',
    titulo: 'Microqueijaria recebendo leite de terceiros ou excedendo 250 L/dia',
    resumo: 'Violação dos limites do Art. 16 § 5º e capacidade produtiva (Art. 68 § 3º / Art. 129 VII).',
  },
  {
    id: 'quebra_cadeia_frio_recongelamento',
    grupo: 'Operação, Higiene e Trânsito',
    titulo: 'Quebra da cadeia de frio ou tentativa de recongelamento corretivo',
    resumo: 'Vedação expressa do Art. 98, apreensão imediata e infração grave (Art. 129 XXIII).',
  },
  {
    id: 'abate_sem_inspecao_ou_aviso',
    grupo: 'Operação, Higiene e Trânsito',
    titulo: 'Realização de abate sem inspeção veterinária permanente / aviso prévio 24h',
    resumo: 'Violação ao Art. 5º § 1º, Art. 67/68 VI, Art. 94 e infração gravíssima (Art. 129 XLIV).',
  },
  {
    id: 'rotulagem_irregular_ou_leite_cru',
    grupo: 'Operação, Higiene e Trânsito',
    titulo: 'Rótulo sem aprovação prévia ou sem advertência obrigatória (leite cru / mel / alergênicos)',
    resumo: 'Incidência dos Arts. 53–61 e enquadramento nos incisos V ou X do Art. 129.',
  },
  {
    id: 'atuacao_varejo_conflito_visa',
    grupo: 'Operação, Higiene e Trânsito',
    titulo: 'Atividade em comércio varejista ou produto com SIE/SIF sob fiscalização local',
    resumo: 'Delimitação legal entre competência do SIM, VISA Municipal, SIE e SIF (Arts. 2º §§ 2º–4º, 4º § 1º, 99).',
  },
  {
    id: 'agua_nao_conforme',
    grupo: 'Laboratório e Fiscalização',
    titulo: 'Análise de água de abastecimento fora dos padrões de potabilidade',
    resumo: 'Suspensão cautelar obrigatória de toda a produção até nova análise oficial (Art. 110).',
  },
  {
    id: 'analise_fiscal_produto_perecivel',
    grupo: 'Laboratório e Fiscalização',
    titulo: 'Resultado fiscal insatisfatório em produto e pedido de perícia de contraprova',
    resumo: 'Avalia triplicata (Art. 103 § 3º), prazo preclusivo de 48h (Art. 107), recall e TL.',
  },
  {
    id: 'atraso_cronograma_analises',
    grupo: 'Laboratório e Fiscalização',
    titulo: 'Não apresentação das análises periódicas do cronograma oficial',
    resumo: 'Escalonamento progressivo: Leve (IV) → Grave (XXXIII) → Gravíssima (L) (Art. 111).',
  },
  {
    id: 'fraude_adulteracao_ou_embaraco',
    grupo: 'Laboratório e Fiscalização',
    titulo: 'Adulteração, fraude documental, violação de lacre ou embaraço fiscal',
    resumo: 'Suspensão cautelar imediata (Art. 108), agravamento até 500 URMs e remessa ao MP (Art. 144).',
  },
];
