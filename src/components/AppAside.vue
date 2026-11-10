<template>
  <aside class="aside" aria-label="主导航" @keydown.esc="closeMenu">
    <button
      ref="menuToggle"
      type="button"
      class="menu-toggle"
      aria-controls="app-navigation"
      :aria-expanded="String(menuOpen)"
      @click="menuOpen = !menuOpen"
    >
      <i class="el-icon-menu" aria-hidden="true"></i>
      {{ menuOpen ? "收起导航" : "展开导航" }}
    </button>
    <el-menu
      id="app-navigation"
      :default-active="activeMenu"
      background-color="#545c64"
      text-color="#fff"
      active-text-color="#ffd04b"
      router
      class="aside-menu"
      :class="{ 'is-open': menuOpen }"
      @select="closeMenu"
    >
      <!-- 原有游戏菜单 -->
      <el-menu-item-group title="🎮 剑网三">
        <el-menu-item index="/fenying">
          <i class="el-icon-s-data"></i>
          <span slot="title">焚影</span>
        </el-menu-item>
        <!-- <el-menu-item index="/mingzun">
					<i class="el-icon-s-data"></i>
					<span slot="title">明尊</span>
				</el-menu-item> -->
      </el-menu-item-group>

      <!-- AI 知识库侧边栏入口暂时停用，移除 v-if 即可恢复 -->
      <el-menu-item-group v-if="false" title="🤖 AI 知识库">
        <el-menu-item index="/chat">
          <i class="el-icon-chat-dot-square"></i>
          <span slot="title">AI 问答</span>
        </el-menu-item>
        <el-menu-item index="/knowledge">
          <i class="el-icon-collection"></i>
          <span slot="title">知识库管理</span>
        </el-menu-item>
      </el-menu-item-group>
    </el-menu>
  </aside>
</template>

<script>
export default {
  data() {
    return { menuOpen: false };
  },
  computed: {
    activeMenu() {
      return this.$route.path;
    },
  },
  watch: {
    "$route.path"() {
      this.closeMenu();
    },
  },
  methods: {
    closeMenu() {
      if (this.menuOpen) {
        this.menuOpen = false;
        this.$refs.menuToggle.focus();
      }
    },
  },
};
</script>

<style scoped>
.aside {
  /* 侧边栏宽度 */
  width: 200px;
  flex-shrink: 0;
  /* 设置背景色 */
  background-color: #545c64;
  overflow-y: auto;
}

.aside-menu {
  border-right: none;
}

.menu-toggle {
  display: none;
}

@media (max-width: 767px) {
  .aside {
    width: 100%;
    overflow: visible;
  }
  .menu-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 10px 16px;
    border: 0;
    background: transparent;
    color: white;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .menu-toggle:focus-visible {
    outline: 2px solid #ffd04b;
    outline-offset: -3px;
  }
  .aside-menu:not(.is-open) {
    display: none;
  }
}

/* 修复 Element UI 菜单组标题样式 */
.aside-menu >>> .el-menu-item-group__title {
  color: #a0a8b4;
  font-size: 12px;
  padding-left: 20px !important;
}
</style>
