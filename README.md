# Dental Vision AI - Kotlin Multiplatform

[![Kotlin](https://img.shields.io/badge/Kotlin-2.2.21-blue.svg?logo=kotlin)](https://kotlinlang.org)
[![Compose Multiplatform](https://img.shields.io/badge/Compose-1.9.3-brightgreen.svg)](https://www.jetbrains.com/lp/compose-multiplatform/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![KotlinConf 2026](https://img.shields.io/badge/KotlinConf-2026%20Contest-orange.svg)](https://kotlinconf.com/contest)

Professional Dental AI Analysis System built with Kotlin Multiplatform and Compose Multiplatform, targeting Android, iOS, Desktop (JVM), and Web (WASM).

[Watch Demo Video](https://youtube.com/watch?v=HvO28NRq4B8)

---

## Project Overview

Dental Vision AI leverages YOLOv12 for real-time dental caries detection with 89.6% accuracy, providing dentists and healthcare professionals with a cross-platform solution for dental image analysis, patient management, and professional PDF report generation.

This project was created for the Kotlin Multiplatform Student Coding Competition (KotlinConf 2026) and demonstrates:

- Maximum Code Sharing: ~85% shared code across all platforms
- Professional Medical UI/UX: Material Design 3 with clinical color themes
- Real-time AI Detection: YOLOv12 via HuggingFace Spaces integration
- FDI Dental Numbering: Automatic tooth identification system
- Offline-First Architecture: SQLDelight local database with API sync

---

## Features

### Core Functionality
- Dental Caries Detection: YOLOv12-based AI analysis (89.6% precision)
- FDI Numbering System: Automatic tooth numbering (11-48)
- Patient Management: Full CRUD operations with medical history
- PDF Reports: Professional medical reports with charts
- Dashboard Analytics: Visual statistics and insights
- Secure Authentication: JWT-based user authentication

### Technical Highlights
- Compose Multiplatform UI: Single codebase for all platforms
- Ktor Client: HTTP networking for REST API calls
- SQLDelight: Type-safe local database
- Koin: Dependency injection framework
- Material Design 3: Modern, accessible UI components

---

## Supported Platforms

| Platform | Status | Min Version | Notes |
|----------|--------|-------------|-------|
| Android | Supported | API 24+ (Android 7.0) | Full features |
| iOS | Supported | iOS 14+ | Via Kotlin/Native |
| Desktop | Supported | JVM 11+ | Windows, macOS, Linux |
| Web | Supported | Modern browsers | WebAssembly (WASM) |

---

## Technology Stack

```
UI Framework:         Compose Multiplatform 1.9.3
Language:             Kotlin 2.2.21
Networking:           Ktor Client 3.1.0
Database:             SQLDelight 2.0.2
Dependency Injection: Koin 4.0.1
Serialization:        kotlinx.serialization 1.7.3
Image Loading:        Coil 3.0.4 + Kamel 1.0.1
UI Components:        Material Design 3
```

---

## Installation & Setup

### Prerequisites

- JDK 11+ (Java Development Kit)
- Android Studio Hedgehog (2023.1.1) or later
- Xcode 15+ (for iOS development, macOS only)
- Gradle 8.5+ (bundled with project)

### Clone the Repository

```bash
git clone https://github.com/DavidHospinal/FrontDentalVision_IA_kmp.git
cd FrontDentalVision_IA_kmp
```

---

## Running the Application

### Android

```bash
# Build debug APK
./gradlew :composeApp:assembleDebug

# Install and run on device
./gradlew :composeApp:installDebug
```

### iOS

```bash
# Build Kotlin framework for simulator
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64

# Open Xcode project
open iosApp/iosApp.xcodeproj
```

### Desktop (JVM)

```bash
# Run desktop app
./gradlew :composeApp:run

# Package for distribution
./gradlew :composeApp:packageDmg     # macOS
./gradlew :composeApp:packageMsi     # Windows
./gradlew :composeApp:packageDeb     # Linux
```

### Web (WASM)

```bash
# Run development server
./gradlew :composeApp:wasmJsBrowserDevelopmentRun

# Build production
./gradlew :composeApp:wasmJsBrowserDistribution
```

---

## Project Structure

```
frontend-dental-vision-ai/
├── composeApp/
│   ├── src/
│   │   ├── commonMain/        # Shared code (~85%)
│   │   │   └── kotlin/com/dentalvision/ai/
│   │   │       ├── data/              # Data layer
│   │   │       ├── domain/            # Business logic
│   │   │       ├── presentation/      # UI (Compose)
│   │   │       └── App.kt
│   │   ├── androidMain/       # Android (~5%)
│   │   ├── iosMain/           # iOS (~5%)
│   │   ├── jvmMain/           # Desktop (~5%)
│   │   └── wasmJsMain/        # Web (~5%)
│   └── build.gradle.kts
├── iosApp/                    # iOS Xcode project
├── LICENSE                    # MIT License
└── README.md                  # This file
```

---

## Contest Essay (300 words)

I'm David Hospinal, a Computer Science graduate (July 2025) with over 2 years of experience in Kotlin/Android development and 1 year specializing in Kotlin Multiplatform. My journey into healthcare technology began when I witnessed the challenges dentists face in analyzing X-rays and dental images efficiently, especially in resource-limited settings.

Dental Vision AI addresses this critical need by bringing professional-grade dental caries detection to multiple platforms through a single Kotlin Multiplatform codebase. The application leverages YOLOv12, a state-of-the-art computer vision model achieving 89.6% precision in detecting dental caries, integrated via HuggingFace Spaces. By implementing the FDI (Fédération Dentaire Internationale) numbering system, our solution provides automatic tooth identification that dentists worldwide can immediately understand and use.

The decision to use KMP was driven by a simple principle: healthcare tools shouldn't be limited by platform boundaries. A dentist using an Android tablet in a rural clinic should have the same powerful AI capabilities as a specialist with an iPad Pro in an urban practice. KMP enabled us to achieve approximately 85% code sharing across Android, iOS, Desktop (JVM), and Web (WASM), meaning our core business logic—patient management, AI analysis processing, FDI numbering algorithms, and data synchronization—runs identically everywhere.

The project showcases modern KMP best practices: Compose Multiplatform for a consistent medical UI/UX across platforms, Ktor Client for REST API communication with our Flask backend, SQLDelight for type-safe offline-first data persistence, Koin for dependency injection, and kotlinx.serialization for JSON handling. The architecture demonstrates clean separation between shared domain logic and platform-specific implementations using expect/actual declarations for database drivers and file system operations.

This project proves that Kotlin Multiplatform isn't just about code reuse—it's about democratizing access to advanced technology, making professional medical tools available to healthcare providers regardless of their platform choice.

---

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## KotlinConf 2026 Contest

Submitted for the Kotlin Multiplatform Student Coding Competition.

- MIT License
- README with installation instructions
- 4 platforms supported
- GitHub public repository

Submission Form: https://forms.gle/kvYRm9SqLCCmfYkw7

---

## Links

- GitHub: [@DavidHospinal](https://github.com/DavidHospinal)
- Frontend: https://github.com/DavidHospinal/FrontDentalVision_IA_kmp
- Backend: https://github.com/DavidHospinal/BackDentalVision_IA_kmp
- Demo Video: https://youtube.com/watch?v=HvO28NRq4B8

---

Built with Kotlin Multiplatform for KotlinConf 2026 - Munich, May 21-22, 2026