import Vue from "vue";
import VueRouter from "vue-router";
import AppBackGround from "@/views/AppBackGround";

Vue.use(VueRouter);

const routes = [
  {
    path: "/",
    component: AppBackGround,
  },
  {
    path: "/fenying",
    component: () => import("../views/FenYing.vue"),
  },
  {
    path: "/mingzun",
    component: () => import("../views/MingZun.vue"),
  },
  // RAG 问答系统新页面
  {
    path: "/chat",
    component: () => import("../views/ChatRoom.vue"),
  },
  {
    path: "/knowledge",
    component: () => import("../views/KnowledgeManager.vue"),
  },
];

const router = new VueRouter({
  routes,
});

export default router;
