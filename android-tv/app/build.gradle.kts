plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val appVersionName = (project.findProperty("vorascreenVersionName") as String?)
    ?.takeIf { it.isNotBlank() } ?: "1.0.0"
val appVersionCode = (project.findProperty("vorascreenVersionCode") as String?)
    ?.toIntOrNull()?.coerceAtLeast(1) ?: 1

android {
    namespace = "com.vorascreen.tv"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.vorascreen.tv"
        minSdk = 23
        targetSdk = 35
        versionCode = appVersionCode
        versionName = appVersionName
    }

    val ksPath = System.getenv("VORASCREEN_KEYSTORE_PATH")
    val ksPass = System.getenv("VORASCREEN_KEYSTORE_PASS")
    val ksAlias = System.getenv("VORASCREEN_KEY_ALIAS")
    val keyPass = System.getenv("VORASCREEN_KEY_PASS")

    signingConfigs {
        if (!ksPath.isNullOrBlank() && !ksPass.isNullOrBlank() && !ksAlias.isNullOrBlank()) {
            create("release") {
                storeFile = file(ksPath)
                storePassword = ksPass
                keyAlias = ksAlias
                keyPassword = keyPass ?: ksPass
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.findByName("release")
                ?: signingConfigs.getByName("debug")
        }
        debug {
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        buildConfig = true
    }

    lint {
        abortOnError = false
        checkReleaseBuilds = false
        warningsAsErrors = false
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
