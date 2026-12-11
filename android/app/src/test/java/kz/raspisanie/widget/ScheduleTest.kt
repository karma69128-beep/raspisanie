package kz.raspisanie.widget

import org.junit.Assert.assertEquals
import org.junit.Test
import java.time.LocalDateTime

class ScheduleTest {
    private fun s(t: String) = Schedule.state(LocalDateTime.parse(t))!!

    @Test fun beforeLessons() {
        val st = s("2026-12-11T12:12")
        assertEquals(Schedule.Kind.BEFORE, st.kind)
        assertEquals(0, st.focus.n)
        assertEquals("География", st.focus.subj)
        assertEquals(7, st.lessons.size)
    }

    @Test fun duringLesson() {
        val st = s("2026-12-11T14:20")
        assertEquals(Schedule.Kind.LESSON, st.kind)
        assertEquals("Казахский язык", st.focus.subj)
        assertEquals("2026-12-11T14:40", st.until.toString())
    }

    @Test fun duringBreak() {
        val st = s("2026-12-11T14:45")
        assertEquals(Schedule.Kind.BREAK, st.kind)
        assertEquals("Информатика", st.focus.subj)
        assertEquals("2026-12-11T14:50", st.until.toString())
    }

    @Test fun nextDays() {
        assertEquals("2026-12-14", s("2026-12-11T19:00").day.toString())  // пятница вечер -> понедельник
        assertEquals("2026-12-17", s("2026-12-15T20:00").day.toString())  // 16 декабря праздник
        assertEquals("2027-01-11", s("2026-12-26T12:00").day.toString())  // зимние каникулы
        assertEquals(1, s("2026-12-14T10:00").focus.n)                    // в понедельник с 1 урока
    }

    @Test fun rooms() {
        assertEquals("каб. 54", Schedule.room("География"))
        assertEquals("спортзал", Schedule.room("Физра"))
    }
}
