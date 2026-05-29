<template>
  <div class="wrapper">

    <div class="card">

      <h1 class="title">บัญชีของคุณถูกระงับ</h1>

      <p class="message">
        คุณไม่สามารถใช้งานระบบได้ในขณะนี้<br>
        กรุณาติดต่อผู้ดูแลระบบเพื่อขอรายละเอียดเพิ่มเติม
      </p>

      <button @click="logout" class="btn-danger">
        ออกจากระบบ
      </button>

    </div>

  </div>
</template>

<script>
export default {
  mounted() {

    document.body.style.overflow = "hidden"
  },

  beforeUnmount() {

    document.body.style.overflow = "auto"
  },

  methods: {
    logout() {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      this.$router.push("/login")
    }
  }
}
</script>

<style scoped>

/* WRAPPER */
.wrapper {
  height: 600px; 
  display: flex;
  justify-content: center;
  align-items: center;
  background: #fef2f2;
  overflow: hidden;
}

/* CARD */
.card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  text-align: center;
  border: 1px solid #fee2e2;
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
  max-width: 420px;
}

/* TITLE */
.title {
  font-size: 24px;
  font-weight: 600;
  color: #dc2626;
  margin-bottom: 10px;
}

/* MESSAGE */
.message {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 20px;
  line-height: 1.5;
}

/* BUTTON */
.btn-danger {
  padding: 10px 18px;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
}

.btn-danger:hover {
  background: #b91c1c;
}

</style>