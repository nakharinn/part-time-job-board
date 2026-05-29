<template>
  <div class="wrapper">

    <div class="card">

      <h2 class="title">แก้ไขประกาศงาน</h2>
      <p class="subtitle">อัปเดตข้อมูลประกาศงานของคุณ</p>

      <form @submit.prevent="updateJob" enctype="multipart/form-data">

        <!-- COMPANY -->
        <div class="form-group">
          <label>ชื่อบริษัท</label>
          <input v-model="company_name" required />
        </div>

        <!-- TITLE -->
        <div class="form-group">
          <label>ตำแหน่งงาน</label>
          <input v-model="title" required />
        </div>

        <!-- LOCATION -->
        <div class="form-group">
          <label>สถานที่</label>
          <input v-model="location" required />
        </div>

        <!-- SALARY -->
        <div class="form-group">
          <label>เงินเดือน</label>
          <input v-model="salary" required />
        </div>

        <!-- DESCRIPTION -->
        <div class="form-group">
          <label>รายละเอียดงาน</label>
          <textarea v-model="description" rows="5"></textarea>
        </div>

        <!-- CURRENT LOGO -->
        <div v-if="job.logo && !logoPreview" class="preview-box">
          <p class="preview-title">โลโก้ปัจจุบัน</p>
          <img :src="imageUrl(job.logo, 'logos')" class="preview-img" />
        </div>

        <!-- NEW LOGO -->
        <div class="form-group">
          <label>เปลี่ยนโลโก้ใหม่</label>
          <input type="file" @change="handleLogo" />

          <!-- PREVIEW NEW LOGO -->
          <div v-if="logoPreview" class="preview">
            <img :src="logoPreview" />
            <button type="button" class="remove-btn" @click="removeLogo">×</button>
          </div>
        </div>

        <!-- CURRENT COVER -->
        <div v-if="job.cover_image && !coverPreview" class="preview-box">
          <p class="preview-title">ภาพปกปัจจุบัน</p>
          <img :src="imageUrl(job.cover_image, 'covers')" class="preview-cover" />
        </div>

        <!-- NEW COVER -->
        <div class="form-group">
          <label>เปลี่ยนภาพปกใหม่</label>
          <input type="file" @change="handleCover" />

          <!-- PREVIEW NEW COVER -->
          <div v-if="coverPreview" class="preview">
            <img :src="coverPreview" class="preview-cover" />
            <button type="button" class="remove-btn" @click="removeCover">×</button>
          </div>
        </div>

        <!-- BUTTON -->
        <button class="btn-submit">
          บันทึกการแก้ไข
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
      job: {},
      title: '',
      company_name: '',
      description: '',
      location: '',
      salary: '',
      logo: null,
      cover_image: null,
      logoPreview: null,
      coverPreview: null
    }
  },

  async mounted() {
    const id = this.$route.params.id
    const res = await api.get(`/jobs/${id}`)
    this.job = res.data

    this.title = res.data.title
    this.company_name = res.data.company_name
    this.description = res.data.description
    this.location = res.data.location
    this.salary = res.data.salary
  },

  methods: {
    imageUrl(file, folder) {
      return `http://localhost:3000/uploads/${folder}/${file}`
    },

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

    async updateJob() {
      const formData = new FormData()
      formData.append('title', this.title)
      formData.append('company_name', this.company_name)
      formData.append('description', this.description)
      formData.append('location', this.location)
      formData.append('salary', this.salary)

      if (this.logo) formData.append('logo', this.logo)
      if (this.cover_image) formData.append('cover_image', this.cover_image)

      await api.put(`/jobs/${this.job.id}`, formData)

      alert("แก้ไขประกาศงานสำเร็จ")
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
  border-color: #2563eb;
}

/* OLD PREVIEW */
.preview-box {
  margin-bottom: 15px;
}

.preview-title {
  font-size: 13px;
  margin-bottom: 5px;
  color: #6b7280;
}

.preview-img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  border-radius: 10px;
  border: 1px solid #ddd;
  padding: 5px;
}

.preview-cover {
  width: 100%;
  max-height: 150px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #ddd;
}

/* NEW PREVIEW */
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