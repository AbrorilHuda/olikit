export interface MotorcycleSpecs {
  name: string;
  brand: 'Honda' | 'Yamaha' | 'Suzuki' | 'Kawasaki' | 'Vespa' | 'Lainnya';
  type: 'matic' | 'bebek' | 'sport';
  engineOilCapacity: string;
  engineOilViscosity: string;
  engineOilStandard: string;
  gearOilCapacity: string | null;
  recommendedOils: string[];
  description?: string;
}

export const POPULAR_MOTORCYCLES: MotorcycleSpecs[] = [
  // --- HONDA MATIC ---
  {
    name: 'Honda Vario 150',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM MPX2', 'AHM SPX2', 'Shell Advance AX7', 'Motul Scooter Expert'],
    description: 'Skutik 150cc eSP berpendingin cairan',
  },
  {
    name: 'Honda Vario 125',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM MPX2', 'AHM SPX2', 'Castrol Power1 Scooter', 'Shell Advance AX7'],
    description: 'Skutik 125cc eSP andalan harian',
  },
  {
    name: 'Honda Vario 160',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM SPX2', 'AHM MPX2', 'Motul Scooter LE', 'Shell Advance AX7'],
    description: 'Skutik 160cc 4-katup eSP+',
  },
  {
    name: 'Honda BeAT',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.65 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM MPX2', 'Shell Advance AX7 Matic', 'Castrol Power1 Scooter'],
    description: 'Skutik ringkas 110cc eSP generasi terbaru',
  },
  {
    name: 'Honda Scoopy',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.65 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM MPX2', 'AHM SPX2', 'Castrol Power1 Scooter'],
    description: 'Skutik retro 110cc eSP',
  },
  {
    name: 'Honda Genio',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.65 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM MPX2', 'Castrol Power1 Scooter'],
    description: 'Skutik rangka eSAF 110cc',
  },
  {
    name: 'Honda PCX 160',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL/SN',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM SPX2', 'Motul Scooter Expert', 'Shell Advance AX7'],
    description: 'Maxi skutik premium 160cc eSP+',
  },
  {
    name: 'Honda ADV 160',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL/SN',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM SPX2', 'Motul Scooter Power', 'Shell Advance AX7'],
    description: 'Adventure skutik 160cc eSP+',
  },
  {
    name: 'Honda Stylo 160',
    brand: 'Honda',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-30',
    engineOilStandard: 'JASO MB • API SL/SN',
    gearOilCapacity: '120 ml',
    recommendedOils: ['AHM SPX2', 'AHM MPX2', 'Motul Scooter LE'],
    description: 'Fashion skutik retro modern 160cc',
  },

  // --- YAMAHA MATIC ---
  {
    name: 'Yamaha NMAX 155',
    brand: 'Yamaha',
    type: 'matic',
    engineOilCapacity: '0.9 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL/SN',
    gearOilCapacity: '150 ml',
    recommendedOils: ['Yamalube Super Matic', 'Motul Scooter Expert', 'Shell Advance AX7 Matic', 'Castrol Power1 Ultimate'],
    description: 'Maxi skutik 155cc Blue Core VVA',
  },
  {
    name: 'Yamaha Aerox 155',
    brand: 'Yamaha',
    type: 'matic',
    engineOilCapacity: '0.9 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL/SN',
    gearOilCapacity: '150 ml',
    recommendedOils: ['Yamalube Super Matic', 'Motul Scooter Power', 'Shell Advance AX7 Matic'],
    description: 'Sports skutik 155cc Blue Core VVA',
  },
  {
    name: 'Yamaha Lexi 125',
    brand: 'Yamaha',
    type: 'matic',
    engineOilCapacity: '0.9 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '150 ml',
    recommendedOils: ['Yamalube Matic', 'Yamalube Super Matic', 'Shell Advance AX7 Matic'],
    description: 'Maxi skutik kompak 125cc VVA',
  },
  {
    name: 'Yamaha Fazzio',
    brand: 'Yamaha',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '100 ml',
    recommendedOils: ['Yamalube Matic', 'Motul Scooter LE', 'Shell Advance AX7'],
    description: 'Classy skutik Hybrid 125cc',
  },
  {
    name: 'Yamaha Grand Filano',
    brand: 'Yamaha',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '100 ml',
    recommendedOils: ['Yamalube Super Matic', 'Motul Scooter Expert'],
    description: 'Classy skutik mewah Hybrid 125cc',
  },
  {
    name: 'Yamaha Mio M3',
    brand: 'Yamaha',
    type: 'matic',
    engineOilCapacity: '0.8 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '100 ml',
    recommendedOils: ['Yamalube Matic', 'Castrol Power1 Scooter', 'Shell Advance'],
    description: 'Skutik harian lincah 125cc',
  },

  // --- SUZUKI MATIC ---
  {
    name: 'Suzuki Nex II',
    brand: 'Suzuki',
    type: 'matic',
    engineOilCapacity: '0.65 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SL',
    gearOilCapacity: '100 ml',
    recommendedOils: ['SGO 4T Matic', 'Shell Advance AX7', 'Motul Scooter LE'],
    description: 'Skutik kompak ekonomis 115cc SEP',
  },
  {
    name: 'Suzuki Burgman Street 125 EX',
    brand: 'Suzuki',
    type: 'matic',
    engineOilCapacity: '0.65 L',
    engineOilViscosity: 'SAE 10W-40',
    engineOilStandard: 'JASO MB • API SN',
    gearOilCapacity: '100 ml',
    recommendedOils: ['SGO 4T Matic', 'Shell Advance AX7 Matic', 'Motul Scooter Expert'],
    description: 'Skutik premium perkotaan 125cc SEP-Alpha',
  },

  // --- VESPA ---
  {
    name: 'Vespa Sprint 150',
    brand: 'Vespa',
    type: 'matic',
    engineOilCapacity: '1.2 L',
    engineOilViscosity: 'SAE 5W-40',
    engineOilStandard: 'JASO MA/MB • API SL',
    gearOilCapacity: '200 ml',
    recommendedOils: ['Castrol Power1 Racing', 'Motul Scooter Power 5W-40', 'Ipone Katana Scoot'],
    description: 'Skutik ikonik Italia 150cc i-Get',
  },
];

