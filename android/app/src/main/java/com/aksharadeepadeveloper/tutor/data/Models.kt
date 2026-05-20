package com.aksharadeepadeveloper.tutor.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "subjects")
data class SubjectEntity(
    @PrimaryKey val id: String,
    val name: String,
    val color: String,
    val icon: String
)

@Entity(tableName = "chapters")
data class ChapterEntity(
    @PrimaryKey val id: String,
    val subjectId: String,
    val name: String,
    val subtopics: String // Comma separated string list e.g., "Ohm's Law,Factors,Joule's Effect"
)

@Entity(tableName = "questions")
data class QuestionEntity(
    @PrimaryKey val id: String,
    val subjectId: String,
    val chapterId: String,
    val questionText: String,
    val option1: String,
    val option2: String,
    val option3: String,
    val option4: String,
    val correctOptionIndex: Int,
    val explanation: String
)

@Entity(tableName = "chapter_mastery")
data class ChapterMasteryEntity(
    @PrimaryKey val chapterId: String,
    val completed: Boolean,
    val score: Int, // Mastery average/highest percentage
    val quizzesTaken: Int
)

data class ChapterWithMastery(
    val id: String,
    val subjectId: String,
    val name: String,
    val subtopics: String,
    val completed: Boolean,
    val score: Int,
    val quizzesTaken: Int
)
