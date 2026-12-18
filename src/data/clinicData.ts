import heroPhysioImg from '../assets/images/hero_fisioterapia_infantil_1797595792489.jpg';
import teaNeuroImg from '../assets/images/servico_tea_neurodivergencia_1797595793223.jpg';
import pediatriaFamiliaImg from '../assets/images/servico_pediatria_familia_1797595792407.jpg';
import profPediatriaImg from '../assets/images/equipe_dra_pediatria_1797595793721.jpg';
import profFisioImg from '../assets/images/equipe_dr_fisioterapia_1797595794773.jpg';
import profNeuroImg from '../assets/images/equipe_dra_neurodivergencia_1797595795355.jpg';

export const CLINIC_INFO = {
  brandName: 'Clínica Evoluir & Cuidar',
  brandTitle: 'Clínica Evoluir & Cuidar | Clínica Multidisciplinar',
  legalName: 'Evoluir & Cuidar Clínica Multidisciplinar Ltda.',
  cnpj: '42.819.340/0001-19',
  directorName: 'Dra. Beatriz Silva',
  directorShortName: 'Dra. Beatriz Silva',
  directorSpecialty: 'Pediatria e Neurodesenvolvimento · CRM-PA 11420',
  specialtyLine: 'Fisioterapia · TEA · Síndrome de Down · Neurodivergência · Pediatria',
  valueProposition: 'Desenvolvimento infantil e cuidado multidisciplinar com acolhimento real',
  siteDescription:
    'A Clínica Evoluir & Cuidar oferece atendimento multidisciplinar humanizado e integrado em Fisioterapia Pediátrica e Neurofuncional, acompanhamento especializado para Autismo (TEA), Síndrome de Down, Neurodivergência e Pediatria, reunindo equipe qualificada em ambientes planejados para o conforto da criança e da família.',
  whatsappNumber: '5591996156672',
  whatsappDisplay: '(91) 99615-6672',
  landlineDisplay: '(91) 3000-0000',
  landlineHref: 'tel:+559130000000',
  email: 'contato@evoluirecuidar.com.br',
  instagramHandle: '@clinicaevoluirecuidar',
  instagramUrl: 'https://instagram.com/clinicaevoluirecuidar',
  youtubeChannel: 'Clínica Evoluir & Cuidar',
  youtubeUrl: 'https://www.youtube.com/results?search_query=Cl%C3%ADnica+Evoluir+e+Cuidar',
  citiesSummary: 'Shoppings Metrópole, Bosque Grão-Pará e Boulevard',
  logoSrc: '/assets/aistudio/1797592520050_ba1ecf8f.png',
  emblemSrc: '/assets/aistudio/1797592158406_ca4df4d5.png',
  faviconSrc: '/assets/aistudio/1797592165921_e1a0f11a.png',
  ogImageSrc: '/assets/aistudio/1797592170611_7dc42db8.png',
  physioSceneSrc: heroPhysioImg,
  teaSceneSrc: teaNeuroImg,
  pediatricsSceneSrc: pediatriaFamiliaImg,
  stimulationSceneSrc: '/images/servico-estimulacao-infantil.jpg',
} as const;

export interface BookingServiceGroup {
  groupLabel: string;
  options: { label: string; value: string }[];
}

export const BOOKING_SERVICE_GROUPS: BookingServiceGroup[] = [
  {
    groupLabel: 'Neurodesenvolvimento, TEA e Síndrome de Down',
    options: [
      { label: 'Atendimento para Autismo (TEA)', value: 'Atendimento para Autismo (TEA)' },
      {
        label: 'Síndrome de Down e Estimulação Precoce',
        value: 'Síndrome de Down e Estimulação Precoce',
      },
      {
        label: 'Neurodivergência (TDAH, Dislexia e Integração Sensorial)',
        value: 'Neurodivergência (TDAH, Dislexia e Integração Sensorial)',
      },
      {
        label: 'Avaliação Multidisciplinar do Desenvolvimento',
        value: 'Avaliação Multidisciplinar do Desenvolvimento',
      },
    ],
  },
  {
    groupLabel: 'Fisioterapia e Reabilitação',
    options: [
      {
        label: 'Fisioterapia Pediátrica e Neurofuncional',
        value: 'Fisioterapia Pediátrica e Neurofuncional',
      },
      {
        label: 'Fisioterapia Motora e Psicomotricidade',
        value: 'Fisioterapia Motora e Psicomotricidade',
      },
      {
        label: 'Fisioterapia Respiratória Infantil',
        value: 'Fisioterapia Respiratória Infantil',
      },
    ],
  },
  {
    groupLabel: 'Pediatria e Orientação Familiar',
    options: [
      { label: 'Pediatria e Puericultura', value: 'Pediatria e Puericultura' },
      {
        label: 'Acompanhamento Pediátrico em Neurodesenvolvimento',
        value: 'Acompanhamento Pediátrico em Neurodesenvolvimento',
      },
      { label: 'Orientação e Acolhimento Familiar', value: 'Orientação e Acolhimento Familiar' },
    ],
  },
];

