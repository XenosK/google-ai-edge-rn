#!/bin/bash

# 快速设置 Android 环境变量（如果 Android Studio 已安装）

# 设置 Android SDK 路径
export ANDROID_HOME=$HOME/Library/Android/sdk

# 添加到 PATH
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin

echo "✅ Android 环境变量已设置"
echo "ANDROID_HOME: $ANDROID_HOME"
echo ""
echo "验证:"
adb version
