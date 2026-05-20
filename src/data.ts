// Curriculum data and question bank for SSLC self-study (10th Grade)

export interface Chapter {
  id: string;
  name: string;
  subtopics: string[];
}

export interface Subject {
  id: string; // "science" | "math" | "social"
  name: string;
  color: string;
  icon: string;
  chapters: Chapter[];
}

export interface Question {
  id: string;
  subjectId: string;
  chapterId: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface ChapterMastery {
  chapterId: string;
  completed: boolean;
  score: number; // 0-100 (weighted average of quiz or highest score)
  quizzesTaken: number;
}

export interface SubjectProgress {
  subjectId: string;
  completedChapters: number;
  totalChapters: number;
  masteryScore: number; // average mastery across all chapters
}

export const SUBJECTS: Subject[] = [
  {
    id: "science",
    name: "Science",
    color: "emerald",
    icon: "Beaker",
    chapters: [
      { id: "sci-1", name: "Chemical Reactions & Equations", subtopics: ["Balanced equations", "Types of reactions", "Corrosion and Rancidity"] },
      { id: "sci-2", name: "Acids, Bases & Salts", subtopics: ["pH scale", "Chemical properties", "Salts from NaCl"] },
      { id: "sci-3", name: "Metals & Non-Metals", subtopics: ["Physical properties", "Reactivity series", "Metallurgy"] },
      { id: "sci-4", name: "Carbon & its Compounds", subtopics: ["Covalent bond", "Homologous series", "Functional groups"] },
      { id: "sci-5", name: "Life Processes", subtopics: ["Nutrition", "Respiration", "Transportation", "Excretion"] },
      { id: "sci-6", name: "Control & Coordination", subtopics: ["Human brain", "Nervous coordination", "Plant hormones"] },
      { id: "sci-7", name: "Electricity", subtopics: ["Ohm's Law", "Factors affecting resistance", "Joule's heating effect"] },
      { id: "sci-8", name: "Light - Reflection & Refraction", subtopics: ["Mirror formula", "Lenses", "Refractive Index"] }
    ]
  },
  {
    id: "math",
    name: "Mathematics",
    color: "blue",
    icon: "Calculator",
    chapters: [
      { id: "math-1", name: "Arithmetic Progressions", subtopics: ["nth term of AP", "Sum of first n terms", "Word problems"] },
      { id: "math-2", name: "Triangles", subtopics: ["Similarity criteria", "Basic Proportionality Theorem", "Pythagoras theorem"] },
      { id: "math-3", name: "Linear Equations in 2 Variables", subtopics: ["Graphical method", "Elimination & Substitution", "Consistency"] },
      { id: "math-4", name: "Quadratic Equations", subtopics: ["Factorisation", "Quadratic formula", "Nature of roots"] },
      { id: "math-5", name: "Introduction to Trigonometry", subtopics: ["Trigonometric ratios", "Trigonometric identities", "Specific angles"] },
      { id: "math-6", name: "Coordinate Geometry", subtopics: ["Distance formula", "Section formula", "Area of a triangle"] },
      { id: "math-7", name: "Statistics", subtopics: ["Mean of grouped data", "Median", "Mode", "Ogive curves"] },
      { id: "math-8", name: "Circles", subtopics: ["Tangent to a circle", "Length of tangents from external point"] }
    ]
  },
  {
    id: "social",
    name: "Social Studies",
    color: "amber",
    icon: "Globe",
    chapters: [
      { id: "soc-1", name: "Advent of Europeans to India", subtopics: ["Carnatic Wars", "Battle of Plassey", "Battle of Buxar"] },
      { id: "soc-2", name: "Opposition to British in Karnataka", subtopics: ["Hyder Ali and Tippu Sultan", "Dondiya Wagh", "Kittur Chennamma"] },
      { id: "soc-3", name: "Indian Constitution", subtopics: ["Preamble", "Salient features", "Fundamental Rights & Duties"] },
      { id: "soc-4", name: "Physiography of India", subtopics: ["Northern Mountains", "Peninsular Plateau", "Coastal Plains"] },
      { id: "soc-5", name: "Climate & Soil of India", subtopics: ["Monsoons", "Types of Soils", "Soil Erosion & Conservation"] },
      { id: "soc-6", name: "Water Resources of India", subtopics: ["Major Rivers", "Irrigation types", "Multipurpose River projects"] },
      { id: "soc-7", name: "Land Reforms & Agriculture", subtopics: ["Tenancy reforms", "Green Revolution", "Cropping patterns"] },
      { id: "soc-8", name: "Social & Religious Reforms", subtopics: ["Brahmo Samaj", "Arya Samaj", "Prarthana Samaj", "Satyashodhak Samaj"] }
    ]
  }
];

export const QUESTIONS_BANK: Question[] = [
  // --- SCIENCE ---
  // sci-1: Chemical Reactions & Equations
  {
    id: "q-sci-1",
    subjectId: "science",
    chapterId: "sci-1",
    questionText: "Which of the following is a displacement reaction?",
    options: [
      "CaCO3 → CaO + CO2",
      "2H2 + O2 → 2H2O",
      "Fe + CuSO4 → FeSO4 + Cu",
      "NaOH + HCl → NaCl + H2O"
    ],
    correctOptionIndex: 2,
    explanation: "In this reaction, iron (Fe) displaces copper (Cu) from copper sulphate solution because iron is more reactive than copper."
  },
  {
    id: "q-sci-2",
    subjectId: "science",
    chapterId: "sci-1",
    questionText: "What satisfies the law of conservation of mass in a chemical equation?",
    options: [
      "No chemical formulas change",
      "The number of atoms of each element is equal on both sides",
      "The state symbols are always solid or liquid",
      "Heat is always evolved during the reaction"
    ],
    correctOptionIndex: 1,
    explanation: "The total mass of elements present in products must be equal to total mass of elements present in reactants, which is achieved by balancing atoms."
  },
  // sci-2: Acids, Bases & Salts
  {
    id: "q-sci-3",
    subjectId: "science",
    chapterId: "sci-2",
    questionText: "A solution turns red litmus blue. Its pH is likely to be:",
    options: ["1", "4", "5", "10"],
    correctOptionIndex: 3,
    explanation: "Solutions that turn red litmus blue are basic in nature, meaning their pH is greater than 7."
  },
  {
    id: "q-sci-4",
    subjectId: "science",
    chapterId: "sci-2",
    questionText: "What is the chemical name of Bleaching Powder?",
    options: [
      "Calcium Oxychloride (CaOCl2)",
      "Calcium Carbonate (CaCO3)",
      "Sodium Hydrogen Carbonate (NaHCO3)",
      "Calcium Sulphate Hemihydrate (CaSO4·1/2H2O)"
    ],
    correctOptionIndex: 0,
    explanation: "Bleaching powder is calcium oxychloride (CaOCl2), produced by the action of chlorine gas on dry slaked lime Ca(OH)2."
  },
  // sci-3: Metals & Non-Metals
  {
    id: "q-sci-5",
    subjectId: "science",
    chapterId: "sci-3",
    questionText: "Which metal exists as a liquid at room temperature?",
    options: ["Sodium", "Mercury", "Gallium", "Silver"],
    correctOptionIndex: 1,
    explanation: "Mercury is the only metal that is liquid at room temperature under standard conditions."
  },
  {
    id: "q-sci-6",
    subjectId: "science",
    chapterId: "sci-3",
    questionText: "An alloy is:",
    options: ["An element", "A compound", "A homogeneous mixture of metals", "An unstable combination"],
    correctOptionIndex: 2,
    explanation: "An alloy is a homogeneous mixture of two or more metals, or a metal and a non-metal, which improves overall durability/strength."
  },
  // sci-4: Carbon & compounds
  {
    id: "q-sci-7",
    subjectId: "science",
    chapterId: "sci-4",
    questionText: "What is the general formula of Alkanes?",
    options: ["CnH2n+2", "CnH2n", "CnH2n-2", "CnHn"],
    correctOptionIndex: 0,
    explanation: "Alkanes are saturated hydrocarbons with the general formula CnH2n+2 (e.g., Methane CH4, Ethane C2H6)."
  },
  {
    id: "q-sci-8",
    subjectId: "science",
    chapterId: "sci-4",
    questionText: "Why does carbon form a massive number of compounds? Because of:",
    options: [
      "High electronegativity & reactivity",
      "Catenation and tetravalency",
      "Its ability to exist as diamond or graphite",
      "Covalent single bonds only"
    ],
    correctOptionIndex: 1,
    explanation: "Catenation (linking with other carbon atoms to form chains) and tetravalency allow carbon to form a vast range of stable carbon structures."
  },
  // sci-5: Life Processes
  {
    id: "q-sci-9",
    subjectId: "science",
    chapterId: "sci-5",
    questionText: "In humans, the kidney is part of which system?",
    options: ["Nutrition", "Respiration", "Excretion", "Transportation"],
    correctOptionIndex: 2,
    explanation: "The kidneys are the primary organs of excretion in humans, responsible for filtering nitrogenous waste from the blood to form urine."
  },
  {
    id: "q-sci-10",
    subjectId: "science",
    chapterId: "sci-5",
    questionText: "The xylem in plants is strictly responsible for:",
    options: [
      "Transport of food",
      "Transport of amino acids",
      "Transport of water",
      "Transport of oxygen"
    ],
    correctOptionIndex: 2,
    explanation: "Xylem tissue is dedicated to the upward transport of water and dissolved minerals from the roots to the leaves."
  },
  // sci-6: Control & Coordination
  {
    id: "q-sci-11",
    subjectId: "science",
    chapterId: "sci-6",
    questionText: "Which plant hormone is responsible for cell elongation and photoperiod shoot bending towards light?",
    options: ["Auxin", "Gibberellin", "Cytokinin", "Abscisic acid"],
    correctOptionIndex: 0,
    explanation: "Auxin is synthesized at the shoot tips and helps cells grow longer, causing bending towards light (phototropism)."
  },
  // sci-7: Electricity
  {
    id: "q-sci-12",
    subjectId: "science",
    chapterId: "sci-7",
    questionText: "If the resistance of a conductor is doubled while voltage remains constant, the current becomes:",
    options: ["Doubled", "One-fourth", "Four times", "Halved"],
    correctOptionIndex: 3,
    explanation: "According to Ohm's Law, I = V / R. Doubling the resistance (2R) halves the current (I / 2) if voltage is constant."
  },
  // sci-8: Light refraction
  {
    id: "q-sci-13",
    subjectId: "science",
    chapterId: "sci-8",
    questionText: "A concave lens always forms what type of image?",
    options: [
      "Virtual and erect",
      "Real and inverted",
      "Virtual and inverted",
      "Real, erect, and magnified"
    ],
    correctOptionIndex: 0,
    explanation: "A diverging concave lens always produces a virtual, erect, and diminished image regardless of the object's position."
  },

  // --- MATHEMATICS ---
  // math-1: Arithmetic Progressions
  {
    id: "q-math-1",
    subjectId: "math",
    chapterId: "math-1",
    questionText: "In an AP, if common difference d = -4, number of terms n = 7, and an = 4, then first term 'a' is:",
    options: ["6", "7", "20", "28"],
    correctOptionIndex: 3,
    explanation: "Using an = a + (n - 1)d: 4 = a + (7 - 1)(-4) => 4 = a + 6(-4) => 4 = a - 24 => a = 28."
  },
  {
    id: "q-math-2",
    subjectId: "math",
    chapterId: "math-1",
    questionText: "What is the sum of first 10 terms of the AP 2, 7, 12, ...?",
    options: ["245", "110", "125", "300"],
    correctOptionIndex: 0,
    explanation: "a = 2, d = 5, n = 10. Sn = (n/2)[2a + (n-1)d] = (10/2)[2(2) + 9(5)] = 5[4 + 45] = 5 * 49 = 245."
  },
  // math-2: Triangles
  {
    id: "q-math-3",
    subjectId: "math",
    chapterId: "math-2",
    questionText: "If in triangle ABC, DE || BC (D on AB, E on AC) with AD/DB = 3/5. If AC = 5.6 cm, then AE is:",
    options: ["2.1 cm", "3.1 cm", "1.5 cm", "4.2 cm"],
    correctOptionIndex: 0,
    explanation: "By Basic Proportionality Theorem (Thales), AD/DB = AE/EC. Let AE = x. Thus, x / (5.6 - x) = 3 / 5 => 5x = 16.8 - 3x => 8x = 16.8 => x = 2.1 cm."
  },
  {
    id: "q-math-4",
    subjectId: "math",
    chapterId: "math-2",
    questionText: "In two similar triangles, the ratio of their corresponding areas is equal to the:",
    options: [
      "Ratio of their corresponding sides",
      "Square of the ratio of their corresponding sides",
      "Square root of the ratio of their sides",
      "Ratio of their corresponding perimeters"
    ],
    correctOptionIndex: 1,
    explanation: "By Thales' Area theorem: Ratio of areas of two similar triangles is equal to the squares of the ratio of their corresponding sides."
  },
  // math-3: Linear Equations
  {
    id: "q-math-5",
    subjectId: "math",
    chapterId: "math-3",
    questionText: "The pair of equations x + 2y + 5 = 0 and -3x - 6y + 1 = 0 has:",
    options: [
      "A unique solution",
      "Exactly two solutions",
      "Infinitely many solutions",
      "No solution"
    ],
    correctOptionIndex: 3,
    explanation: "a1/a2 = 1/-3 = -1/3. b1/b2 = 2/-6 = -1/3. c1/c2 = 5/1 = 5. Since a1/a2 = b1/b2 != c1/c2, the lines are parallel and have no solution."
  },
  // math-4: Quadratic Equations
  {
    id: "q-math-6",
    subjectId: "math",
    chapterId: "math-4",
    questionText: "For a quadratic equation ax² + bx + c = 0 to have two equal real roots, discriminant D (b² - 4ac) must be:",
    options: ["Greater than 0", "Less than 0", "Equal to 0", "Any negative number"],
    correctOptionIndex: 2,
    explanation: "Real and equal roots occur if and only if the discriminant D = b² - 4ac is exactly equal to zero."
  },
  // math-5: Trigonometry
  {
    id: "q-math-7",
    subjectId: "math",
    chapterId: "math-5",
    questionText: "Given that sin A = 4/5, what is the value of tan A?",
    options: ["3/5", "4/3", "3/4", "5/3"],
    correctOptionIndex: 1,
    explanation: "sin A = opposite/hypotenuse = 4/5. Using Pythagoras: adjacent = sqrt(5² - 4²) = 3. Therefore, tan A = opposite/adjacent = 4/3."
  },
  {
    id: "q-math-8",
    subjectId: "math",
    chapterId: "math-5",
    questionText: "The value of (sin² 30° + cos² 30°) is:",
    options: ["0", "1/2", "1", "sqrt(3)/2"],
    correctOptionIndex: 2,
    explanation: "By the fundamental trigonometric identity, sin² θ + cos² θ = 1 for any angle θ."
  },
  // math-6: Coordinate Geometry
  {
    id: "q-math-9",
    subjectId: "math",
    chapterId: "math-6",
    questionText: "The distance of the point P(3, 4) from the origin (0,0) is:",
    options: ["3 units", "4 units", "5 units", "7 units"],
    correctOptionIndex: 2,
    explanation: "Distance = sqrt((x2 - x1)² + (y2 - y1)²) = sqrt((3-0)² + (4-0)²) = sqrt(9 + 16) = sqrt(25) = 5 units."
  },
  // math-7: Statistics
  {
    id: "q-math-10",
    subjectId: "math",
    chapterId: "math-7",
    questionText: "Which empirical relationship between the three measures of central tendency is correct?",
    options: [
      "3 Median = Mode + 2 Mean",
      "3 Mean = Mode + 2 Median",
      "Mode = 2 Median - 3 Mean",
      "Median = 3 Mode + Mean"
    ],
    correctOptionIndex: 0,
    explanation: "The empirical formula is: 3 Median = Mode + 2 Mean (or Mode = 3 Median - 2 Mean)."
  },
  // math-8: Circles
  {
    id: "q-math-11",
    subjectId: "math",
    chapterId: "math-8",
    questionText: "How many tangents can a circle have at any single point on its boundary?",
    options: ["Zero", "One", "Two", "Infinite"],
    correctOptionIndex: 1,
    explanation: "A tangent is a line intersecting a circle at exactly one point. At any given point on a circle, there is only one unique tangent."
  },

  // --- SOCIAL STUDIES ---
  // soc-1: Advent of Europeans
  {
    id: "q-soc-1",
    subjectId: "social",
    chapterId: "soc-1",
    questionText: "The sea route from Europe to India was discovered by Vasco da Gama in:",
    options: ["1492", "1498", "1502", "1600"],
    correctOptionIndex: 1,
    explanation: "Portuguese explorer Vasco da Gama discovered the direct sea route to India and landed at Calicut in May 1498."
  },
  {
    id: "q-soc-2",
    subjectId: "social",
    chapterId: "soc-1",
    questionText: "Which battle in 1757 laid the foundation for British political rule in India?",
    options: [
      "Battle of Buxar",
      "Battle of Plassey",
      "Third Carnatic War",
      "Battle of Wandiwash"
    ],
    correctOptionIndex: 1,
    explanation: "The Battle of Plassey was fought in 1757 between the British East India Company under Robert Clive and Siraj-ud-Daulah, the Nawab of Bengal."
  },
  // soc-2: Opposition in Karnataka
  {
    id: "q-soc-3",
    subjectId: "social",
    chapterId: "soc-2",
    questionText: "Who is known as the 'Tiger of Mysore' for fighting the Anglo-Mysore wars?",
    options: [
      "Hyder Ali",
      "Tippu Sultan",
      "Madakari Nayaka",
      "Chikka Devaraja Wodeyar"
    ],
    correctOptionIndex: 1,
    explanation: "Tippu Sultan, the ruler of Mysore, was known as the 'Tiger of Mysore' because of his fierce resistance against the British East India Company."
  },
  {
    id: "q-soc-4",
    subjectId: "social",
    chapterId: "soc-2",
    questionText: "Which brave queen fought the British in 1824 to save the state of Kittur?",
    options: [
      "Rani Abbakka",
      "Kittur Rani Chennamma",
      "Onake Obavva",
      "Jhansi Rani Lakshmi Bai"
    ],
    correctOptionIndex: 1,
    explanation: "Kittur Rani Chennamma was the queen of the princely state of Kittur in Karnataka who rebelled against the British Doctrine of Lapse policy in 1824."
  },
  // soc-3: Constitution
  {
    id: "q-soc-5",
    subjectId: "social",
    chapterId: "soc-3",
    questionText: "Who was the Chairman of the Drafting Committee of the Indian Constitution?",
    options: [
      "Dr. Rajendra Prasad",
      "Jawaharlal Nehru",
      "Dr. B.R. Ambedkar",
      "Sardar Vallabhbhai Patel"
    ],
    correctOptionIndex: 2,
    explanation: "Dr. B.R. Ambedkar was the Chairman of the Drafting Committee and is rightly regarded as the 'Father of the Indian Constitution'."
  },
  {
    id: "q-soc-6",
    subjectId: "social",
    chapterId: "soc-3",
    questionText: "Fundamental Rights are guaranteed in which part of the Constitution?",
    options: ["Part I", "Part II", "Part III", "Part IV"],
    correctOptionIndex: 2,
    explanation: "Part III (Articles 12 to 35) of the Constitution of India provides for the six fundamental rights of citizens."
  },
  // soc-4: Physiography
  {
    id: "q-soc-7",
    subjectId: "social",
    chapterId: "soc-4",
    questionText: "What is the highest mountain peak in India?",
    options: ["Mount Everest", "Kanchenjunga (K2 / Godwin Austen)", "Anamudi", "Nanda Devi"],
    correctOptionIndex: 1,
    explanation: "At 8,611 meters, Mount K2 (also known as Godwin Austen / part of Karakoram range) is the highest peak in Indian territory."
  },
  // soc-5: Climate
  {
    id: "q-soc-8",
    subjectId: "social",
    chapterId: "soc-5",
    questionText: "Which soil is most ideal for the cultivation of cotton in India?",
    options: ["Alluvial Soil", "Red Soil", "Black Soil (Regur)", "Laterite Soil"],
    correctOptionIndex: 2,
    explanation: "Black soil, commonly called Regur soil, is highly moisture-retentive and perfect for cotton cultivation, hence also referred to as black cotton soil."
  },
  // soc-6: Water resources
  {
    id: "q-soc-9",
    subjectId: "social",
    chapterId: "soc-6",
    questionText: "Which multipurpose project is constructed across the Mahanadi River in Odisha?",
    options: [
      "Bhakra Nangal Project",
      "Hirakud Dam Project",
      "Damodar Valley Project",
      "Nagarjuna Sagar Project"
    ],
    correctOptionIndex: 1,
    explanation: "Hirakud Dam is built across the Mahanadi River in Odisha and is one of the longest major earthen dams in the world."
  },
  // soc-7: Land Reforms
  {
    id: "q-soc-10",
    subjectId: "social",
    chapterId: "soc-7",
    questionText: "The 'Green Revolution' in India was primarily aimed at:",
    options: [
      "Afforestation of wasteland",
      "High yield crops for food grains (especially wheat & rice)",
      "Organic horticulture expansion",
      "Animal husbandry boost"
    ],
    correctOptionIndex: 1,
    explanation: "The Green Revolution introduced high-yielding variety (HYV) seeds, modern irrigation, and chemical fertilizers, dramatically boosting food grain harvests."
  },
  // soc-8: Social reforms
  {
    id: "q-soc-11",
    subjectId: "social",
    chapterId: "soc-8",
    questionText: "Who founded the 'Brahmo Samaj' in 1828 in Bengal?",
    options: [
      "Swami Vivekananda",
      "Dayananda Saraswati",
      "Raja Ram Mohan Roy",
      "Jyotirao Phule"
    ],
    correctOptionIndex: 2,
    explanation: "Raja Ram Mohan Roy founded the Brahmo Samaj in 1828, speaking out against child marriage, Sati system, and promoting female education and monotheism."
  }
];
