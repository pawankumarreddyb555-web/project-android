package com.aksharadeepadeveloper.tutor.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aksharadeepadeveloper.tutor.data.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlin.math.max

class StudyViewModel(application: Application) : AndroidViewModel(application) {
    private val database = AppDatabase.getDatabase(application, viewModelScope)
    private val dao = database.studyDao()

    val subjects: StateFlow<List<SubjectEntity>> = dao.getAllSubjects()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Tracks current daily goal streak and reminder stats (using SharedPreferences)
    private val prefs = application.getSharedPreferences("akshara_prefs", android.content.Context.MODE_PRIVATE)

    private val _streak = MutableStateFlow(prefs.getInt("streak", 3))
    val streak: StateFlow<Int> = _streak.asStateFlow()

    private val _dailyGoalCompleted = MutableStateFlow(prefs.getBoolean("goal_completed", false))
    val dailyGoalCompleted: StateFlow<Boolean> = _dailyGoalCompleted.asStateFlow()

    private val _reminderTime = MutableStateFlow(prefs.getString("reminder_time", "18:30") ?: "18:30")
    val reminderTime: StateFlow<String> = _reminderTime.asStateFlow()

    fun getChaptersWithMastery(subjectId: String): Flow<List<ChapterWithMastery>> {
        return dao.getChaptersWithMastery(subjectId)
    }

    // Mark completion toggle
    fun toggleChapterCompletion(chapterId: String, currentlyCompleted: Boolean) {
        viewModelScope.launch {
            val currentMastery = dao.getMasteryForChapter(chapterId)
            val nextCompleted = !currentlyCompleted
            val nextScore = if (nextCompleted) max(currentMastery?.score ?: 0, 60) else 0

            val entity = ChapterMasteryEntity(
                chapterId = chapterId,
                completed = nextCompleted,
                score = nextScore,
                quizzesTaken = currentMastery?.quizzesTaken ?: 0
            )
            dao.saveMastery(entity)
            triggerDailyGoal()
        }
    }

    // Submit quiz answers and save score percentage
    fun submitQuiz(chapterId: String, correctCount: Int, totalCount: Int) {
        viewModelScope.launch {
            val scorePercent = ((correctCount.toFloat() / totalCount) * 100).toInt()
            val currentMastery = dao.getMasteryForChapter(chapterId)

            val updatedEntity = ChapterMasteryEntity(
                chapterId = chapterId,
                completed = (currentMastery?.completed ?: false) || (scorePercent >= 60),
                score = max(currentMastery?.score ?: 0, scorePercent),
                quizzesTaken = (currentMastery?.quizzesTaken ?: 0) + 1
            )
            dao.saveMastery(updatedEntity)
            triggerDailyGoal()
        }
    }

    fun getQuestionsForChapter(chapterId: String, onFinished: (List<QuestionEntity>) -> Unit) {
        viewModelScope.launch {
            val list = dao.getQuestionsForChapter(chapterId)
            onFinished(list.shuffled().take(5))
        }
    }

    fun updateReminderTime(time: String) {
        _reminderTime.value = time
        prefs.edit().putString("reminder_time", time).apply()
    }

    fun resetStreak() {
        _streak.value = 0
        _dailyGoalCompleted.value = false
        prefs.edit().putInt("streak", 0).putBoolean("goal_completed", false).apply()
    }

    private fun triggerDailyGoal() {
        if (!_dailyGoalCompleted.value) {
            _dailyGoalCompleted.value = true
            _streak.value += 1
            prefs.edit()
                .putInt("streak", _streak.value)
                .putBoolean("goal_completed", true)
                .apply()
        }
    }
}