export interface ClinicUnit {
  id: string;
  name: string;
  shortLabel: string;
  city: string;
  badge: string;
  address: string;
  mapQuery: string;
  hours: string;
  mapsUrl: string;
}

export const CLINIC_UNITS: ClinicUnit[] = [
  {
    id: 'metropole',
    name: 'Shopping Metrópole Ananindeua',
    shortLabel: 'Metrópole',
    city: 'Ananindeua - PA',
    badge: 'Unidade Metrópole',
    address: 'Rodovia BR-316, Km 4, s/n — Coqueiro, Ananindeua - PA, CEP 67113-901 (Piso L2 · Espaço Saúde)',
    mapQuery: 'Shopping Metrópole Ananindeua, Rod. BR-316, Km 4, Coqueiro, Ananindeua - PA',
    hours: 'Segunda a Sexta, 08h às 20h | Sábado, 09h às 16h',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shopping+Metropole+Ananindeua+PA',
  },
  {
    id: 'bosque-grao-para',
    name: 'Shopping Bosque Grão-Pará',
    shortLabel: 'Bosque Grão-Pará',
    city: 'Belém - PA',
    badge: 'Unidade Bosque Grão-Pará',
    address: 'Av. Centenário, nº 1052 — Val-de-Cans, Belém - PA, CEP 66640-150 (Ala Serviços · Térreo)',
    mapQuery: 'Shopping Bosque Grão-Pará, Av. Centenário, 1052, Val-de-Cans, Belém - PA',
    hours: 'Segunda a Sexta, 08h às 20h | Sábado, 09h às 16h',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shopping+Bosque+Grao+Para+Belem+PA',
  },
  {
    id: 'boulevard',
    name: 'Boulevard Shopping Belém',
    shortLabel: 'Boulevard',
    city: 'Belém - PA',
    badge: 'Unidade Boulevard',
    address: 'Av. Visconde de Souza Franco, nº 776 — Reduto, Belém - PA, CEP 66053-000 (Piso L3 · Torre Clínica)',
    mapQuery: 'Boulevard Shopping Belém, Av. Visconde de Souza Franco, 776, Reduto, Belém - PA',
    hours: 'Segunda a Sexta, 08h às 20h | Sábado, 09h às 16h',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Boulevard+Shopping+Belem+PA',
  },
];

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaTarget: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageSrc: string;
  imageAlt: string;
  theme: 'light-left' | 'dark-scrim';
  objectPosition: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'fisioterapia-desenvolvimento',
    kicker: 'Clínica Evoluir & Cuidar · Metrópole, Bosque Grão-Pará e Boulevard',
    title: 'Evoluir com Cuidado, Ciência e Acolhimento',
    subtitle:
      'Atendimento multidisciplinar em Fisioterapia Pediátrica, Autismo (TEA), Síndrome de Down, Neurodivergência e Pediatria com planos individualizados para cada criança e família.',
    primaryCtaLabel: 'Agendar Avaliação',
    primaryCtaTarget: '#contato',
    secondaryCtaLabel: 'Falar no WhatsApp',
    secondaryCtaHref: `https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
      'Olá! Gostaria de agendar uma avaliação na Clínica Evoluir & Cuidar.'
    )}`,
    imageSrc: heroPhysioImg,
    imageAlt:
      'Fisioterapeuta da Clínica Evoluir & Cuidar orientando criança em trave de equilíbrio sensório-motor em sala iluminada',
    theme: 'light-left',
    objectPosition: 'right center',
  },
  {
    id: 'tea-sindrome-down-neurodivergencia',
    kicker: 'Intervenção Precoce · Autismo (TEA), Síndrome de Down e Neurodivergência',
    title: 'Terapia Integrada para Autonomia e Vínculo',
    subtitle:
      'Protocolos baseados em evidências para comunicação funcional, regulação sensorial, habilidades sociais e estimulação global respeitando o ritmo de cada criança.',
    primaryCtaLabel: 'Conhecer Serviços',
    primaryCtaTarget: '#servicos',
    imageSrc: teaNeuroImg,
    imageAlt:
      'Especialista realizando atividade lúdica com blocos sensoriais e cartões visuais junto a criança com Síndrome de Down e suporte para TEA',
    theme: 'dark-scrim',
    objectPosition: 'center center',
  },
  {
    id: 'pediatria-familia',
    kicker: 'Pediatria Humanizada · Equipe Multidisciplinar Integrada',
    title: 'Pediatria e Equipe Especializada ao Lado da Família',
    subtitle:
      'Acompanhamento pediátrico contínuo, escuta atenta aos pais e integração direta com fisioterapia e intervenções em neurodesenvolvimento em Belém e Ananindeua.',
    primaryCtaLabel: 'Conhecer Profissionais',
    primaryCtaTarget: '#profissionais',
    imageSrc: pediatriaFamiliaImg,
    imageAlt:
      'Médica pediatra conversando com mãe e criança em consultório acolhedor da Clínica Evoluir & Cuidar',
    theme: 'dark-scrim',
    objectPosition: 'center center',
  },
];

