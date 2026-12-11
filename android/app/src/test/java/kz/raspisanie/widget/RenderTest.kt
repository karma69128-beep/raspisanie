package kz.raspisanie.widget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import android.widget.FrameLayout
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.io.FileOutputStream
import java.time.LocalDateTime

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w400dp-h800dp-xxhdpi")
class RenderTest {

    @Test
    fun logic() {
        fun s(t: String) = Schedule.state(LocalDateTime.parse(t))!!
        assertEquals(Schedule.Kind.BEFORE, s("2026-12-11T10:00").kind)
        assertEquals(Schedule.Kind.LESSON, s("2026-12-11T14:20").kind)
        assertEquals(1, s("2026-12-11T14:20").focus.n)
        assertEquals(Schedule.Kind.BREAK, s("2026-12-11T14:45").kind)
        assertEquals("2026-12-14", s("2026-12-11T19:00").day.toString())
        assertEquals("2026-12-17", s("2026-12-15T20:00").day.toString())
        assertEquals("2027-01-11", s("2026-12-26T12:00").day.toString())
    }

    @Test
    fun render() {
        val ctx = ApplicationProvider.getApplicationContext<android.content.Context>()
        val build = ScheduleWidget::class.java.declaredClasses
        for (t in listOf("2026-12-11T12:12", "2026-12-11T14:20", "2026-12-11T14:45", "2026-12-11T19:00")) {
            val m = ScheduleWidget.Companion::class.java.getDeclaredMethod("build", android.content.Context::class.java, LocalDateTime::class.java)
            m.isAccessible = true
            val rv = m.invoke(ScheduleWidget.Companion, ctx, LocalDateTime.parse(t)) as android.widget.RemoteViews
            val parent = FrameLayout(ctx)
            val v = rv.apply(ctx, parent)
            val d = ctx.resources.displayMetrics.density
            val w = (330 * d).toInt(); val h = (170 * d).toInt()
            v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY))
            v.layout(0, 0, w, h)
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val c = Canvas(bmp); c.drawColor(0xFF1C1C1E.toInt()); v.draw(c)
            val out = File(System.getProperty("render.dir") ?: "build", "widget-${t.replace(":", "")}.png")
            out.parentFile.mkdirs()
            FileOutputStream(out).use { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }
}
