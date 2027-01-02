pluginManagement {
    val isCi = System.getenv("CI").equals("true", ignoreCase = true)
    repositories {
        if (isCi) {
            google()
            mavenCentral()
            gradlePluginPortal()
        } else {
            maven("https://maven.aliyun.com/repository/google")
            maven("https://maven.aliyun.com/repository/public")
            maven("https://maven.aliyun.com/repository/gradle-plugin")
            maven("https://repo.huaweicloud.com/repository/maven/")
            google()
            mavenCentral()
            gradlePluginPortal()
        }
    }
}

dependencyResolutionManagement {
    val isCi = System.getenv("CI").equals("true", ignoreCase = true)
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        if (isCi) {
            google()
            mavenCentral()
        } else {
            maven("https://maven.aliyun.com/repository/google")
            maven("https://maven.aliyun.com/repository/public")
            maven("https://repo.huaweicloud.com/repository/maven/")
            google()
            mavenCentral()
        }
    }
}

rootProject.name = "kexiaomiao-android"
include(":core-scraper")
include(":kxm-coui")
project(":kxm-coui").projectDir = file("third_party/coui-kit")
include(":app")
