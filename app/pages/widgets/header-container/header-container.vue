<template>
  <el-container class="header-container">
    <el-header class="header">
      <!-- top left: title -->
      <el-row type="flex" align="middle" class="header-row">
        <el-row type="flex" align="middle" class="title-panel">
          <img src="./asserts/logo.jpg" class="logo" />
          <el-row class="text">{{ title }}</el-row>
        </el-row>
        <!-- slot: menu section -->
        <slot name="menu-content"></slot>
        <!-- top right: settings -->
        <el-row type="flex" align="middle" justify="end" class="setting-panel">
          <!-- slot: setting section -->
          <slot name="setting-content"></slot>
          <img src="./asserts/avatar.jpg" alt="avatar img" class="avatar" />
          <el-dropdown>
            <!-- user name, opens the dropdown -->
            <span class="user-name">
              {{ userName }}<i class="el-icon-arrow-down el-icon-right"></i>
            </span>
            <template #dropdown>
              <el-dropdown-item command="logout">logout</el-dropdown-item>
            </template>
          </el-dropdown>
        </el-row>
      </el-row>
    </el-header>
    <el-main class="main-container">
      <!-- slot: main content section -->
      <slot name="main-content"></slot>
    </el-main>
  </el-container>
</template>

<script setup>
defineProps({
  /** Text next to the logo */
  title: String,
});

// placeholder until there is a login
const userName = "user";
</script>

<style lang="less" scoped>
.header-container {
  height: 100%;
  min-width: 100px;
  overflow: hidden;

  .header {
    max-height: 120px;
    border-bottom: 1px solid #e8e8e8;

    .header-row {
      height: 50px;
      padding: 0 20px;

      .title-panel {
        width: 180px;
        min-width: 180px;

        .logo {
          margin-right: 10px;
          width: 25px;
          height: 25px;
          border-radius: 50%;
        }

        .text {
          font-size: 15px;
          font-weight: 500;
        }
      }

      .setting-panel {
        margin-left: auto;
        min-width: 180px;

        .avatar {
          margin-right: 12px;
          width: 30px;
          height: 30px;
          border-radius: 50%;
        }

        .user-name {
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          height: 60px;
          line-height: 60px;
          outline: none;
        }
      }
    }
  }

  .main-container {
    height: 100%;
  }
}

:deep(.el-header) {
  padding: 0;
}
</style>
