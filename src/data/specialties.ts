export interface Specialty {
  id: string;
  en: string;
  fr: string;
  ar: string;
}

export interface SpecialtyGroup {
  id: string;
  en: string;
  fr: string;
  ar: string;
  items: Specialty[];
}

/**
 * Algerian higher-education specialties (LMD filieres), grouped by family.
 * Covers every field taught in Algerian universities and grandes ecoles.
 * Existing ids are kept stable (they are stored in member profiles).
 */
export const SPECIALTY_GROUPS: SpecialtyGroup[] = [
  {
    id: 'sciences',
    en: 'Sciences',
    fr: 'Sciences',
    ar: 'العلوم',
    items: [
      { id: 'mathematics', en: 'Mathematics', fr: 'Mathématiques', ar: 'رياضيات' },
      { id: 'mathematics_cs', en: 'Mathematics & Computer Science', fr: 'Mathématiques et informatique', ar: 'رياضيات وإعلام آلي' },
      { id: 'statistics', en: 'Statistics', fr: 'Statistiques', ar: 'إحصاء' },
      { id: 'physics', en: 'Physics', fr: 'Physique', ar: 'فيزياء' },
      { id: 'chemistry', en: 'Chemistry', fr: 'Chimie', ar: 'كيمياء' },
      { id: 'materials_science', en: 'Materials Science', fr: 'Sciences des matériaux', ar: 'علوم المواد' },
      { id: 'earth_sciences', en: 'Earth & Universe Sciences', fr: "Sciences de la terre et de l'univers", ar: 'علوم الأرض والكون' },
      { id: 'biology', en: 'Biology', fr: 'Biologie', ar: 'علوم بيولوجية' },
      { id: 'natural_life_sciences', en: 'Nature & Life Sciences', fr: 'Sciences de la nature et de la vie', ar: 'علوم الطبيعة والحياة' },
      { id: 'microbiology', en: 'Microbiology', fr: 'Microbiologie', ar: 'الأحياء الدقيقة' },
      { id: 'biochemistry', en: 'Biochemistry', fr: 'Biochimie', ar: 'الكيمياء الحيوية' },
      { id: 'biotechnology', en: 'Biotechnology', fr: 'Biotechnologie', ar: 'التقنيات الحيوية' },
      { id: 'marine_science', en: 'Marine Sciences', fr: 'Sciences de la mer', ar: 'علوم البحر' },
      { id: 'water_sciences', en: 'Water Sciences', fr: "Sciences de l'eau", ar: 'علوم المياه' },
      { id: 'environment', en: 'Environment', fr: 'Environnement', ar: 'بيئة' }
    ]
  },
  {
    id: 'engineering',
    en: 'Engineering & Technology',
    fr: 'Ingénierie et technologie',
    ar: 'الهندسة والتكنولوجيا',
    items: [
      { id: 'computer_science', en: 'Computer Science', fr: 'Informatique', ar: 'إعلام آلي' },
      { id: 'software_engineering', en: 'Software Engineering', fr: 'Génie logiciel', ar: 'هندسة برمجيات' },
      { id: 'information_systems', en: 'Information Systems', fr: "Systèmes d'information", ar: 'نظم معلومات' },
      { id: 'ai_data_science', en: 'AI & Data Science', fr: 'IA et sciences des données', ar: 'ذكاء اصطناعي وعلوم البيانات' },
      { id: 'networks_security', en: 'Networks & Security', fr: 'Réseaux et sécurité', ar: 'شبكات وأمن معلوماتي' },
      { id: 'telecommunications', en: 'Telecommunications', fr: 'Télécommunications', ar: 'اتصالات' },
      { id: 'electronics', en: 'Electronics', fr: 'Électronique', ar: 'إلكترونيك' },
      { id: 'embedded_systems', en: 'Embedded Systems', fr: 'Systèmes embarqués', ar: 'أنظمة مدمجة' },
      { id: 'electrical_engineering', en: 'Electrical Engineering', fr: 'Génie électrique', ar: 'هندسة كهربائية' },
      { id: 'automation_robotics', en: 'Automation & Robotics', fr: 'Automatique et robotique', ar: 'أوتوماتيك وروبوتيك' },
      { id: 'mechatronics', en: 'Mechatronics', fr: 'Mécatronique', ar: 'ميكاترونيك' },
      { id: 'mechanical_engineering', en: 'Mechanical Engineering', fr: 'Génie mécanique', ar: 'هندسة ميكانيكية' },
      { id: 'aeronautics', en: 'Aeronautics & Aerospace', fr: 'Aéronautique et espace', ar: 'هندسة طيران وفضاء' },
      { id: 'naval_engineering', en: 'Naval & Maritime Engineering', fr: 'Génie maritime', ar: 'هندسة بحرية' },
      { id: 'automotive_engineering', en: 'Automotive Engineering', fr: 'Génie automobile', ar: 'هندسة سيارات' },
      { id: 'civil_engineering', en: 'Civil Engineering', fr: 'Génie civil', ar: 'هندسة مدنية' },
      { id: 'public_works', en: 'Public Works', fr: 'Travaux publics', ar: 'أشغال عمومية' },
      { id: 'hydraulic_engineering', en: 'Hydraulic Engineering', fr: 'Hydraulique', ar: 'هندسة المياه والري' },
      { id: 'surveying', en: 'Topography & Surveying', fr: 'Topographie', ar: 'مساحة وتوبوغرافيا' },
      { id: 'process_engineering', en: 'Process Engineering', fr: 'Génie des procédés', ar: 'هندسة العمليات' },
      { id: 'chemical_engineering', en: 'Chemical Engineering', fr: 'Génie chimique', ar: 'هندسة كيميائية' },
      { id: 'petroleum_engineering', en: 'Petroleum Engineering', fr: 'Génie pétrolier', ar: 'هندسة البترول' },
      { id: 'mining_engineering', en: 'Mining Engineering', fr: 'Génie minier', ar: 'هندسة المناجم' },
      { id: 'metallurgy', en: 'Metallurgy', fr: 'Métallurgie', ar: 'فلزات' },
      { id: 'industrial_engineering', en: 'Industrial Engineering', fr: 'Génie industriel', ar: 'هندسة صناعية' },
      { id: 'textile_leather', en: 'Textile & Leather Industries', fr: 'Industries textiles et cuir', ar: 'صناعة النسيج والجلد' },
      { id: 'energy_renewable', en: 'Renewable Energy', fr: 'Énergies renouvelables', ar: 'طاقات متجددة' },
      { id: 'nuclear_engineering', en: 'Nuclear Engineering', fr: 'Génie nucléaire', ar: 'هندسة نووية' }
    ]
  },
  {
    id: 'architecture',
    en: 'Architecture & Urbanism',
    fr: 'Architecture et urbanisme',
    ar: 'العمارة والعمران',
    items: [
      { id: 'architecture', en: 'Architecture', fr: 'Architecture', ar: 'هندسة معمارية' },
      { id: 'urban_planning', en: 'Urban Planning', fr: 'Urbanisme', ar: 'عمران' }
    ]
  },
  {
    id: 'health',
    en: 'Health & Medical',
    fr: 'Santé et médical',
    ar: 'الصحة والطب',
    items: [
      { id: 'medicine', en: 'Medicine', fr: 'Médecine', ar: 'طب' },
      { id: 'pharmacy', en: 'Pharmacy', fr: 'Pharmacie', ar: 'صيدلة' },
      { id: 'dentistry', en: 'Dental Medicine', fr: 'Médecine dentaire', ar: 'طب أسنان' },
      { id: 'nursing', en: 'Nursing', fr: 'Soins infirmiers', ar: 'تمريض' },
      { id: 'paramedical', en: 'Paramedical Sciences', fr: 'Sciences paramédicales', ar: 'مهن طبية مساعدة' },
      { id: 'veterinary', en: 'Veterinary Medicine', fr: 'Médecine vétérinaire', ar: 'بيطرة' },
      { id: 'public_health', en: 'Public Health', fr: 'Santé publique', ar: 'صحة عمومية' }
    ]
  },
  {
    id: 'agro',
    en: 'Agriculture & Food',
    fr: 'Agronomie et alimentation',
    ar: 'الفلاحة والغذاء',
    items: [
      { id: 'agronomy', en: 'Agronomy', fr: 'Agronomie', ar: 'علوم زراعية' },
      { id: 'food_science', en: 'Food Industries', fr: 'Industries alimentaires', ar: 'صناعات غذائية' },
      { id: 'forestry', en: 'Forest Sciences', fr: 'Sciences forestières', ar: 'علوم الغابات' }
    ]
  },
  {
    id: 'econ',
    en: 'Economics, Law & Management',
    fr: 'Économie, droit et gestion',
    ar: 'اقتصاد وقانون وتسيير',
    items: [
      { id: 'economics', en: 'Economics', fr: 'Économie', ar: 'اقتصاد' },
      { id: 'economics_management', en: 'Economics & Management', fr: 'Économie et gestion', ar: 'اقتصاد وتسيير' },
      { id: 'management', en: 'Management', fr: 'Management', ar: 'تسيير' },
      { id: 'commerce_marketing', en: 'Commerce & Marketing', fr: 'Commerce et marketing', ar: 'تجارة وتسويق' },
      { id: 'finance_accounting', en: 'Finance & Accounting', fr: 'Finance et comptabilité', ar: 'مالية ومحاسبة' },
      { id: 'banking_insurance', en: 'Banking & Insurance', fr: 'Banques et assurances', ar: 'بنوك وتأمين' },
      { id: 'law', en: 'Law', fr: 'Droit', ar: 'حقوق' },
      { id: 'political_science', en: 'Political Science', fr: 'Sciences politiques', ar: 'علوم سياسية' },
      { id: 'international_relations', en: 'International Relations', fr: 'Relations internationales', ar: 'علاقات دولية' }
    ]
  },
  {
    id: 'humanities',
    en: 'Humanities & Social Sciences',
    fr: 'Sciences humaines et sociales',
    ar: 'العلوم الإنسانية والاجتماعية',
    items: [
      { id: 'arabic_literature', en: 'Arabic Language & Literature', fr: 'Langue et littérature arabes', ar: 'لغة وآداب عربية' },
      { id: 'french_literature', en: 'French Language & Literature', fr: 'Langue et littérature françaises', ar: 'لغة وآداب فرنسية' },
      { id: 'english_literature', en: 'English Language & Literature', fr: 'Langue et littérature anglaises', ar: 'لغة وآداب إنجليزية' },
      { id: 'spanish_literature', en: 'Spanish Language & Literature', fr: 'Langue et littérature espagnoles', ar: 'لغة وآداب إسبانية' },
      { id: 'german_literature', en: 'German Language & Literature', fr: 'Langue et littérature allemandes', ar: 'لغة وآداب ألمانية' },
      { id: 'amazigh_language', en: 'Amazigh Language & Culture', fr: 'Langue et culture amazighes', ar: 'لغة وثقافة أمازيغية' },
      { id: 'languages', en: 'Foreign Languages', fr: 'Langues étrangères', ar: 'لغات أجنبية' },
      { id: 'translation', en: 'Translation', fr: 'Traduction', ar: 'ترجمة' },
      { id: 'history', en: 'History', fr: 'Histoire', ar: 'تاريخ' },
      { id: 'archaeology', en: 'Archaeology', fr: 'Archéologie', ar: 'آثار' },
      { id: 'philosophy', en: 'Philosophy', fr: 'Philosophie', ar: 'فلسفة' },
      { id: 'sociology', en: 'Sociology', fr: 'Sociologie', ar: 'علم اجتماع' },
      { id: 'psychology', en: 'Psychology', fr: 'Psychologie', ar: 'علم نفس' },
      { id: 'educational_sciences', en: 'Educational Sciences', fr: "Sciences de l'éducation", ar: 'علوم التربية' },
      { id: 'education', en: 'Education', fr: 'Éducation', ar: 'تربية' },
      { id: 'information_communication', en: 'Information & Communication', fr: 'Information et communication', ar: 'إعلام واتصال' },
      { id: 'library_science', en: 'Library & Documentation Sciences', fr: "Sciences de l'information documentaire", ar: 'مكتبات ووثائق' },
      { id: 'islamic_sciences', en: 'Islamic Sciences', fr: 'Sciences islamiques', ar: 'علوم إسلامية' },
      { id: 'sharia', en: 'Sharia & Islamic Law', fr: 'Charia et droit islamique', ar: 'شريعة' }
    ]
  },
  {
    id: 'arts',
    en: 'Arts & Sport',
    fr: 'Arts et sport',
    ar: 'الفنون والرياضة',
    items: [
      { id: 'fine_arts', en: 'Fine Arts', fr: 'Beaux-arts', ar: 'فنون جميلة' },
      { id: 'music', en: 'Music', fr: 'Musique', ar: 'موسيقى' },
      { id: 'theatre', en: 'Theatre Arts', fr: 'Arts théâtrales', ar: 'فنون مسرحية' },
      { id: 'cinema', en: 'Cinema & Audiovisual', fr: 'Cinéma et audiovisuel', ar: 'سينما وسمعي بصري' },
      { id: 'sport_sciences', en: 'Physical & Sport Activities Sciences', fr: 'Sciences des activités physiques et sportives', ar: 'علوم وطرق النشاط البدني والرياضي' }
    ]
  },
  {
    id: 'tourism',
    en: 'Tourism & Hospitality',
    fr: 'Tourisme et hôtellerie',
    ar: 'السياحة والفندقة',
    items: [
      { id: 'tourism_hotel', en: 'Tourism & Hospitality', fr: 'Tourisme et hôtellerie', ar: 'سياحة وفندقة' }
    ]
  },
  {
    id: 'other',
    en: 'Other',
    fr: 'Autre',
    ar: 'أخرى',
    items: [
      { id: 'other', en: 'Other (specify)', fr: 'Autre (préciser)', ar: 'أخرى (حدد)' }
    ]
  }
];

const byId = new Map<string, Specialty>();
for (const group of SPECIALTY_GROUPS) {
  for (const item of group.items) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
}

export function getSpecialty(id: string | null | undefined): Specialty | undefined {
  return id ? byId.get(id) : undefined;
}

export function specialtyLabel(id: string | null | undefined, locale: string): string {
  const specialty = getSpecialty(id);
  if (!specialty) return id ?? '';
  if (locale === 'ar') return specialty.ar;
  if (locale === 'fr') return specialty.fr;
  return specialty.en;
}

export function specialtyGroupLabel(group: SpecialtyGroup, locale: string): string {
  if (locale === 'ar') return group.ar;
  if (locale === 'fr') return group.fr;
  return group.en;
}

/** Set of all known specialty ids (for detecting saved custom values). */
export const SPECIALTY_IDS = new Set(byId.keys());
