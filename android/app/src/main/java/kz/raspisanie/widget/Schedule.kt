package kz.raspisanie.widget

import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime

// Расписание 7 «Г», 2 смена. Те же данные, что на сайте и в виджете Scriptable.
object Schedule {
    val BELLS = listOf(
        "13:15" to "13:55",
        "14:00" to "14:40",
        "14:50" to "15:30",
        "15:45" to "16:25",
        "16:35" to "17:15",
        "17:20" to "18:00",
        "18:05" to "18:45"
    )

    // Номер урока -> предмет (null — урока нет)
    private val DAYS: Map<DayOfWeek, List<String?>> = mapOf(
        DayOfWeek.MONDAY to listOf(null, "Русская литература", "Физика", "Алгебра", "История", "Физра"),
        DayOfWeek.TUESDAY to listOf(null, "Худ. труд", "Английский", "Русский язык", "Казахский язык", "Биология", "Алгебра"),
        DayOfWeek.WEDNESDAY to listOf("Физика", "Геометрия", "Английский", "Биология", "Химия", "Казахский язык", "Русский язык"),
        DayOfWeek.THURSDAY to listOf("Физра", "Русский язык", "Русская литература", "Физра", "Алгебра", "Казахский язык", "История"),
        DayOfWeek.FRIDAY to listOf("География", "Казахский язык", "Информатика", "Английский", "Физра", "Геометрия", "Всемирная история")
    )

    private val ROOMS = mapOf(
        "Алгебра" to "61", "Геометрия" to "61", "Биология" to "34",
        "Русский язык" to "11", "Русская литература" to "11", "Физика" to "62",
        "Химия" to "52", "География" to "54", "История" to "45",
        "Всемирная история" to "45", "Английский" to "57А / 19", "Физра" to "спортзал",
        "Казахский язык" to "8 / 44", "Информатика" to "53 / 17", "Худ. труд" to "34"
    )

    // Праздники и каникулы: [с, по] включительно
    private val OFF = listOf(
        "2026-10-26" to "2026-11-01",
        "2026-12-16" to "2026-12-16",
        "2026-12-28" to "2027-01-10",
        "2027-03-08" to "2027-03-08",
        "2027-03-22" to "2027-03-28",
        "2027-05-01" to "2027-05-10",
        "2027-05-26" to "2027-08-31"
    ).map { LocalDate.parse(it.first) to LocalDate.parse(it.second) }

    data class Lesson(val n: Int, val subj: String, val start: LocalDateTime, val end: LocalDateTime)

    enum class Kind { BEFORE, LESSON, BREAK }

    data class State(
        val day: LocalDate,
        val lessons: List<Lesson>,
        val kind: Kind,
        val focus: Lesson,       // текущий или следующий урок
        val until: LocalDateTime // до какого момента идёт отсчёт
    )

    fun room(subj: String): String {
        val r = ROOMS[subj] ?: return ""
        return if (r.first().isDigit()) "каб. $r" else r
    }

    private fun isSchoolDay(d: LocalDate): Boolean =
        DAYS.containsKey(d.dayOfWeek) && OFF.none { !d.isBefore(it.first) && !d.isAfter(it.second) }

    fun lessons(d: LocalDate): List<Lesson> =
        (DAYS[d.dayOfWeek] ?: emptyList()).mapIndexedNotNull { n, s ->
            s?.let {
                Lesson(n, it,
                    d.atTime(LocalTime.parse(BELLS[n].first)),
                    d.atTime(LocalTime.parse(BELLS[n].second)))
            }
        }

    fun state(now: LocalDateTime): State? {
        var day = now.toLocalDate()
        var list = if (isSchoolDay(day)) lessons(day) else emptyList()
        if (list.isEmpty() || !now.isBefore(list.last().end)) {
            var i = 1
            while (i < 200 && !isSchoolDay(now.toLocalDate().plusDays(i.toLong()))) i++
            if (i >= 200) return null
            day = now.toLocalDate().plusDays(i.toLong())
            list = lessons(day)
        }
        val idx = list.indexOfFirst { now.isBefore(it.end) }
        val l = list[idx]
        return when {
            !now.isBefore(l.start) -> State(day, list, Kind.LESSON, l, l.end)
            idx > 0 -> State(day, list, Kind.BREAK, l, l.start)
            else -> State(day, list, Kind.BEFORE, l, l.start)
        }
    }
}