export type ServiceIconType = 'physiotherapy' | 'tea' | 'down-neuro' | 'pediatrics';

export interface MedicalService {
  id: string;
  number: string;
  category: string;
  title: string;
  bookingValue: string;
  audience: string;
  shortDescription: string;
  highlights: string[];
  icon: ServiceIconType;
  imageSrc: string;
  imageAlt: string;
  featured?: boolean;
  fullDescription: string;
  indications: string[];
  includes: string[];
}

export const MEDICAL_SERVICES: MedicalService[] = [
  {
    id: 'fisioterapia',
    number: '01',
    category: 'Reabilitação e Movimento',
    title: 'Fisioterapia Pediátrica e Neurofuncional',
    bookingValue: 'Fisioterapia Pediátrica e Neurofuncional',
    audience: 'Desenvolvimento motor, equilíbrio e postura',
    shortDescription:
      'Intervenção fisioterapêutica especializada para ganho de marcos motores, tônus muscular, coordenação, equilíbrio e autonomia funcional em ambiente lúdico.',
    highlights: [
      'Fisioterapia Neurofuncional',
      'Estimulação Motora Precoce',
      'Psicomotricidade e Equilíbrio',
    ],
    icon: 'physiotherapy',
    imageSrc: heroPhysioImg,
    imageAlt: 'Sessão de fisioterapia pediátrica com trave de equilíbrio e circuito motor na Clínica Evoluir & Cuidar',
    featured: true,
    fullDescription:
      'Nossa equipe de fisioterapia atua com circuitos sensório-motores, recursos montessorianos e técnicas neurofuncionais atualizadas para fortalecer a mobilidade, postura e independência nas atividades diárias.',
    indications: [
      'Atrasos no desenvolvimento motor e aquisição de marcos (rolar, sentar, engatinhar, andar)',
      'Fisioterapia neurofuncional para Síndrome de Down, paralisia cerebral e hipotonia',
      'Treino de marcha, equilíbrio, coordenação motora ampla e fina',
      'Fisioterapia respiratória pediátrica e prevenção de complicações',
    ],
    includes: [
      'Avaliação motora funcional detalhada na primeira consulta',
      'Plano terapêutico individualizado com metas mensuráveis',
      'Orientação prática de estímulos seguros para continuidade em casa',
    ],
  },
  {
    id: 'autismo-tea',
    number: '02',
    category: 'Intervenção Especializada',
    title: 'Atendimento para Autismo (TEA)',
    bookingValue: 'Atendimento para Autismo (TEA)',
    audience: 'Comunicação, comportamento e integração sensorial',
    shortDescription:
      'Acompanhamento estruturado e afetuoso para crianças e adolescentes no espectro autista, promovendo comunicação funcional, regulação sensorial e autonomia.',
    highlights: [
      'Análise do Comportamento (ABA)',
      'Comunicação Funcional',
      'Integração Sensorial',
    ],
    icon: 'tea',
    imageSrc: teaNeuroImg,
    imageAlt: 'Terapeuta trabalhando comunicação e atividades cognitivas com criança em sala acolhedora',
    fullDescription:
      'Desenvolvemos planos terapêuticos centrados na singularidade de cada criança com TEA, conectando estratégias comportamentais, comunicação alternativa ou verbal, habilidades sociais e suporte escolar.',
    indications: [
      'Intervenção precoce para sinais iniciais de Transtorno do Espectro Autista (TEA)',
      'Desenvolvimento de comunicação funcional, atenção compartilhada e fala',
      'Manejo de seletividade alimentar, regulação emocional e autonomia diária',
      'Alinhamento contínuo com escola e cuidadores',
    ],
    includes: [
      'Salas preparadas com controle sensorial e materiais adaptados',
      'Reuniões periódicas devolutivas com pais e responsáveis',
      'Integração entre psicologia, fisioterapia e pediatria do desenvolvimento',
    ],
  },
  {
    id: 'sindrome-down-neurodivergencia',
    number: '03',
    category: 'Inclusão e Neurodesenvolvimento',
    title: 'Síndrome de Down e Neurodivergência',
    bookingValue: 'Síndrome de Down e Estimulação Precoce',
    audience: 'T21, TDAH, dislexia e perfis neurodivergentes',
    shortDescription:
      'Programas integrados de estimulação precoce para Síndrome de Down (T21) e suporte multidisciplinar para TDAH, dislexia, dispraxia e outras neurodivergências.',
    highlights: [
      'Síndrome de Down (T21)',
      'TDAH e Funções Executivas',
      'Estimulação Global Integrada',
    ],
    icon: 'down-neuro',
    imageSrc: '/images/servico-estimulacao-infantil.jpg',
    imageAlt: 'Terapeuta auxiliando criança em triângulo de Pikler durante estimulação precoce na clínica',
    fullDescription:
      'Acolhemos crianças com Síndrome de Down e perfis neurodivergentes com foco em potencialidades, estimulação cognitiva e motora precoce, fortalecimento da linguagem e suporte às demandas escolares e familiares.',
    indications: [
      'Estimulação precoce desde os primeiros meses para bebês e crianças com Síndrome de Down',
      'Apoio a funções executivas, atenção, organização e aprendizagem no TDAH',
      'Intervenção psicopedagógica e motora para dispraxia e transtornos específicos',
      'Treino de autonomia, rotina e inclusão escolar',
    ],
    includes: [
      'Plano terapêutico integrado entre diferentes especialistas',
      'Relatórios evolutivos claros para escola e acompanhamento médico',
      'Escuta acolhedora e capacitação prática para a rede familiar',
    ],
  },
  {
    id: 'pediatria',
    number: '04',
    category: 'Cuidado Médico Integral',
    title: 'Pediatria e Neurodesenvolvimento',
    bookingValue: 'Pediatria e Puericultura',
    audience: 'Da primeira infância à adolescência',
    shortDescription:
      'Consultas pediátricas com tempo de escuta ampliado, puericultura, rastreio precoce de marcos do neurodesenvolvimento e coordenação do cuidado multidisciplinar.',
    highlights: [
      'Puericultura Humanizada',
      'Rastreio do Neurodesenvolvimento',
      'Coordenação Multidisciplinar',
    ],
    icon: 'pediatrics',
    imageSrc: pediatriaFamiliaImg,
    imageAlt: 'Pediatra realizando atendimento humanizado com criança e mãe na Clínica Evoluir & Cuidar',
    featured: true,
    fullDescription:
      'A Pediatria na Clínica Evoluir & Cuidar acompanha o crescimento físico, nutricional, imunológico e neuropsicomotor da criança em diálogo próximo com fisioterapeutas e terapeutas do desenvolvimento.',
    indications: [
      'Consultas de puericultura e acompanhamento de rotina desde o nascimento',
      'Avaliação de marcos do neurodesenvolvimento, sono, alimentação e comportamento',
      'Seguimento clínico especializado para crianças com TEA, Síndrome de Down e neurodivergências',
      'Orientação parental baseada em evidências e acolhimento sem pressa',
    ],
    includes: [
      'Prontuário integrado à equipe multidisciplinar da clínica',
      'Encaminhamento coordenado entre especialidades nas três unidades',
      'Canal direto de acompanhamento e orientações via WhatsApp',
    ],
  },
];

