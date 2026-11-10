<template>
  <div class="header">
    <img src="../assets/jiaobiao.png" class="logo" alt="秋生的计算器" />
    <div class="info">Ver1.13</div>
  </div>
</template>

<script>
export default {};
</script>

<style scoped>
.header {
  height: 50px;
  flex-shrink: 0;
  background-color: #2d3a4b;
  color: whitesmoke;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header .logo {
  margin-left: 30px;
  height: 45px;
  width: 200px;
}
.header .info {
  margin-right: 30px;
}

@media (max-width: 767px) {
  .header .logo {
    margin-left: 12px;
    width: 160px;
    height: auto;
  }
  .header .info {
    margin-right: 12px;
  }
}
</style>
