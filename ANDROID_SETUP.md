# Android 开发环境配置指南

本指南将帮助你在 macOS 上配置 Android 开发环境，以便运行 React Native / Expo 项目。

## 📋 前置要求

- macOS 系统
- 管理员权限
- 网络连接

## 🚀 快速开始

### 方法 1: 使用自动化脚本（推荐）

```bash
# 1. 给脚本添加执行权限
chmod +x setup-android.sh

# 2. 运行配置脚本
./setup-android.sh
```

脚本会自动：
- 检查并安装 Homebrew（如果未安装）
- 检查并安装 Java JDK 17
- 检查 Android SDK 位置
- 配置环境变量

### 方法 2: 手动配置

#### 步骤 1: 安装 Homebrew（如果未安装）

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

#### 步骤 2: 安装 Java JDK 17

```bash
brew install openjdk@17
sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk
```

#### 步骤 3: 安装 Android Studio

1. 访问 [Android Studio 官网](https://developer.android.com/studio)
2. 下载并安装 Android Studio
3. 打开 Android Studio，完成初始设置向导

#### 步骤 4: 配置 Android SDK

1. 打开 Android Studio
2. 进入 **Preferences** (macOS) 或 **Settings** (Windows/Linux)
3. 导航到 **Appearance & Behavior > System Settings > Android SDK**
4. 在 **SDK Platforms** 标签页中，确保安装了：
   - ✅ Android SDK Platform (最新版本)
   - ✅ Android 13.0 (Tiramisu) 或更高版本
5. 在 **SDK Tools** 标签页中，确保安装了：
   - ✅ Android SDK Build-Tools
   - ✅ Android SDK Platform-Tools
   - ✅ Android Emulator
   - ✅ Android SDK Command-line Tools

#### 步骤 5: 配置环境变量

将以下内容添加到 `~/.zshrc` 文件：

```bash
# Java
export JAVA_HOME="/opt/homebrew/opt/openjdk@17"
export PATH="$JAVA_HOME/bin:$PATH"

# Android
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

然后重新加载配置：

```bash
source ~/.zshrc
```

## ✅ 验证安装

运行以下命令验证配置：

```bash
# 检查 Java
java -version

# 检查 Android SDK
echo $ANDROID_HOME

# 检查 adb
adb version

# 检查 Android SDK 组件
ls $ANDROID_HOME/platform-tools
ls $ANDROID_HOME/build-tools
```

## 🔧 常见问题

### 问题 1: `ANDROID_HOME` 未设置

**解决方案：**
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
source ~/.zshrc
```

### 问题 2: `adb` 命令未找到

**解决方案：**
确保 Android SDK Platform-Tools 已安装：
1. 打开 Android Studio
2. Preferences > Appearance & Behavior > System Settings > Android SDK
3. SDK Tools 标签页
4. 勾选 "Android SDK Platform-Tools"
5. 点击 Apply

### 问题 3: Java 版本不兼容

**解决方案：**
Expo 和 React Native 需要 Java 17：
```bash
brew install openjdk@17
export JAVA_HOME="/opt/homebrew/opt/openjdk@17"
```

### 问题 4: Android SDK 路径不同

如果你的 Android SDK 安装在其他位置，更新 `ANDROID_HOME`：
```bash
# 查找 Android SDK 位置
# 通常在 Android Studio 的 Preferences > Android SDK 中可以看到
export ANDROID_HOME=/your/custom/path/to/android/sdk
```

## 📱 运行 Android 应用

配置完成后，你可以运行：

```bash
# 使用 Expo
npx expo run:android

# 或使用 React Native CLI
npx react-native run-android
```

## 🔗 相关链接

- [Android Studio 下载](https://developer.android.com/studio)
- [Expo Android 开发指南](https://docs.expo.dev/workflow/android-studio/)
- [React Native Android 设置](https://reactnative.dev/docs/environment-setup)

## 📝 注意事项

1. **首次运行**：第一次运行 Android 应用时，Gradle 会下载依赖，可能需要较长时间
2. **模拟器**：确保已创建 Android 虚拟设备（AVD），或连接了物理设备
3. **网络**：某些 Android SDK 组件需要网络连接下载
4. **磁盘空间**：Android SDK 和模拟器需要较大的磁盘空间（建议至少 10GB）