export interface ClinicProfessional {
  id: string;
  name: string;
  credential: string;
  specialty: string;
  serviceBookingValue: string;
  unitsSummary: string;
  bio: string;
  focusAreas: string[];
  imageSrc: string;
  imageAlt: string;
}

export const CLINIC_PROFESSIONALS: ClinicProfessional[] = [
  {
    id: 'dra-beatriz-silva',
    name: 'Dra. Beatriz Silva',
    credential: 'CRM-PA 11420',
    specialty: 'Pediatria e Neurodesenvolvimento Infantil',
    serviceBookingValue: 'Pediatria e Puericultura',
    unitsSummary: 'Boulevard e Bosque Grão-Pará',
    bio: 'Médica pediatra com atuação dedicada ao acompanhamento de puericultura, rastreio precoce de TEA e suporte clínico integrado para crianças com Síndrome de Down e neurodivergências.',
    focusAreas: ['Pediatria', 'Puericultura', 'Neurodesenvolvimento'],
    imageSrc: profPediatriaImg,
    imageAlt: 'Dra. Beatriz Silva, médica pediatra e especialista em neurodesenvolvimento da Clínica Evoluir & Cuidar',
  },
  {
    id: 'dr-andre-almeida',
    name: 'Dr. André Almeida',
    credential: 'CREFITO-12 218490-F',
    specialty: 'Fisioterapia Pediátrica e Neurofuncional',
    serviceBookingValue: 'Fisioterapia Pediátrica e Neurofuncional',
    unitsSummary: 'Metrópole e Bosque Grão-Pará',
    bio: 'Fisioterapeuta especialista em reabilitação neurofuncional infantil e estimulação motora precoce, conduzindo planos lúdicos para equilíbrio, tônus muscular e autonomia.',
    focusAreas: ['Fisioterapia Motora', 'Estimulação Precoce', 'Síndrome de Down'],
    imageSrc: profFisioImg,
    imageAlt: 'Dr. André Almeida, fisioterapeuta pediátrico e neurofuncional da Clínica Evoluir & Cuidar',
  },
  {
    id: 'dra-camila-azevedo',
    name: 'Dra. Camila Azevedo',
    credential: 'CRP-10 08412',
    specialty: 'Autismo (TEA), Síndrome de Down e Neurodivergência',
    serviceBookingValue: 'Atendimento para Autismo (TEA)',
    unitsSummary: 'Metrópole, Bosque Grão-Pará e Boulevard',
    bio: 'Especialista em intervenção precoce no espectro autista, desenvolvimento socioemocional e adaptações para crianças neurodivergentes, com foco em comunicação funcional e apoio familiar.',
    focusAreas: ['Autismo (TEA)', 'Neurodivergência', 'Orientação Parental'],
    imageSrc: profNeuroImg,
    imageAlt: 'Dra. Camila Azevedo, especialista em Autismo (TEA), Síndrome de Down e Neurodivergência da Clínica Evoluir & Cuidar',
  },
];

