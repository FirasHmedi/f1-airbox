package com.widgis.carswidgis

import android.os.Bundle
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.OnApplyWindowInsetsListener
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "Airbox"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    
    // Fix for react-native-screens ScreenFragment restoration issue
    if (savedInstanceState != null) {
      // Remove only fragment-related state to prevent ScreenFragment restoration crashes
      savedInstanceState.remove("android:support:fragments")
      savedInstanceState.remove("android:fragments")
    }
    
    addViewPadding()
  }

  private fun addViewPadding() {
    WindowCompat.setDecorFitsSystemWindows(window, false)

    window.statusBarColor = android.graphics.Color.TRANSPARENT
    window.navigationBarColor = android.graphics.Color.TRANSPARENT

    val content = window.decorView
    ViewCompat.setOnApplyWindowInsetsListener(content) { v, insets ->
      val top = insets.getInsets(WindowInsetsCompat.Type.statusBars()).top
      val bottom = insets.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom;

      v.setPadding(0, top, 0, bottom)
      insets
    }

    content.systemUiVisibility = (
      View.SYSTEM_UI_FLAG_LAYOUT_STABLE or
      View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
      View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
    )
  }
}
