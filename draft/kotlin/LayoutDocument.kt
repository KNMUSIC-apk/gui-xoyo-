// BẢN NHÁP THIẾT KẾ. Không biên dịch trong kho này. Chưa tích hợp vào XOYO.
// Ánh xạ trực tiếp schema/layout.schema.json (schemaVersion = 1).

package com.movtery.zalithlauncher.game.uieditor.schema

import kotlinx.serialization.Serializable

const val LAYOUT_SCHEMA_VERSION = 1

@Serializable
data class LayoutDocument(
    val schemaVersion: Int = LAYOUT_SCHEMA_VERSION,
    val themeId: String,
    val screens: Map<String, ScreenLayout> = emptyMap(),
    val theme: ThemeOverrides? = null
)

@Serializable
data class ScreenLayout(
    val components: List<ComponentNode> = emptyList()
)

@Serializable
data class ComponentNode(
    val id: String,
    val kind: ComponentKind,
    val x: Float? = null,
    val y: Float? = null,
    /** Số hoặc "fill". Biểu diễn là String để giữ đúng kiểu schema. */
    val w: String? = null,
    val h: String? = null,
    val z: Int = 0,
    val visible: Boolean = true,
    val action: String? = null,
    val props: Map<String, kotlinx.serialization.json.JsonElement> = emptyMap()
)

@Serializable
enum class ComponentKind {
    sidebar, button, icon_button, card, text, container, widget, navigation_item
}

@Serializable
data class ThemeOverrides(
    val primary: String? = null,
    val secondary: String? = null,
    val radius: Float? = null,
    val glass: Boolean? = null,
    val textOpacity: Float? = null
)

/** Lỗi validate có đường dẫn để hiện ở gutter của code editor. */
data class LayoutError(val path: String, val line: Int?, val message: String)

/** Lệnh sửa. Mọi thay đổi (kéo hay code) đi qua đây để undo/redo. */
sealed interface LayoutCommand {
    fun apply(doc: LayoutDocument): LayoutDocument
    fun revert(doc: LayoutDocument): LayoutDocument
}
