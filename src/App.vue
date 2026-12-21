<script setup>
import { useRoute } from 'vue-router'

const route = useRoute();
</script>

<template>
  <!-- No <transition> here: with mode="out-in" the router waits for a
       transitionend event, and if it never fires the next view never mounts. -->
  <router-view />

  <van-tabbar v-if="['home', 'chat', 'profile'].includes(route.name)" route>
    <van-tabbar-item to="/" icon="home-o">Home</van-tabbar-item>
    <van-tabbar-item to="/chat" icon="chat-o">Chat</van-tabbar-item>
    <van-tabbar-item to="/profile" icon="user-o">Profile</van-tabbar-item>
  </van-tabbar>
</template>
