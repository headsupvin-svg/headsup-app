package com.app

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.facebook.react.ReactRootView // ADDED
import com.swmansion.gesturehandler.react.RNGestureHandlerEnabledRootView // ADDED

class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "app"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
    object : DefaultReactActivityDelegate(
      this,
      mainComponentName
    ) {
      // FINAL FIX: This ensures Gesture Handler initializes correctly for Stack Navigator
      override fun createRootView(): ReactRootView =
        RNGestureHandlerEnabledRootView(context)
    }
}