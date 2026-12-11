package kz.raspisanie.widget

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.widget.TextView

// Экран приложения: короткая инструкция, как добавить виджет
class MainActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = (24 * resources.displayMetrics.density).toInt()
        setContentView(TextView(this).apply {
            setBackgroundColor(Color.BLACK)
            setTextColor(Color.WHITE)
            textSize = 18f
            setPadding(pad, pad * 3, pad, pad)
            text = "Расписание 7 «Г»\n\n" +
                "Чтобы добавить виджет:\n" +
                "1. Долго нажми на пустое место главного экрана.\n" +
                "2. Выбери «Виджеты».\n" +
                "3. Найди «Расписание 7 «Г»» и перетащи на экран.\n\n" +
                "Нажатие на виджет открывает сайт с расписанием."
        })
        ScheduleWidget.updateAll(this)
    }
}
