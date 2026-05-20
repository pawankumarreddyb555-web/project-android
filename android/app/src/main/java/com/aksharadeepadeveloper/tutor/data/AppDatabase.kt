package com.aksharadeepadeveloper.tutor.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        SubjectEntity::class,
        ChapterEntity::class,
        QuestionEntity::class,
        ChapterMasteryEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun studyDao(): StudyDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "akshara_deepa_database"
                )
                    .addCallback(AppDatabaseCallback(scope))
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class AppDatabaseCallback(
        private val scope: CoroutineScope
    ) : RoomDatabase.Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            INSTANCE?.let { database ->
                scope.launch(Dispatchers.IO) {
                    populateDatabase(database.studyDao())
                }
            }
        }

        suspend fun populateDatabase(dao: StudyDao) {
            // Pre-seed core subjects
            val science = SubjectEntity("science", "Science", "emerald", "Beaker")
            val math = SubjectEntity("math", "Mathematics", "blue", "Calculator")
            val social = SubjectEntity("social", "Social Studies", "amber", "Globe")

            dao.insertSubject(science)
            dao.insertSubject(math)
            dao.insertSubject(social)

            // Pre-seed chapters
            // Science Chapters
            dao.insertChapter(ChapterEntity("sci-1", "science", "Chemical Reactions & Equations", "Balanced equations,Types of reactions,Corrosion and Rancidity"))
            dao.insertChapter(ChapterEntity("sci-2", "science", "Acids, Bases & Salts", "pH scale,Chemical properties,Salts from NaCl"))
            dao.insertChapter(ChapterEntity("sci-3", "science", "Metals & Non-Metals", "Physical properties,Reactivity series,Metallurgy"))
            dao.insertChapter(ChapterEntity("sci-4", "science", "Carbon & its Compounds", "Covalent bond,Homologous series,Functional groups"))
            dao.insertChapter(ChapterEntity("sci-5", "science", "Life Processes", "Nutrition,Respiration,Transportation,Excretion"))
            dao.insertChapter(ChapterEntity("sci-6", "science", "Control & Coordination", "Human brain,Nervous coordination,Plant hormones"))
            dao.insertChapter(ChapterEntity("sci-7", "science", "Electricity", "Ohm's Law,Factors affecting resistance,Joule's heating effect"))
            dao.insertChapter(ChapterEntity("sci-8", "science", "Light - Reflection & Refraction", "Mirror formula,Lenses,Refractive Index"))

            // Mathematics Chapters
            dao.insertChapter(ChapterEntity("math-1", "math", "Arithmetic Progressions", "nth term of AP,Sum of first n terms,Word problems"))
            dao.insertChapter(ChapterEntity("math-2", "math", "Triangles", "Similarity criteria,Basic Proportionality Theorem,Pythagoras theorem"))
            dao.insertChapter(ChapterEntity("math-3", "math", "Linear Equations in 2 Variables", "Graphical method,Elimination & Substitution,Consistency"))
            dao.insertChapter(ChapterEntity("math-4", "math", "Quadratic Equations", "Factorisation,Quadratic formula,Nature of roots"))
            dao.insertChapter(ChapterEntity("math-5", "math", "Introduction to Trigonometry", "Trigonometric ratios,Trigonometric identities,Specific angles"))
            dao.insertChapter(ChapterEntity("math-6", "math", "Coordinate Geometry", "Distance formula,Section formula,Area of a triangle"))
            dao.insertChapter(ChapterEntity("math-7", "math", "Statistics", "Mean of grouped data,Median,Mode,Ogive curves"))
            dao.insertChapter(ChapterEntity("math-8", "math", "Circles", "Tangent to a circle,Length of tangents from external point"))

            // Social Studies Chapters
            dao.insertChapter(ChapterEntity("soc-1", "social", "Advent of Europeans to India", "Carnatic Wars,Battle of Plassey,Battle of Buxar"))
            dao.insertChapter(ChapterEntity("soc-2", "social", "Opposition to British in Karnataka", "Hyder Ali and Tippu Sultan,Dondiya Wagh,Kittur Chennamma"))
            dao.insertChapter(ChapterEntity("soc-3", "social", "Indian Constitution", "Preamble,Salient features,Fundamental Rights & Duties"))
            dao.insertChapter(ChapterEntity("soc-4", "social", "Physiography of India", "Northern Mountains,Peninsular Plateau,Coastal Plains"))
            dao.insertChapter(ChapterEntity("soc-5", "social", "Climate & Soil of India", "Monsoons,Types of Soils,Soil Erosion & Conservation"))
            dao.insertChapter(ChapterEntity("soc-6", "social", "Water Resources of India", "Major Rivers,Irrigation types,Multipurpose River projects"))
            dao.insertChapter(ChapterEntity("soc-7", "social", "Land Reforms & Agriculture", "Tenancy reforms,Green Revolution,Cropping patterns"))
            dao.insertChapter(ChapterEntity("soc-8", "social", "Social & Religious Reforms", "Brahmo Samaj,Arya Samaj,Prarthana Samaj,Satyashodhak Samaj"))

            // Feed preloaded questions into SQLite db
            dao.insertQuestion(QuestionEntity(
                "q-sci-1", "science", "sci-1",
                "Which of the following is a displacement reaction?",
                "CaCO3 -> CaO + CO2", "2H2 + O2 -> 2H2O", "Fe + CuSO4 -> FeSO4 + Cu", "NaOH + HCl -> NaCl + H2O",
                2, "In this reaction, iron (Fe) displaces copper (Cu) from copper sulphate solution because iron is more reactive than copper."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-sci-2", "science", "sci-1",
                "What satisfies the law of conservation of mass in a chemical equation?",
                "No work done is zero", "The number of atoms of each element is equal on both sides", "The state symbols are solid", "Heat is evolved",
                1, "The total mass of elements present in products must be equal to total mass of elements present in reactants, which is achieved by balancing atoms."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-sci-3", "science", "sci-2",
                "A solution turns red litmus blue. Its pH is likely to be:",
                "1", "4", "5", "10",
                3, "Solutions that turn red litmus blue are basic in nature, meaning their pH is greater than 7."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-sci-4", "science", "sci-2",
                "What is the chemical name of Bleaching Powder?",
                "Calcium Oxychloride (CaOCl2)", "Calcium Carbonate", "Sodium Hydrogen Carbonate", "Calcium Sulphate Hemihydrate",
                0, "Bleaching powder is calcium oxychloride (CaOCl2), produced by the action of chlorine gas on dry slaked lime."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-sci-5", "science", "sci-3",
                "Which metal exists as a liquid at room temperature?",
                "Sodium", "Mercury", "Gallium", "Silver",
                1, "Mercury is the only metal that is liquid at room temperature under standard conditions."
            ))

            dao.insertQuestion(QuestionEntity(
                "q-math-1", "math", "math-1",
                "In an AP, if common difference d = -4, number of terms n = 7, and an = 4, then first term 'a' is:",
                "6", "7", "20", "28",
                3, "Using formula: an = a + (n - 1)d => 4 = a + 6(-4) => a = 28."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-math-2", "math", "math-1",
                "What is the sum of first 10 terms of the AP 2, 7, 12, ...?",
                "245", "110", "125", "300",
                0, "a = 2, d = 5. Sn = (n/2)[2a + (n-1)d] = 5*[4 + 45] = 245."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-math-3", "math", "math-2",
                "If AD/DB = 3/5 and AC = 5.6 cm with DE || BC, then AE represents:",
                "2.1 cm", "3.1 cm", "1.5 cm", "4.2 cm",
                0, "BPT theorem leads to: AD/DB = AE/EC. Thus x/(5.6-x) = 3/5 => x = 2.1 cm."
            ))

            dao.insertQuestion(QuestionEntity(
                "q-soc-1", "social", "soc-1",
                "The sea route from Europe to India was discovered by Vasco da Gama in:",
                "1492", "1498", "1502", "1600",
                1, "Portuguese explorer Vasco da Gama discovered the direct sea route to India and landed at Calicut in May 1498."
            ))
            dao.insertQuestion(QuestionEntity(
                "q-soc-2", "social", "soc-1",
                "Which battle in 1757 laid the foundation for British political rule in India?",
                "Battle of Buxar", "Battle of Plassey", "Third Carnatic War", "Battle of Wandiwash",
                1, "The Battle of Plassey was fought in 1757 between the British East India Company under Robert Clive and Siraj-ud-Daulah, Nawab of Bengal."
            ))
        }
    }
}
