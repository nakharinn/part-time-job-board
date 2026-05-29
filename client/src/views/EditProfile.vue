<template>
  <div class="wrapper">

    <div class="card">

      <h2 class="title">แก้ไขข้อมูลส่วนตัว</h2>
      <p class="subtitle">อัปเดตข้อมูลบัญชีของคุณ</p>

      <form @submit.prevent="updateProfile">

        <!-- NAME -->
        <div class="form-group">
          <label>ชื่อ</label>
          <input v-model="name" placeholder="ชื่อ-นามสกุล" required />
        </div>

        <!-- PASSWORD -->
        <div class="form-group">
          <label>รหัสผ่านใหม่</label>
          <input 
            v-model="password" 
            type="password" 
            placeholder="กรอกเมื่อคุณต้องการเปลี่ยนรหัสผ่าน" 
          />
          <small class="hint">เว้นว่างหากไม่ต้องการเปลี่ยนรหัสผ่าน</small>
        </div>

        <!-- BUTTON -->
        <button class="btn-submit">
          บันทึกการเปลี่ยนแปลง
        </button>

      </form>

    </div>

  </div>
</template>

<script>
import api from '../services/api'

export default {
  data() {
    return {
      name: '',
      password: ''
    }
  },

  mounted() {
    const user = JSON.parse(localStorage.getItem('user'))
    this.name = user?.name || ''
  },

  methods: {
    async updateProfile() {
      await api.put('/users/profile', {
        name: this.name,
        password: this.password
      })

      // ✅ update localStorage ให้ sync
      const user = JSON.parse(localStorage.getItem('user'))
      user.name = this.name
      localStorage.setItem('user', JSON.stringify(user))

      alert("อัปเดตข้อมูลสำเร็จ")
    }
  }
}
</script>

<style scoped>

/* WRAPPER */
.wrapper {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

/* CARD */
.card {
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

/* HINT */
.hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

/* BUTTON */
.btn-submit {
  width: 100%;
  margin-top: 10px;
  padding: 12px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
}

.btn-submit:hover {
  background: #1d4ed8;
}

</style>