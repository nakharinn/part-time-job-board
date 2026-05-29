<template>
  <nav class="navbar">
    <!-- LEFT -->
    <div class="nav-left">
      <router-link to="/" class="logo"> Part-Time Job Board </router-link>

      <router-link to="/" class="nav-link" active-class="active">
        หน้าหลัก
      </router-link>

      <router-link
        v-if="isLogin"
        to="/create-job"
        class="nav-link btn-create"
        active-class="active"
      >
        + สร้างงาน
      </router-link>

      <router-link
        v-if="isLogin"
        to="/my-jobs"
        class="nav-link"
        active-class="active"
      >
        โพสต์ของฉัน
      </router-link>

      <router-link
        v-if="isLogin"
        to="/my-applications"
        class="nav-link"
        active-class="active"
      >
        ใบสมัคร
      </router-link>

      <router-link
        v-if="isLogin"
        to="/profile"
        class="nav-link"
        active-class="active"
      >
        โปรไฟล์
      </router-link>

      <router-link
        v-if="isAdmin"
        to="/admin"
        class="nav-link admin"
        active-class="active"
      >
        Admin
      </router-link>

      <router-link v-if="!isLogin" to="/register" class="nav-link">
        สมัครสมาชิก
      </router-link>

      <router-link v-if="!isLogin" to="/login" class="nav-link login">
        เข้าสู่ระบบ
      </router-link>
    </div>

    <!-- RIGHT -->
    <div class="nav-right" v-if="isLogin">
      <div class="user-box">
        <div class="avatar">
          {{ user?.name?.charAt(0).toUpperCase() }}
        </div>
        <span class="user-name">
          {{ user?.name }}
        </span>
      </div>

      <button @click="logout" class="btn-logout">ออกจากระบบ</button>
    </div>
  </nav>
</template>

<script>
export default {
  data() {
    return {
      user: null,
    };
  },
  mounted() {
    this.loadUser();
  },
  watch: {
    $route() {
      this.loadUser();
    },
  },
  methods: {
    loadUser() {
      const storedUser = localStorage.getItem("user");
      this.user = storedUser ? JSON.parse(storedUser) : null;
    },
    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      this.user = null;
      this.$router.push("/login");
    },
  },
  computed: {
    isLogin() {
      return !!this.user;
    },
    isAdmin() {
      return this.user && this.user.role === "admin";
    },
  },
};
</script>

<style scoped>
/* NAVBAR */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(to right, #0f172a, #020617);
  padding: 18px 32px;
  border-bottom: 1px solid #1e293b;
  backdrop-filter: blur(10px);
}

/* LEFT */
.nav-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* LOGO */
.logo {
  font-size: 18px;
  font-weight: 700;
  color: #3d77f5;
  text-decoration: none;
  margin-right: 15px;
  letter-spacing: 0.5px;
}

/* LINK */
.nav-link {
  color: #cbd5f5;
  text-decoration: none;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.25s ease;
}

/* HOVER */
.nav-link:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #ffffff;
}

/* ACTIVE */
.active {
  background: #2563eb;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.4);
}

/* CREATE BUTTON */
.btn-create {
  background: #22c55e;
  color: white;
  font-weight: 500;
}

.btn-create:hover {
  background: #16a34a;
}

/* ADMIN */
.admin {
  background: #7c3aed;
  color: white;
}

.admin:hover {
  background: #6d28d9;
}

/* LOGIN */
.login {
  border: 1px solid #334155;
}

/* RIGHT */
.nav-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* USER BOX */
.user-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* AVATAR */
.avatar {
  width: 34px;
  height: 34px;
  background: #2563eb;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

/* USER NAME */
.user-name {
  color: #e2e8f0;
  font-size: 14px;
}

/* LOGOUT */
.btn-logout {
  background: #ef4444;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s ease;
}

.btn-logout:hover {
  background: #dc2626;
  transform: translateY(-1px);
}
</style>