const DEFAULT_SPECS: MotorcycleSpecs = {
  name: 'Motor Matic',
  brand: 'Lainnya',
  type: 'matic',
  engineOilCapacity: '0.8 L',
  engineOilViscosity: 'SAE 10W-30',
  engineOilStandard: 'JASO MB',
  gearOilCapacity: '120 ml',
  recommendedOils: [
    'AHM MPX2',
    'AHM SPX2',
    'Yamalube Matic',
    'Castrol Power1 Scooter',
    'Shell Advance AX7 Matic',
    'Motul Scooter Expert',
  ],
  description: 'Spesifikasi standar skutik harian',
};

/**
 * Find matching motorcycle specifications by name with intelligent fuzzy matching.
 */
export function getMotorcycleSpecs(motorName: string = ''): MotorcycleSpecs {
  if (!motorName || !motorName.trim()) {
    return DEFAULT_SPECS;
  }

  const cleanInput = motorName.toLowerCase().replace(/[^a-z0-9]/g, '');

  // 1. Exact or substring match in popular list
  for (const item of POPULAR_MOTORCYCLES) {
    const cleanItemName = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cleanInput.includes(cleanItemName) || cleanItemName.includes(cleanInput)) {
      return item;
    }
  }

  // 2. Keyword heuristic checks
  if (cleanInput.includes('nmax')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('NMAX'))!;
  }
  if (cleanInput.includes('aerox')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('Aerox'))!;
  }
  if (cleanInput.includes('pcx')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('PCX'))!;
  }
  if (cleanInput.includes('adv')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('ADV'))!;
  }
  if (cleanInput.includes('vario')) {
    if (cleanInput.includes('160')) {
      return POPULAR_MOTORCYCLES.find((m) => m.name.includes('Vario 160'))!;
    }
    if (cleanInput.includes('125')) {
      return POPULAR_MOTORCYCLES.find((m) => m.name.includes('Vario 125'))!;
    }
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('Vario 150'))!;
  }
  if (cleanInput.includes('beat')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('BeAT'))!;
  }
  if (cleanInput.includes('scoopy')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('Scoopy'))!;
  }
  if (cleanInput.includes('vespa')) {
    return POPULAR_MOTORCYCLES.find((m) => m.name.includes('Vespa'))!;
  }

  // 3. Brand heuristic
  if (cleanInput.includes('yamaha')) {
    return {
      ...DEFAULT_SPECS,
      name: motorName,
      brand: 'Yamaha',
      engineOilCapacity: '0.9 L',
      engineOilViscosity: 'SAE 10W-40',
      recommendedOils: ['Yamalube Matic', 'Yamalube Super Matic', 'Motul Scooter Expert', 'Shell Advance AX7'],
    };
  }

  if (cleanInput.includes('honda')) {
    return {
      ...DEFAULT_SPECS,
      name: motorName,
      brand: 'Honda',
      engineOilCapacity: '0.8 L',
      engineOilViscosity: 'SAE 10W-30',
      recommendedOils: ['AHM MPX2', 'AHM SPX2', 'Castrol Power1', 'Shell Advance'],
    };
  }

  return {
    ...DEFAULT_SPECS,
    name: motorName,
  };
}
