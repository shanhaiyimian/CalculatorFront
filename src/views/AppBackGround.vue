<template>
  <div class="back"></div>
</template>

<script>
export default {};
</script>

<style scoped>
.back {
  flex: 1;
  background: url("../assets/background.webp") no-repeat;
  background-size: 100% 100%;
}
@media (max-width: 767px) {
  .back {
    background-color: #ede6d5;
    background-size: contain;
    background-position: center;
  }
}
</style>