export interface TrajectoryMilestone {
  period: string;
  title: string;
  description: string;
}

export const TRAJECTORY_MILESTONES: TrajectoryMilestone[] = [
  {
    period: 'Modelo Multidisciplinar',
    title: 'Integração entre Pediatria, Fisioterapia e Terapias do Neurodesenvolvimento',
    description:
      'Cada criança é acompanhada por profissionais que trocam informações clínicas continuamente, evitando condutas isoladas e acelerando conquistas funcionais.',
  },
  {
    period: 'Acolhimento à Neurodiversidade',
    title: 'Ambientes Sensorialmente Planejados para TEA e Síndrome de Down',
    description:
      'Salas com iluminação natural, mobiliário seguro, recursos táteis e controle acústico pensados para reduzir sobrecargas e favorecer o engajamento.',
  },
  {
    period: 'Parceria com a Família',
    title: 'Devolutivas Claras e Orientação para Rotina Domiciliar e Escolar',
    description:
      'Pais e cuidadores participam ativamente da definição de objetivos, com relatórios práticos e orientações aplicáveis ao dia a dia.',
  },
  {
    period: 'Localização Estratégica',
    title: 'Unidades nos Shoppings Metrópole, Bosque Grão-Pará e Boulevard',
    description:
      'Fácil acesso, estacionamento coberto, acessibilidade completa e horários estendidos para atender famílias em Belém e Ananindeua.',
  },
];

