package com.aksharadeepadeveloper.tutor.data

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface StudyDao {
    @Query("SELECT * FROM subjects")
    fun getAllSubjects(): Flow<List<SubjectEntity>>

    @Query("""
        SELECT c.id, c.subjectId, c.name, c.subtopics, 
               coalesce(m.completed, 0) as completed, 
               coalesce(m.score, 0) as score, 
               coalesce(m.quizzesTaken, 0) as quizzesTaken
        FROM chapters c
        LEFT JOIN chapter_mastery m ON c.id = m.chapterId
        WHERE c.subjectId = :subjectId
    """)
    fun getChaptersWithMastery(subjectId: String): Flow<List<ChapterWithMastery>>

    @Query("SELECT * FROM chapter_mastery")
    fun getAllMastery(): Flow<List<ChapterMasteryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSubject(subject: SubjectEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertChapter(chapter: ChapterEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertQuestion(question: QuestionEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveMastery(mastery: ChapterMasteryEntity)

    @Query("SELECT * FROM questions WHERE chapterId = :chapterId")
    suspend fun getQuestionsForChapter(chapterId: String): List<QuestionEntity>

    @Query("SELECT * FROM chapter_mastery WHERE chapterId = :chapterId")
    suspend fun getMasteryForChapter(chapterId: String): ChapterMasteryEntity?
}
