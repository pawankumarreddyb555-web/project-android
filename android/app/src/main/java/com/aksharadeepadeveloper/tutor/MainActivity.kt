package com.aksharadeepadeveloper.tutor

import android.os.Bundle
import android.os.CountDownTimer
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.animation.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.fillPath
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.aksharadeepadeveloper.tutor.data.*
import com.aksharadeepadeveloper.tutor.ui.theme.*
import com.aksharadeepadeveloper.tutor.viewmodel.StudyViewModel
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

class MainActivity : ComponentActivity() {
    private val viewModel: StudyViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AksharaDeepaTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainAppLayout(viewModel)
                }
            }
        }
    }
}

@Composable
fun MainAppLayout(viewModel: StudyViewModel) {
    var activeTab by remember { mutableStateOf("dashboard") }
    var activeQuizChapter by remember { mutableStateOf<Pair<String, String>?>(null) } // chapterId, chapterName

    val streak by viewModel.streak.collectAsStateWithLifecycle()
    val dailyGoalCompleted by viewModel.dailyGoalCompleted.collectAsStateWithLifecycle()
    val reminderTime by viewModel.reminderTime.collectAsStateWithLifecycle()

    val context = LocalContext.current

    Scaffold(
        topBar = {
            SmallTopAppBar(
                title = {
                    Column {
                        Text(
                            "AKSHARA-DEEPA TUTOR",
                            fontWeight = FontWeight.Black,
                            fontSize = 15.sp,
                            letterSpacing = 0.5.sp
                        )
                        Text(
                            "SSLC Self-Study Companion - Rural India",
                            fontSize = 9.sp,
                            color = Emerald600,
                            fontWeight = FontWeight.Bold
                        )
                    }
                },
                navigationIcon = {
                    Box(
                        modifier = Modifier
                            .padding(start = 12.dp, end = 8.dp)
                            .size(34.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(Brush.linearGradient(listOf(Emerald600, Emerald500))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("AD", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    }
                },
                actions = {
                    IconButton(onClick = { Toast.makeText(context, "All content loaded offline! 📚", Toast.LENGTH_SHORT).show() }) {
                        Icon(Icons.Default.CloudQueue, "Status", tint = Emerald600)
                    }
                },
                colors = TopAppBarDefaults.smallTopAppBarColors(containerColor = Color.White)
            )
        },
        bottomBar = {
            NavigationBar(containerColor = Color.White) {
                NavigationBarItem(
                    selected = activeTab == "dashboard",
                    onClick = { activeTab = "dashboard" },
                    icon = { Icon(Icons.Default.Dashboard, "Dashboard") },
                    label = { Text("Dashboard", fontSize = 11.sp, fontWeight = FontWeight.SemiBold) }
                )
                NavigationBarItem(
                    selected = activeTab == "syllabus",
                    onClick = { activeTab = "syllabus" },
                    icon = { Icon(Icons.Default.Book, "Syllabus") },
                    label = { Text("Syllabus", fontSize = 11.sp, fontWeight = FontWeight.SemiBold) }
                )
                NavigationBarItem(
                    selected = activeTab == "settings",
                    onClick = { activeTab = "settings" },
                    icon = { Icon(Icons.Default.Notifications, "Alarm") },
                    label = { Text("Study Alarm", fontSize = 11.sp, fontWeight = FontWeight.SemiBold) }
                )
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (activeTab) {
                "dashboard" -> DashboardScreen(
                    viewModel = viewModel,
                    onNavigateToSyllabus = { activeTab = "syllabus" },
                    onNavigateToSettings = { activeTab = "settings" },
                    onStartQuiz = { chapterId, name -> activeQuizChapter = Pair(chapterId, name) }
                )
                "syllabus" -> SyllabusScreen(
                    viewModel = viewModel,
                    onStartQuiz = { chapterId, name -> activeQuizChapter = Pair(chapterId, name) }
                )
                "settings" -> SettingsScreen(
                    viewModel = viewModel,
                    streak = streak,
                    dailyGoalCompleted = dailyGoalCompleted,
                    reminderTime = reminderTime
                )
            }

            // Quiz Overlay dialog container
            activeQuizChapter?.let { (chId, name) ->
                QuizDialog(
                    chapterId = chId,
                    chapterName = name,
                    viewModel = viewModel,
                    onDismiss = { activeQuizChapter = null }
                )
            }
        }
    }
}

// Helper object holding Subject metrics matching frontend details
data class LocalStats(
    val completed: Int,
    val total: Int,
    val percent: Int,
    val averageMastery: Int,
    val gapCount: Int
)

@Composable
fun DashboardScreen(
    viewModel: StudyViewModel,
    onNavigateToSyllabus: () -> Unit,
    onNavigateToSettings: () -> Unit,
    onStartQuiz: (String, String) -> Unit
) {
    val streak by viewModel.streak.collectAsStateWithLifecycle()
    val dailyGoalCompleted by viewModel.dailyGoalCompleted.collectAsStateWithLifecycle()

    // Query states for dynamic calculations
    var scienceStats by remember { mutableStateOf(LocalStats(0, 8, 0, 0, 0)) }
    var mathStats by remember { mutableStateOf(LocalStats(0, 8, 0, 0, 0)) }
    var socialStats by remember { mutableStateOf(LocalStats(0, 8, 0, 0, 0)) }

    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        viewModel.getChaptersWithMastery("science").collect { list ->
            val comp = list.count { it.completed }
            val total = list.size.coerceAtLeast(1)
            val graded = list.filter { it.score > 0 }
            val avg = if (graded.isNotEmpty()) graded.sumOf { it.score } / graded.size else 0
            val gaps = graded.count { it.score in 1..59 }
            scienceStats = LocalStats(comp, total, (comp * 100) / total, avg, gaps)
        }
    }

    LaunchedEffect(Unit) {
        viewModel.getChaptersWithMastery("math").collect { list ->
            val comp = list.count { it.completed }
            val total = list.size.coerceAtLeast(1)
            val graded = list.filter { it.score > 0 }
            val avg = if (graded.isNotEmpty()) graded.sumOf { it.score } / graded.size else 0
            val gaps = graded.count { it.score in 1..59 }
            mathStats = LocalStats(comp, total, (comp * 100) / total, avg, gaps)
        }
    }

    LaunchedEffect(Unit) {
        viewModel.getChaptersWithMastery("social").collect { list ->
            val comp = list.count { it.completed }
            val total = list.size.coerceAtLeast(1)
            val graded = list.filter { it.score > 0 }
            val avg = if (graded.isNotEmpty()) graded.sumOf { it.score } / graded.size else 0
            val gaps = graded.count { it.score in 1..59 }
            socialStats = LocalStats(comp, total, (comp * 100) / total, avg, gaps)
        }
    }

    val overallPercent = ((scienceStats.completed + mathStats.completed + socialStats.completed) * 100 / 24).coerceIn(0, 100)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {

        // Heading streak status banner
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Slate900),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(100.dp))
                            .background(Color(0xFF1E293B))
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(Icons.Default.Bolt, "Streak", tint = Color(0xFFF97316), modifier = Modifier.size(16.dp))
                            Text("$streak Day Streak", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 10.sp)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text("SSLC Target Board Study Mission", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    Text(
                        "Track chapter competencies across core subjects. Study at least 1 chapter or mock quiz daily to complete your goal streak!",
                        color = Color(0xFF94A3B8),
                        fontSize = 11.sp,
                        lineHeight = 15.sp,
                        modifier = Modifier.padding(vertical = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Overall Progress", color = Color(0xFF64748B), fontSize = 11.sp)
                            Text("${scienceStats.completed + mathStats.completed + socialStats.completed} / 24 Chapters", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                        }

                        Box(contentAlignment = Alignment.Center, modifier = Modifier.size(54.dp)) {
                            CircularProgressIndicator(
                                progress = overallPercent / 100f,
                                strokeWidth = 5.dp,
                                color = Emerald500,
                                trackColor = Color(0xFF334155),
                                modifier = Modifier.fillMaxSize()
                            )
                            Text("${overallPercent}%", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // Strength Map / Spider web chart drawn natively in Canvas
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFF1F5F9)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.align(Alignment.Start)
                    ) {
                        Icon(Icons.Default.Adjust, "Skill Map", tint = Emerald600)
                        Text("Your Strength Map (Target 100%)", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Draw Spider Chart natively inside Compose Canvas
                    val scVal = scienceStats.averageMastery.coerceAtLeast(15)
                    val maVal = mathStats.averageMastery.coerceAtLeast(15)
                    val soVal = socialStats.averageMastery.coerceAtLeast(15)

                    Canvas(
                        modifier = Modifier
                            .size(200.dp)
                            .padding(10.dp)
                    ) {
                        val cx = size.width / 2f
                        val cy = size.height / 2f
                        val maxR = size.width / 2.2f

                        val getX = { value: Int, angleRad: Double ->
                            val r = (value / 100f) * maxR
                            (cx + r * cos(angleRad)).toFloat()
                        }
                        val getY = { value: Int, angleRad: Double ->
                            val r = (value / 100f) * maxR
                            (cy + r * sin(angleRad)).toFloat()
                        }

                        // Angles in radians
                        val angSci = -PI / 2
                        val angMath = -PI / 2 + (2 * PI) / 3
                        val angSoc = -PI / 2 + (4 * PI) / 3

                        // Draw reference circle grid
                        drawCircle(color = Color(0xFFF1F5F9), radius = maxR, style = Stroke(width = 2f))
                        drawCircle(color = Color(0xFFF1F5F9), radius = maxR * 0.75f, style = Stroke(width = 1f))
                        drawCircle(color = Color(0xFFF1F5F9), radius = maxR * 0.5f, style = Stroke(width = 1f))
                        drawCircle(color = Color(0xFFF1F5F9), radius = maxR * 0.25f, style = Stroke(width = 1f))

                        // Draw lines on axes
                        drawLine(color = Color(0xFFE2E8F0), start = Offset(cx, cy), end = Offset(getX(100, angSci), getY(100, angSci)), strokeWidth = 1f)
                        drawLine(color = Color(0xFFE2E8F0), start = Offset(cx, cy), end = Offset(getX(100, angMath), getY(100, angMath)), strokeWidth = 1f)
                        drawLine(color = Color(0xFFE2E8F0), start = Offset(cx, cy), end = Offset(getX(100, angSoc), getY(100, angSoc)), strokeWidth = 1f)

                        // Draw Student Mastery Polygon
                        val path = Path().apply {
                            moveTo(getX(scVal, angSci), getY(scVal, angSci))
                            lineTo(getX(maVal, angMath), getY(maVal, angMath))
                            lineTo(getX(soVal, angSoc), getY(soVal, angSoc))
                            close()
                        }

                        drawPath(path = path, color = Color(0x3310B981))
                        drawPath(path = path, color = Emerald500, style = Stroke(width = 5f))

                        // Mark points
                        drawCircle(color = Color.White, radius = 8f, center = Offset(getX(scVal, angSci), getY(scVal, angSci)))
                        drawCircle(color = Emerald600, radius = 5f, center = Offset(getX(scVal, angSci), getY(scVal, angSci)))

                        drawCircle(color = Color.White, radius = 8f, center = Offset(getX(maVal, angMath), getY(maVal, angMath)))
                        drawCircle(color = Blue600, radius = 5f, center = Offset(getX(maVal, angMath), getY(maVal, angMath)))

                        drawCircle(color = Color.White, radius = 8f, center = Offset(getX(soVal, angSoc), getY(soVal, angSoc)))
                        drawCircle(color = Amber600, radius = 5f, center = Offset(getX(soVal, angSoc), getY(soVal, angSoc)))
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Science", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                            Text("${scVal}%", fontSize = 12.sp, fontWeight = FontWeight.Black, color = Emerald600)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Mathematics", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                            Text("${maVal}%", fontSize = 12.sp, fontWeight = FontWeight.Black, color = Blue600)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Social Studies", fontSize = 10.sp, color = Color.Gray, fontWeight = FontWeight.Bold)
                            Text("${soVal}%", fontSize = 12.sp, fontWeight = FontWeight.Black, color = Amber600)
                        }
                    }
                }
            }
        }

        // Action Study scheduler status box
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFF1F5F9)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Icon(Icons.Default.Alarm, "Clock", tint = Emerald600)
                            Text("Study Alarm Status", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        }

                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(100.dp))
                                .background(if (dailyGoalCompleted) Color(0xFFECFDF5) else Color(0xFFFEF3C7))
                                .padding(horizontal = 8.dp, vertical = 3.dp)
                        ) {
                            Text(
                                if (dailyGoalCompleted) "Completed Today ✅" else "Alarm Scheduled ⏳",
                                color = if (dailyGoalCompleted) Emerald600 else Amber600,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    Text("We've scheduled local daily evening notifications to help you build routine, reminding you to study on time.", fontSize = 11.sp, color = Color.Gray)

                    Button(
                        onClick = onNavigateToSettings,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF1F5F9), contentColor = Slate900),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Configure alarm settings", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Browse full chapters trigger
        item {
            Button(
                onClick = onNavigateToSyllabus,
                colors = ButtonDefaults.buttonColors(containerColor = Slate900),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
            ) {
                Text("Browse All 24 Syllabus Chapters", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Spacer(modifier = Modifier.width(4.dp))
                Icon(Icons.Default.ArrowForward, "Syllabus", modifier = Modifier.size(16.dp))
            }
        }
    }
}

@Composable
fun SyllabusScreen(
    viewModel: StudyViewModel,
    onStartQuiz: (String, String) -> Unit
) {
    val subjects by viewModel.subjects.collectAsStateWithLifecycle()
    var expandedSubjectId by remember { mutableStateOf<String?>("science") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Core SSLC Curriculum Tracker", fontWeight = FontWeight.Bold, fontSize = 16.sp)
            Text("Expand any subject node to manage your chapter checkpoints and take timed mock assessments.", fontSize = 11.sp, color = Color.Gray)
            Spacer(modifier = Modifier.height(4.dp))
        }

        items(subjects) { subject ->
            val statsFlow = remember(subject.id) { viewModel.getChaptersWithMastery(subject.id) }
            val chaptersList by statsFlow.collectAsStateWithLifecycle(initialValue = emptyList())

            val isExpanded = expandedSubjectId == subject.id

            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, Color(0xFFF1F5F9)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.animateContentSize()) {
                    // Header Click Row
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { expandedSubjectId = if (isExpanded) null else subject.id }
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(
                                        when (subject.id) {
                                            "science" -> Color(0xFFD1FAE5)
                                            "math" -> Color(0xFFDBEAFE)
                                            else -> Color(0xFFFEF3C7)
                                        }
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = when (subject.id) {
                                        "science" -> Icons.Default.Science
                                        "math" -> Icons.Default.Calculate
                                        else -> Icons.Default.Public
                                    },
                                    contentDescription = subject.name,
                                    tint = when (subject.id) {
                                        "science" -> Emerald600
                                        "math" -> Blue600
                                        else -> Amber600
                                    },
                                    modifier = Modifier.size(20.dp)
                                )
                            }

                            Column {
                                Text(subject.name, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                val completed = chaptersList.count { it.completed }
                                Text("$completed / ${chaptersList.size} Chapters cleared", fontSize = 10.sp, color = Color.Gray)
                            }
                        }

                        Icon(
                            imageVector = if (isExpanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                            contentDescription = "Expand",
                            tint = Color.Gray
                        )
                    }

                    // Chapters details inside expanded subject
                    if (isExpanded) {
                        Divider(color = Color(0xFFF1F5F9))
                        chaptersList.forEach { chapter ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .border(BorderStroke(0.5.dp, Color(0xFFF8FAFC)))
                                    .padding(vertical = 12.dp, horizontal = 16.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Checkbox(
                                        checked = chapter.completed,
                                        onCheckedChange = { viewModel.toggleChapterCompletion(chapter.id, chapter.completed) },
                                        colors = CheckboxDefaults.colors(checkedColor = Emerald600)
                                    )

                                    Column {
                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                                        ) {
                                            Text(
                                                chapter.name,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 12.sp,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            if (chapter.score in 1..59) {
                                                Box(
                                                    modifier = Modifier
                                                        .clip(RoundedCornerShape(4.dp))
                                                        .background(Color(0xFFFEE2E2))
                                                        .padding(horizontal = 4.dp, vertical = 1.dp)
                                                ) {
                                                    Text("Gap Area", color = Color.Red, fontSize = 7.sp, fontWeight = FontWeight.Bold)
                                                }
                                            }
                                        }

                                        Text(
                                            "Subtopics: ${chapter.subtopics.replace(",", " • ")}",
                                            fontSize = 9.sp,
                                            color = Color.Gray,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )

                                        if (chapter.score > 0) {
                                            Text(
                                                "Quiz Competency: ${chapter.score}% (${chapter.quizzesTaken} sessions)",
                                                fontSize = 9.sp,
                                                color = Emerald600,
                                                fontWeight = FontWeight.SemiBold
                                            )
                                        }
                                    }
                                }

                                IconButton(
                                    onClick = { onStartQuiz(chapter.id, chapter.name) },
                                    modifier = Modifier
                                        .size(32.dp)
                                        .background(Emerald600, CircleShape)
                                ) {
                                    Icon(
                                        Icons.Default.PlayArrow,
                                        "Take Quiz",
                                        tint = Color.White,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun SettingsScreen(
    viewModel: StudyViewModel,
    streak: Int,
    dailyGoalCompleted: Boolean,
    reminderTime: String
) {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(54.dp)
                .background(Color(0xFFECFDF5), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.NotificationsActive, "Alarm", tint = Emerald600, modifier = Modifier.size(28.dp))
        }

        Text("Study Alarm Settings", fontWeight = FontWeight.Bold, fontSize = 16.sp)
        Text(
            "Configure your daily self-study reminder time. An in-app alarm will automatically nudge you to complete daily tasks.",
            fontSize = 11.sp,
            color = Color.Gray,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 16.dp)
        )

        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            border = BorderStroke(1.dp, Color(0xFFF1F5F9)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Alarm Scheduled At:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Slate800)
                
                OutlinedTextField(
                    value = reminderTime,
                    onValueChange = { viewModel.updateReminderTime(it) },
                    placeholder = { Text("18:30 (Daily evening)") },
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                Divider(color = Color(0xFFF1F5F9), modifier = Modifier.padding(vertical = 4.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Daily Goal Status:", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Text(
                        if (dailyGoalCompleted) "Completed Today ✅" else "Pending Study Goal ⏳",
                        fontSize = 11.sp,
                        color = if (dailyGoalCompleted) Emerald600 else Amber600,
                        fontWeight = FontWeight.Bold
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Current Streak:", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Text("$streak days", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFFF97316))
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedButton(
                onClick = { viewModel.resetStreak() },
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                Text("Reset Streak", fontSize = 12.sp)
            }

            Button(
                onClick = {
                    Toast.makeText(context, "Study Alarm set for ${reminderTime} successfully! ⏰", Toast.LENGTH_SHORT).show()
                },
                colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.weight(1.5f)
            ) {
                Text("Arm Study Alarm", fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun QuizDialog(
    chapterId: String,
    chapterName: String,
    viewModel: StudyViewModel,
    onDismiss: () -> Unit
) {
    var questions by remember { mutableStateOf<List<QuestionEntity>>(emptyList()) }
    var currentIdx by remember { mutableStateOf(0) }
    var answers by remember { mutableStateOf<MutableMap<Int, Int>>(mutableMapOf()) }
    var quizCompleted by remember { mutableStateOf(false) }
    var selectedOption by remember { mutableStateOf<Int?>(null) }
    var scorePercent by remember { mutableStateOf(0) }

    var timerVal by remember { mutableStateOf(60) }
    var timer: CountDownTimer? by remember { mutableStateOf(null) }

    val context = LocalContext.current

    LaunchedEffect(chapterId) {
        viewModel.getQuestionsForChapter(chapterId) { loaded ->
            questions = loaded
            if (loaded.isNotEmpty()) {
                // Config automatic countdown timer
                timer = object : CountDownTimer(60000, 1000) {
                    override fun onTick(millisUntilFinished: Long) {
                        timerVal = (millisUntilFinished / 1000).toInt()
                    }

                    override fun onFinish() {
                        timerVal = 0
                        // Auto submit quiz on timeout
                        if (!quizCompleted) {
                            var correct = 0
                            questions.forEachIndexed { i, q ->
                                if (answers[i] == q.correctOptionIndex) correct++
                            }
                            scorePercent = (correct * 100 / questions.size)
                            viewModel.submitQuiz(chapterId, correct, questions.size)
                            quizCompleted = true
                            Toast.makeText(context, "Time is up! Quiz submitted.", Toast.LENGTH_SHORT).show()
                        }
                    }
                }.start()
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            timer?.cancel()
        }
    }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 24.dp)
        ) {
            Column(
                modifier = Modifier
                    .padding(16.dp)
                    .fillMaxWidth()
            ) {
                // Header row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        chapterName,
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        color = Slate900,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    IconButton(onClick = onDismiss, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Default.Close, "Close")
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                if (!quizCompleted) {
                    // Timer bar representation
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Question ${currentIdx + 1} of ${questions.size}", fontSize = 10.sp, color = Color.Gray)
                        Text("${timerVal} seconds remaining ⏰", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = if (timerVal <= 15) Color.Red else Emerald600)
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    if (questions.isNotEmpty()) {
                        val q = questions[currentIdx]

                        Text(q.questionText, fontWeight = FontWeight.Bold, fontSize = 13.sp, lineHeight = 18.sp)
                        Spacer(modifier = Modifier.height(12.dp))

                        val optionsList = listOf(q.option1, q.option2, q.option3, q.option4)
                        optionsList.forEachIndexed { optIndex, optionText ->
                            val isSelected = selectedOption == optIndex
                            OutlinedCard(
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.5.dp, if (isSelected) Emerald600 else Color(0xFFE2E8F0)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp)
                                    .clickable {
                                        selectedOption = optIndex
                                        answers[currentIdx] = optIndex
                                    }
                            ) {
                                Text(
                                    optionText,
                                    modifier = Modifier.padding(12.dp),
                                    fontSize = 11.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        // Next/Back control buttons
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            OutlinedButton(
                                onClick = {
                                    if (currentIdx > 0) {
                                        currentIdx--
                                        selectedOption = answers[currentIdx]
                                    }
                                },
                                enabled = currentIdx > 0,
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text("Back", fontSize = 11.sp)
                            }

                            Button(
                                onClick = {
                                    if (currentIdx < questions.size - 1) {
                                        currentIdx++
                                        selectedOption = answers[currentIdx]
                                    } else {
                                        timer?.cancel()
                                        var correct = 0
                                        questions.forEachIndexed { i, q ->
                                            if (answers[i] == q.correctOptionIndex) correct++
                                        }
                                        scorePercent = (correct * 100 / questions.size)
                                        viewModel.submitQuiz(chapterId, correct, questions.size)
                                        quizCompleted = true
                                    }
                                },
                                enabled = selectedOption != null,
                                colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(if (currentIdx == questions.size - 1) "Submit" else "Next", fontSize = 11.sp)
                            }
                        }
                    } else {
                        CircularProgressIndicator(modifier = Modifier.align(Alignment.CenterHorizontally))
                    }
                } else {
                    // Quiz session results summary
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            if (scorePercent >= 60) "Congratulations! 🎉" else "Keep learning! 💪",
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("You scored $scorePercent% in the timed mock quiz.", fontSize = 11.sp, color = Color.Gray)

                        Spacer(modifier = Modifier.height(16.dp))

                        val currentQ = questions.getOrNull(currentIdx)
                        if (currentQ != null) {
                            Card(
                                shape = RoundedCornerShape(12.dp),
                                colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text("Explanation check (Q${currentIdx + 1}):", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Emerald600)
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        currentQ.explanation,
                                        fontSize = 11.sp,
                                        lineHeight = 15.sp,
                                        color = Slate800
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = {
                                    currentIdx = 0
                                    answers.clear()
                                    selectedOption = null
                                    quizCompleted = false
                                    timerVal = 60
                                    timer?.start()
                                },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Retake", fontSize = 11.sp)
                            }

                            Button(
                                onClick = onDismiss,
                                colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                modifier = Modifier.weight(1.5f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text("Close Results", fontSize = 11.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}
