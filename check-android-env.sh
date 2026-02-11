#!/bin/bash

# Android 环境检查脚本

echo "🔍 检查 Android 开发环境..."
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# 检查 Java
echo "1. 检查 Java..."
if command -v java &> /dev/null && java -version 2>&1 | grep -q "version"; then
    echo -e "${GREEN}✓ Java 已安装${NC}"
    java -version 2>&1 | head -1
else
    echo -e "${RED}✗ Java 未安装或未配置${NC}"
    echo "   需要安装: brew install openjdk@17"
fi
echo ""

# 检查 JAVA_HOME
echo "2. 检查 JAVA_HOME..."
if [ -n "$JAVA_HOME" ]; then
    echo -e "${GREEN}✓ JAVA_HOME: $JAVA_HOME${NC}"
else
    echo -e "${YELLOW}⚠ JAVA_HOME 未设置${NC}"
fi
echo ""

# 检查 Android SDK
echo "3. 检查 Android SDK..."
ANDROID_SDK_PATH="$HOME/Library/Android/sdk"
if [ -d "$ANDROID_SDK_PATH" ]; then
    echo -e "${GREEN}✓ Android SDK 已安装: $ANDROID_SDK_PATH${NC}"
    
    # 检查关键组件
    if [ -d "$ANDROID_SDK_PATH/platform-tools" ]; then
        echo -e "${GREEN}  ✓ Platform-Tools 已安装${NC}"
    else
        echo -e "${RED}  ✗ Platform-Tools 未安装${NC}"
    fi
    
    if [ -d "$ANDROID_SDK_PATH/build-tools" ]; then
        echo -e "${GREEN}  ✓ Build-Tools 已安装${NC}"
        ls -d "$ANDROID_SDK_PATH/build-tools"/* 2>/dev/null | head -1 | xargs basename
    else
        echo -e "${RED}  ✗ Build-Tools 未安装${NC}"
    fi
else
    echo -e "${RED}✗ Android SDK 未安装${NC}"
    echo "   需要安装 Android Studio: https://developer.android.com/studio"
fi
echo ""

# 检查 ANDROID_HOME
echo "4. 检查 ANDROID_HOME 环境变量..."
if [ -n "$ANDROID_HOME" ]; then
    echo -e "${GREEN}✓ ANDROID_HOME: $ANDROID_HOME${NC}"
else
    echo -e "${RED}✗ ANDROID_HOME 未设置${NC}"
    echo "   需要设置: export ANDROID_HOME=\$HOME/Library/Android/sdk"
fi
echo ""

# 检查 adb
echo "5. 检查 adb 命令..."
if command -v adb &> /dev/null; then
    echo -e "${GREEN}✓ adb 可用${NC}"
    adb version | head -1
else
    echo -e "${RED}✗ adb 不可用${NC}"
    echo "   需要安装 Android SDK Platform-Tools"
fi
echo ""

# 总结
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ -d "$ANDROID_SDK_PATH" ] && [ -n "$ANDROID_HOME" ] && command -v adb &> /dev/null && command -v java &> /dev/null; then
    echo -e "${GREEN}✅ Android 环境配置完整！${NC}"
else
    echo -e "${YELLOW}⚠️  环境配置不完整，请按照以下步骤操作：${NC}"
    echo ""
    echo "1. 安装 Java JDK 17:"
    echo "   brew install openjdk@17"
    echo ""
    echo "2. 安装 Android Studio:"
    echo "   访问 https://developer.android.com/studio"
    echo "   下载并安装，然后在 SDK Manager 中安装必要的组件"
    echo ""
    echo "3. 配置环境变量（运行以下命令或添加到 ~/.zshrc）:"
    echo "   source setup-android-env.sh"
    echo ""
    echo "详细说明请查看: ANDROID_SETUP.md"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
