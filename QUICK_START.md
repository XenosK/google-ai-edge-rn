# 🚀 Android 环境快速配置指南

根据检查结果，你需要完成以下步骤：

## 📋 当前状态

- ❌ Java 未安装
- ❌ Android SDK 未安装  
- ❌ 环境变量未配置

## 🔧 配置步骤

### 步骤 1: 安装 Java JDK 17

```bash
# 安装 Homebrew（如果还没有）
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 安装 Java JDK 17
brew install openjdk@17

# 创建符号链接
sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk
```

### 步骤 2: 安装 Android Studio

1. **下载 Android Studio**
   - 访问：https://developer.android.com/studio
   - 下载 macOS 版本
   - 安装应用程序

2. **首次启动配置**
   - 打开 Android Studio
   - 完成设置向导
   - 选择 "Standard" 安装类型

3. **配置 Android SDK**
   - 打开 Android Studio
   - 点击 **Preferences** (⌘,)
   - 导航到 **Appearance & Behavior > System Settings > Android SDK**
   - 在 **SDK Platforms** 标签页：
     - ✅ 勾选最新的 Android SDK Platform（推荐 Android 13.0 或更高）
   - 在 **SDK Tools** 标签页，确保勾选：
     - ✅ Android SDK Build-Tools
     - ✅ Android SDK Platform-Tools
     - ✅ Android Emulator
     - ✅ Android SDK Command-line Tools
   - 点击 **Apply** 开始下载安装

### 步骤 3: 配置环境变量

运行以下命令配置环境变量：

```bash
# 方法 1: 使用提供的脚本（推荐）
source setup-android-env.sh

# 方法 2: 手动设置（临时，仅当前终端有效）
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

**永久配置（添加到 ~/.zshrc）：**

```bash
# 添加 Java 配置
cat >> ~/.zshrc << 'EOF'

# Java
export JAVA_HOME="/opt/homebrew/opt/openjdk@17"
export PATH="$JAVA_HOME/bin:$PATH"
EOF

# 添加 Android 配置
cat >> ~/.zshrc << 'EOF'

# Android
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
EOF

# 重新加载配置
source ~/.zshrc
```

### 步骤 4: 验证配置

运行检查脚本：

```bash
chmod +x check-android-env.sh
./check-android-env.sh
```

或者手动验证：

```bash
# 检查 Java
java -version

# 检查 Android SDK
echo $ANDROID_HOME
ls $ANDROID_HOME/platform-tools

# 检查 adb
adb version
```

### 步骤 5: 运行项目

配置完成后，运行：

```bash
npx expo run:android
```

## ⚠️ 常见问题

### 问题：Android Studio 安装后找不到 SDK

**解决方案：**
1. 打开 Android Studio
2. Preferences > Appearance & Behavior > System Settings > Android SDK
3. 查看 "Android SDK Location" 路径
4. 如果路径不是 `~/Library/Android/sdk`，更新环境变量：
   ```bash
   export ANDROID_HOME=/实际/路径/to/android/sdk
   ```

### 问题：Java 版本错误

**解决方案：**
确保使用 Java 17：
```bash
brew install openjdk@17
export JAVA_HOME="/opt/homebrew/opt/openjdk@17"
```

### 问题：adb 命令找不到

**解决方案：**
1. 确保 Android SDK Platform-Tools 已安装
2. 检查环境变量：
   ```bash
   echo $ANDROID_HOME
   ls $ANDROID_HOME/platform-tools
   ```
3. 如果路径正确但仍找不到，重新加载配置：
   ```bash
   source ~/.zshrc
   ```

## 📞 需要帮助？

如果遇到问题，请：
1. 运行 `./check-android-env.sh` 查看详细状态
2. 查看 `ANDROID_SETUP.md` 获取完整文档
3. 检查 Expo 文档：https://docs.expo.dev/workflow/android-studio/
