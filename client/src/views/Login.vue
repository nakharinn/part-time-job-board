<template>
  <div class="login-wrapper">

    <div class="login-card">

      <h2 class="title">เข้าสู่ระบบ</h2>
      <p class="subtitle">กรอกข้อมูลเพื่อเข้าใช้งานระบบ</p>

      <form @submit.prevent="login">

        <div class="form-group">
          <label>อีเมล</label>
          <input 
            v-model="email" 
            type="email"
            placeholder="example@email.com" 
            required
          />
        </div>

        <div class="form-group">
          <label>รหัสผ่าน</label>
          <input 
            type="password" 
            v-model="password" 
            placeholder="••••••••" 
            required
          />
        </div>

        <button type="submit" class="btn-login">
          เข้าสู่ระบบ
        </button>

      </form>

      <!-- ERROR -->
      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>

      <!-- REGISTER -->
      <p class="register">
        ยังไม่มีบัญชี?
        <router-link to="/register">สมัครสมาชิก</router-link>
      </p>

    </div>

  </div>
</template>

<script>
import api from "../services/api";

export default {
  data() {
    return { 
      email: "", 
      password: "",
      errorMessage: ""
    };
  },

  methods: {
    async login() {

      this.errorMessage = "";

      try {

        const res = await api.post("/auth/login", {
          email: this.email,
          password: this.password,
        });

        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));

        this.$router.push("/");

      } catch (error) {

        if (error.response) {

          if (error.response.status === 403 && error.response.data?.suspended) {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            this.$router.push("/suspended");
            return;
          }

          this.errorMessage = error.response.data.message;
        }
        else {
          this.errorMessage = "เกิดข้อผิดพลาด กรุณาลองใหม่";
        }
      }
    }
  }
};
</script>

<style scoped>

/* WRAPPER */
.login-wrapper {
  min-height: 80vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* CARD */
.login-card {
  width: 100%;
  max-width: 400px;
  background: white;
  padding: 30px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
}

/* TITLE */
.title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 5px;
}

.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 20px;
}

/* FORM */
.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

label {
  font-size: 13px;
  margin-bottom: 5px;
  color: #374151;
}

input {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  transition: 0.2s;
}

input:focus {
  outline: none;
  border-color: #2563eb;
}

/* BUTTON */
.btn-login {
  width: 100%;
  margin-top: 10px;
  padding: 10px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
}

.btn-login:hover {
  background: #1d4ed8;
}

/* ERROR */
.error {
  color: #dc2626;
  margin-top: 10px;
  font-size: 14px;
}

/* REGISTER */
.register {
  margin-top: 15px;
  font-size: 14px;
  text-align: center;
}

.register a {
  color: #2563eb;
  text-decoration: none;
}

.register a:hover {
  text-decoration: underline;
}

</style>