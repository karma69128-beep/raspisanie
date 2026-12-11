package kz.raspisanie.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.SystemClock
import android.text.SpannableString
import android.text.Spanned
import android.text.style.StyleSpan
import android.graphics.Typeface
import android.view.View
import android.widget.RemoteViews
import java.time.Duration
import java.time.LocalDateTime
import java.time.ZoneId

class ScheduleWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        updateAll(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        when (intent.action) {
            ACTION_TICK,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED,
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED -> updateAll(context)
        }
    }

    override fun onDisabled(context: Context) {
        alarms(context).cancel(tickIntent(context))
    }

    companion object {
        const val ACTION_TICK = "kz.raspisanie.widget.TICK"
        private const val SITE = "https://karma69128-beep.github.io/raspisanie/"

        private val DAY = arrayOf("ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС")
        private val DAY_ACC = arrayOf("понедельник", "вторник", "среду", "четверг", "пятницу", "субботу", "воскресенье")
        private val MON = arrayOf("ЯНВ", "ФЕВ", "МАР", "АПР", "МАЯ", "ИЮН", "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ", "ДЕК")

        private val ROWS = intArrayOf(R.id.row0, R.id.row1, R.id.row2, R.id.row3, R.id.row4, R.id.row5, R.id.row6)
        private val TIMES = intArrayOf(R.id.time0, R.id.time1, R.id.time2, R.id.time3, R.id.time4, R.id.time5, R.id.time6)
        private val SUBJS = intArrayOf(R.id.subj0, R.id.subj1, R.id.subj2, R.id.subj3, R.id.subj4, R.id.subj5, R.id.subj6)

        fun updateAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, ScheduleWidget::class.java))
            if (ids.isEmpty()) return
            val now = LocalDateTime.now()
            val views = build(context, now)
            manager.updateAppWidget(ids, views)
            scheduleNext(context, now)
        }

        private fun bold(s: String): CharSequence =
            SpannableString(s).apply { setSpan(StyleSpan(Typeface.BOLD), 0, s.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE) }

        private fun build(context: Context, now: LocalDateTime): RemoteViews {
            val v = RemoteViews(context.packageName, R.layout.widget)
            val white = context.getColor(R.color.white)
            val gray = context.getColor(R.color.gray)
            val dark = context.getColor(R.color.dark)
            val green = context.getColor(R.color.green)
            val orange = context.getColor(R.color.orange)

            val open = PendingIntent.getActivity(
                context, 0, Intent(Intent.ACTION_VIEW, Uri.parse(SITE)),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            v.setOnClickPendingIntent(R.id.root, open)

            val st = Schedule.state(now)
            if (st == null) {
                v.setTextViewText(R.id.date, "")
                for (i in ROWS.indices) v.setViewVisibility(ROWS[i], View.GONE)
                v.setViewVisibility(R.id.timer, View.GONE)
                v.setViewVisibility(R.id.far, View.VISIBLE)
                v.setTextViewText(R.id.label, "")
                v.setTextViewText(R.id.far, "Каникулы")
                v.setTextViewText(R.id.title, "Новый учебный год 1 сентября")
                v.setTextViewText(R.id.sub, "")
                v.setTextViewText(R.id.info, "")
                return v
            }

            val d = st.day
            v.setTextViewText(R.id.date, "${DAY[d.dayOfWeek.value - 1]}, ${d.dayOfMonth} ${MON[d.monthValue - 1]}")

            // Список уроков
            for (i in ROWS.indices) {
                val l = st.lessons.getOrNull(i)
                if (l == null) { v.setViewVisibility(ROWS[i], View.GONE); continue }
                v.setViewVisibility(ROWS[i], View.VISIBLE)
                val isNow = st.kind == Schedule.Kind.LESSON && st.focus.n == l.n
                val isNext = st.kind != Schedule.Kind.LESSON && st.focus.n == l.n
                val past = !now.isBefore(l.end)
                v.setTextViewText(TIMES[i], "${l.n} ${Schedule.BELLS[l.n].first}")
                v.setTextViewText(SUBJS[i], if (isNow || isNext) bold(l.subj) else l.subj)
                v.setTextColor(TIMES[i], when { isNow -> green; isNext -> orange; past -> dark; else -> gray })
                v.setTextColor(SUBJS[i], if (past) dark else white)
                v.setInt(ROWS[i], "setBackgroundResource",
                    when { isNow -> R.drawable.row_now; isNext -> R.drawable.row_next; else -> 0 })
            }

            // Правая часть: что сейчас и таймер
            val l = st.focus
            val label: String
            val title: String
            var color = white
            when (st.kind) {
                Schedule.Kind.LESSON -> { label = "ДО КОНЦА ${l.n} УРОКА"; title = l.subj; color = green }
                Schedule.Kind.BREAK -> { label = "ДО КОНЦА ПЕРЕМЕНЫ"; title = "Далее: ${l.subj}"; color = orange }
                Schedule.Kind.BEFORE -> { label = "ДО ${l.n} УРОКА"; title = l.subj }
            }
            v.setTextViewText(R.id.label, label)
            v.setTextViewText(R.id.title, title)
            v.setTextViewText(R.id.sub, Schedule.room(l.subj))

            val left = Duration.between(now, st.until).toMillis()
            if (left > 20 * 3600_000L) {
                // До уроков больше суток: без секундомера, просто день
                v.setViewVisibility(R.id.timer, View.GONE)
                v.setViewVisibility(R.id.far, View.VISIBLE)
                val days = java.time.temporal.ChronoUnit.DAYS.between(now.toLocalDate(), d)
                v.setTextViewText(R.id.far,
                    if (days == 1L) "завтра" else if (days < 7) "в ${DAY_ACC[d.dayOfWeek.value - 1]}" else "${d.dayOfMonth} ${MON[d.monthValue - 1].lowercase()}")
            } else {
                v.setViewVisibility(R.id.far, View.GONE)
                v.setViewVisibility(R.id.timer, View.VISIBLE)
                v.setChronometer(R.id.timer, SystemClock.elapsedRealtime() + left, null, true)
                v.setChronometerCountDown(R.id.timer, true)
                v.setTextColor(R.id.timer, color)
            }

            val first = st.lessons.first()
            val last = st.lessons.last()
            val remaining = st.lessons.count { now.isBefore(it.end) }
            v.setTextViewText(R.id.info,
                "Старт дня в ${Schedule.BELLS[first.n].first}\n" +
                "Конец в ${Schedule.BELLS[last.n].second}\n" +
                "Осталось уроков: $remaining")
            return v
        }

        private fun alarms(context: Context) = context.getSystemService(AlarmManager::class.java)

        private fun tickIntent(context: Context): PendingIntent =
            PendingIntent.getBroadcast(
                context, 1,
                Intent(context, ScheduleWidget::class.java).setAction(ACTION_TICK),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

        // Обновить виджет на ближайшем звонке (или через 15 минут)
        private fun scheduleNext(context: Context, now: LocalDateTime) {
            val st = Schedule.state(now)
            var next = now.plusMinutes(15)
            if (st != null) {
                val marks = st.lessons.flatMap { listOf(it.start, it.end) }.filter { it.isAfter(now) }
                marks.minOrNull()?.let { if (it.isBefore(next)) next = it.plusSeconds(1) }
            }
            val at = next.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
            val am = alarms(context)
            val pi = tickIntent(context)
            try {
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms())
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC, at, pi)
                else
                    am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi)
            } catch (e: SecurityException) {
                am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi)
            }
        }
    }
}
