package co.persimon.persimon

import android.content.ComponentName
import android.content.pm.PackageManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    // Dart sends the iOS icon name; each maps to an <activity-alias> in AndroidManifest.xml.
    private val aliases = mapOf(
        "AppIcon-Gold" to "LauncherGold",
        "AppIcon-Platinum" to "LauncherPlatinum",
        "AppIcon-Black" to "LauncherBlack",
    )
    private val all = listOf("LauncherDefault") + aliases.values

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "persimon/app_icon").setMethodCallHandler { call, result ->
            if (call.method != "set") {
                result.notImplemented()
                return@setMethodCallHandler
            }
            val wanted = aliases[call.argument<String>("name")] ?: "LauncherDefault"
            for (alias in all) {
                packageManager.setComponentEnabledSetting(
                    ComponentName(this, "$packageName.$alias"),
                    if (alias == wanted) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP,
                )
            }
            result.success(null)
        }
    }
}
