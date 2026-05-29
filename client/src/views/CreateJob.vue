<template>
  <div class="wrapper">

    <div class="card">

      <h2 class="title">สร้างประกาศงาน</h2>
      <p class="subtitle">กรอกข้อมูลเพื่อสร้างประกาศงานใหม่</p>

      <form @submit.prevent="createJob" enctype="multipart/form-data">

        <!-- COMPANY -->
        <div class="form-group">
          <label>ชื่อบริษัท</label>
          <input v-model="company_name" placeholder="เช่น บริษัท ABC จำกัด" required />
        </div>

        <!-- TITLE -->
        <div class="form-group">
          <label>ตำแหน่งงาน</label>
          <input v-model="title" placeholder="เช่น พนักงานขาย" required />
        </div>

        <!-- LOCATION -->
        <div class="form-group">
          <label>สถานที่</label>
          <input v-model="location" placeholder="เช่น กรุงเทพมหานคร" required />
        </div>

        <!-- SALARY -->
        <div class="form-group">
          <label>เงินเดือน</label>
          <input v-model="salary" placeholder="เช่น 80 บาท / ชั่วโมง" required />
        </div>

        <!-- DESCRIPTION -->
        <div class="form-group">
          <label>รายละเอียดงาน</label>
          <textarea 
            v-model="description" 
            placeholder="อธิบายรายละเอียดงาน..." 
            rows="5">
          </textarea>
        </div>

        <!-- LOGO -->
        <div class="form-group">
          <label>โลโก้บริษัท</label>
          <input type="file" @change="handleLogo" />

          <!-- PREVIEW LOGO -->
          <div v-if="logoPreview" class="preview">
            <img :src="logoPreview" />
            <button type="button" class="remove-btn" @click="removeLogo">×</button>
          </div>
        </div>

        <!-- COVER -->
        <div class="form-group">
          <label>ภาพปก</label>
          <input type="file" @change="handleCover" />

          <!-- PREVIEW COVER -->
          <div v-if="coverPreview" class="preview">
            <img :src="coverPreview" />
            <button type="button" class="remove-btn" @click="removeCover">×</button>
          </div>
        </div>

        <!-- BUTTON -->
        <button class="btn-submit">
          บันทึกประกาศงาน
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
      company_name: '',
      title: '',
      location: '',
      salary: '',
      description: '',
      logo: null,
      cover_image: null,
      logoPreview: null,
      coverPreview: null
    }
  },
  methods: {
    handleLogo(e) {
      const file = e.target.files[0]
      this.logo = file

      if (file) {
        this.logoPreview = URL.createObjectURL(file)
      }
    },
    handleCover(e) {
      const file = e.target.files[0]
      this.cover_image = file

      if (file) {
        this.coverPreview = URL.createObjectURL(file)
      }
    },

    removeLogo() {
      this.logo = null
      this.logoPreview = null
    },

    removeCover() {
      this.cover_image = null
      this.coverPreview = null
    },

    async createJob() {

      const formData = new FormData()
      formData.append('company_name', this.company_name)
      formData.append('title', this.title)
      formData.append('location', this.location)
      formData.append('salary', this.salary)
      formData.append('description', this.description)

      if (this.logo) formData.append('logo', this.logo)
      if (this.cover_image) formData.append('cover_image', this.cover_image)

      await api.post('/jobs', formData)

      alert("สร้างประกาศงานสำเร็จ")
      this.$router.push('/my-jobs')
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
  max-width: 700px;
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

input,
textarea {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  transition: 0.2s;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: #16a34a;
}

/* PREVIEW IMAGE */
.preview {
  position: relative;
  margin-top: 10px;
  width: fit-content;
}

.preview img {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #ddd;
}

/* REMOVE BUTTON */
.remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  background: red;
  color: white;
  border: none;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  cursor: pointer;
  font-size: 14px;
  line-height: 22px;
  text-align: center;
}

/* BUTTON */
.btn-submit {
  width: 100%;
  margin-top: 10px;
  padding: 12px;
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
}

.btn-submit:hover {
  background: #15803d;
}

</style>