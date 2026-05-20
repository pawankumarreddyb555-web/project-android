package com.aksharadeepadeveloper.tutor.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Slate900 = Color(0xFF0F172A)
val Slate800 = Color(0xFF1E293B)
val Slate50 = Color(0xFFF8FAFC)
val Emerald600 = Color(0xFF059669)
val Emerald500 = Color(0xFF10B981)
val Blue600 = Color(0xFF2563EB)
val Amber600 = Color(0xFFD97706)
val Rose600 = Color(0xFFE11D48)

private val LightColorScheme = lightColorScheme(
    primary = Emerald600,
    secondary = Blue600,
    tertiary = Amber600,
    background = Slate50,
    surface = Color.White,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = Slate900,
    onSurface = Slate900,
    error = Rose600
)

@Composable
fun AksharaDeepaTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    // We enforce a clean high-contrast light theme as per Core Guidelines
    MaterialTheme(
        colorScheme = LightColorScheme,
        content = content
    )
}
