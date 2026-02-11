#!/bin/bash

# Android 开发环境配置脚本
# 用于配置 React Native / Expo 项目的 Android 开发环境

set -e

echo "🚀 开始配置 Android 开发环境..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查 Homebrew
if ! command -v brew &> /dev/null; then
    echo -e "${YELLOW}⚠️  Homebrew 未安装，正在安装...${NC}"
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
else
    echo -e "${GREEN}✓ Homebrew 已安装${NC}"
fi

# 检查并安装 Java (JDK 17)
if ! command -v java &> /dev/null || ! java -version 2>&1 | grep -q "version"; then
    echo -e "${YELLOW}⚠️  Java 未安装，正在安装 OpenJDK 17...${NC}"
    brew install openjdk@17
    sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk
    echo 'export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"' >> ~/.zshrc
    echo 'export JAVA_HOME="/opt/homebrew/opt/openjdk@17"' >> ~/.zshrc
    export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"
    export JAVA_HOME="/opt/homebrew/opt/openjdk@17"
    echo -e "${GREEN}✓ Java 安装完成${NC}"
else
    echo -e "${GREEN}✓ Java 已安装${NC}"
    java -version
fi

# 检查 Android SDK
ANDROID_SDK_PATH="$HOME/Library/Android/sdk"
if [ ! -d "$ANDROID_SDK_PATH" ]; then
    echo -e "${YELLOW}⚠️  Android SDK 未找到${NC}"
    echo -e "${YELLOW}请按照以下步骤安装 Android Studio:${NC}"
    echo "1. 访问 https://developer.android.com/studio"
    echo "2. 下载并安装 Android Studio"
    echo "3. 打开 Android Studio，进入 Preferences > Appearance & Behavior > System Settings > Android SDK"
    echo "4. 确保安装了以下组件："
    echo "   - Android SDK Platform"
    echo "   - Android SDK Platform-Tools"
    echo "   - Android SDK Build-Tools"
    echo "   - Android Emulator"
    echo ""
    echo "安装完成后，运行以下命令设置环境变量："
    echo ""
    echo "export ANDROID_HOME=\$HOME/Library/Android/sdk"
    echo "export PATH=\$PATH:\$ANDROID_HOME/emulator"
    echo "export PATH=\$PATH:\$ANDROID_HOME/platform-tools"
    echo "export PATH=\$PATH:\$ANDROID_HOME/tools"
    echo "export PATH=\$PATH:\$ANDROID_HOME/tools/bin"
    echo ""
    echo "或者运行: source setup-android-env.sh"
    exit 1
else
    echo -e "${GREEN}✓ Android SDK 已找到: $ANDROID_SDK_PATH${NC}"
fi

# 设置环境变量
echo -e "${YELLOW}📝 配置环境变量...${NC}"

# 创建环境变量配置文件
ENV_FILE="$HOME/.android_env"
cat > "$ENV_FILE" << EOF
# Android 开发环境变量
export ANDROID_HOME=\$HOME/Library/Android/sdk
export PATH=\$PATH:\$ANDROID_HOME/emulator
export PATH=\$PATH:\$ANDROID_HOME/platform-tools
export PATH=\$PATH:\$ANDROID_HOME/tools
export PATH=\$PATH:\$ANDROID_HOME/tools/bin
EOF

# 添加到 .zshrc
if ! grep -q "ANDROID_HOME" ~/.zshrc; then
    echo "" >> ~/.zshrc
    echo "# Android 开发环境" >> ~/.zshrc
    echo "source \$HOME/.android_env" >> ~/.zshrc
    echo -e "${GREEN}✓ 环境变量已添加到 ~/.zshrc${NC}"
else
    echo -e "${GREEN}✓ 环境变量已存在于 ~/.zshrc${NC}"
fi

# 立即加载环境变量
source "$ENV_FILE"
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin

# 验证 adb
if command -v adb &> /dev/null; then
    echo -e "${GREEN}✓ adb 已可用${NC}"
    adb version
else
    echo -e "${RED}✗ adb 未找到，请确保 Android SDK Platform-Tools 已安装${NC}"
fi

# 检查 Android SDK 组件
echo -e "${YELLOW}📦 检查 Android SDK 组件...${NC}"
if [ -d "$ANDROID_SDK_PATH/platform-tools" ]; then
    echo -e "${GREEN}✓ Platform-Tools 已安装${NC}"
else
    echo -e "${RED}✗ Platform-Tools 未安装${NC}"
fi

if [ -d "$ANDROID_SDK_PATH/build-tools" ]; then
    echo -e "${GREEN}✓ Build-Tools 已安装${NC}"
else
    echo -e "${RED}✗ Build-Tools 未安装${NC}"
fi

echo ""
echo -e "${GREEN}✅ Android 环境配置完成！${NC}"
echo ""
echo "请运行以下命令使环境变量生效："
echo "  source ~/.zshrc"
echo ""
echo "或者重新打开终端窗口。"
echo ""
echo "验证配置："
echo "  echo \$ANDROID_HOME"
echo "  adb version"
