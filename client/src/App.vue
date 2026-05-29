<template>
  <div class="app">
    <Navbar />

    <main class="main-container">
      <router-view />
    </main>
  </div>
</template>

<script>
import Navbar from "./components/Navbar.vue";
import api from "./services/api";

export default {
  components: { Navbar },

  mounted() {
    const token = localStorage.getItem("token");

    if (token) {
      this.checkStatusInterval = setInterval(async () => {
        try {
          const res = await api.get("/users/status");

          if (res.data.status === "suspended") {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            this.$router.push("/suspended");
          }
        } catch (err) {}
      }, 5000);
    }
  },

  beforeUnmount() {
    if (this.checkStatusInterval) {
      clearInterval(this.checkStatusInterval);
    }
  },
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: "Prompt", sans-serif;
}

body {
  background-color: #f5f7fb;
  color: #333;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f7fb;
  color: #333;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-container {
  max-width: 1100px;
  margin: 20px auto;
  padding: 20px;
  width: 100%;
}

.card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
}

.btn {
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  transition: 0.2s;
  font-size: 14px;
}

.btn-primary {
  background: #4f46e5;
  color: white;
}

.btn-primary:hover {
  background: #4338ca;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

.input {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
  margin-top: 5px;
  margin-bottom: 15px;
}

.input:focus {
  outline: none;
  border-color: #4f46e5;
}

.title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 15px;
}

.mt-10 {
  margin-top: 10px;
}

.mt-20 {
  margin-top: 20px;
}
</style>