export interface JourneyStep {
  step: string;
  title: string;
  durationHint: string;
  description: string;
}

export const CONSULTATION_JOURNEY: JourneyStep[] = [
  {
    step: 'Etapa 01',
    title: 'Escuta Familiar e Avaliação Inicial',
    durationHint: 'Acolhimento sem pressa',
    description:
      'Ouvimos a história da criança, observamos suas habilidades e necessidades em ambiente lúdico e identificamos prioridades junto à família.',
  },
  {
    step: 'Etapa 02',
    title: 'Plano Terapêutico Multidisciplinar',
    durationHint: 'Fisioterapia, TEA, T21 e Pediatria integrados',
    description:
      'Definimos metas realistas integrando fisioterapia, atendimento para autismo (TEA), estímulos para Síndrome de Down, neurodivergência e pediatria.',
  },
  {
    step: 'Etapa 03',
    title: 'Acompanhamento Contínuo e Evolução',
    durationHint: 'Devolutivas periódicas e suporte escolar',
    description:
      'Revisamos avanços regularmente com a família e alinhamos estratégias com a escola para consolidar autonomia e bem-estar.',
  },
];

export interface ChecklistItem {
  id: string;
  label: string;
  helper: string;
}

export const PRE_VISIT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'documento',
    label: 'Documento do responsável e certidão ou RG da criança',
    helper: 'Necessário para cadastro inicial e prontuário integrado nas unidades.',
  },
  {
    id: 'relatorios',
    label: 'Laudos, encaminhamentos ou relatórios escolares',
    helper: 'Avaliações anteriores ajudam a equipe a compreender o histórico do desenvolvimento.',
  },
  {
    id: 'caderneta',
    label: 'Caderneta de saúde da criança',
    helper: 'Importante para consultas de Pediatria, puericultura e acompanhamento de marcos.',
  },
  {
    id: 'roupa-confortavel',
    label: 'Roupas confortáveis para atividades motoras',
    helper: 'Recomendado para sessões de Fisioterapia Pediátrica e integração sensorial.',
  },
  {
    id: 'objeto-conforto',
    label: 'Objeto de conforto ou item sensorial preferido',
    helper: 'Facilita a adaptação tranquila de crianças com TEA ou sensibilidade sensorial.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'especialidades-atendidas',
    question: 'Quais áreas e públicos a Clínica Evoluir & Cuidar atende?',
    answer:
      'Atendemos bebês, crianças e adolescentes com foco em Fisioterapia Pediátrica e Neurofuncional, acompanhamento especializado para Autismo (TEA), Síndrome de Down (T21), Neurodivergências (como TDAH e dispraxia) e Pediatria.',
  },
  {
    id: 'unidades-shopping',
    question: 'Onde ficam as unidades e qual é a vantagem do atendimento em shoppings?',
    answer:
      'Nossas três unidades estão instaladas no Shopping Metrópole Ananindeua, no Shopping Bosque Grão-Pará e no Boulevard Shopping Belém, garantindo estacionamento seguro, elevadores acessíveis, climatização e horários flexíveis de segunda a sábado.',
  },
  {
    id: 'como-funciona-avaliacao',
    question: 'Preciso de encaminhamento médico para agendar a primeira avaliação?',
    answer:
      'Não é obrigatório ter encaminhamento prévio para iniciar o acolhimento. Caso já possua laudos, exames ou relatórios escolares, basta levá-los no dia da avaliação inicial para enriquecer o plano terapêutico.',
  },
  {
    id: 'agendamento-whatsapp',
    question: 'Como agendar consulta ou escolher o profissional e a unidade?',
    answer:
      'Você pode selecionar a unidade desejada, a especialidade ou clicar diretamente no botão de agendamento de um profissional nesta página para enviar os dados estruturados para o WhatsApp (91) 99615-6672.',
  },
];
