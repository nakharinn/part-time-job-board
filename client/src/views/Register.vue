<template>
  <div class="register-wrapper">

    <div class="register-card">

      <h2 class="title">สมัครสมาชิก</h2>
      <p class="subtitle">สร้างบัญชีเพื่อเริ่มใช้งานระบบ</p>

      <form @submit.prevent="register">

        <div class="form-group">
          <label>ชื่อ-นามสกุล</label>
          <input v-model="name" placeholder="ชื่อ-นามสกุล" required />
        </div>

        <div class="form-group">
          <label>อีเมล</label>
          <input v-model="email" type="email" placeholder="example@email.com" required />
        </div>

        <div class="form-group">
          <label>เบอร์โทร</label>
          <input v-model="phone" placeholder="08xxxxxxxx" required />
        </div>

        <div class="form-group">
          <label>รหัสผ่าน</label>
          <input type="password" v-model="password" placeholder="••••••••" required />
        </div>

        <button type="submit" class="btn-register">
          สมัครสมาชิก
        </button>

      </form>

      <p class="login">
        มีบัญชีอยู่แล้ว?
        <router-link to="/login">เข้าสู่ระบบ</router-link>
      </p>

    </div>

  </div>
</template>

<script>
import api from '../services/api'

export default {
  data() {
    return {
      name: '',
      email: '',
      phone: '',
      password: ''
    }
  },
  methods: {
    async register() {
      try {
        await api.post('/auth/register', {
          name: this.name,
          email: this.email,
          phone: this.phone,
          password: this.password
        })

        alert("สมัครสมาชิกสำเร็จ")
        this.$router.push('/login')

      } catch (err) {
        alert(err.response?.data?.error || "เกิดข้อผิดพลาด")
      }
    }
  }
}
</script>

<style scoped>

/* WRAPPER */
.register-wrapper {
  min-height: 80vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* CARD */
.register-card {
  width: 100%;
  max-width: 420px;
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
  border-color: #16a34a;
}

/* BUTTON */
.btn-register {
  width: 100%;
  margin-top: 10px;
  padding: 10px;
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
}

.btn-register:hover {
  background: #15803d;
}

/* LOGIN LINK */
.login {
  margin-top: 15px;
  font-size: 14px;
  text-align: center;
}

.login a {
  color: #2563eb;
  text-decoration: none;
}

.login a:hover {
  text-decoration: underline;
}

</style>