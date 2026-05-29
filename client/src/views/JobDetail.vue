<template>
  <div>

    <!-- COVER -->
    <div
      v-if="job.cover_image"
      class="cover"
      :style="{
        backgroundImage: `url(http://localhost:3000/uploads/covers/${job.cover_image})`,
      }"
    >
      <div class="overlay">

        <div class="header-content">
          <img
            v-if="job.logo"
            :src="`http://localhost:3000/uploads/logos/${job.logo}`"
            class="detail-logo"
          />

          <div>
            <h1 class="title">{{ job.title }}</h1>
            <p class="company">{{ job.company_name }}</p>
          </div>
        </div>

      </div>
    </div>

    <!-- CONTENT -->
    <div class="container">

      <div class="card">

        <!-- META -->
        <div class="meta">
          <div class="meta-item">
            <span class="label">สถานที่</span>
            <span>{{ job.location }}</span>
          </div>

          <div class="meta-item">
            <span class="label">ค่าตอบแทน</span>
            <span>{{ job.salary }}</span>
          </div>
        </div>

        <!-- DESCRIPTION -->
        <div class="section">
          <h3>รายละเอียดงาน</h3>
          <p class="description">
            {{ job.description }}
          </p>
        </div>

        <!-- APPLY SECTION -->
        <div class="section">

          <!-- สมัครได้ -->
          <div v-if="canApply" class="apply-box">
            <h3>สมัครงาน</h3>

            <input 
              type="file" 
              @change="handleFile" 
              accept="application/pdf" 
              class="file-input"
            />

            <!-- PREVIEW RESUME -->
            <div v-if="resumePreview" class="resume-preview">
              <div class="file-card">
                📄 {{ resume?.name }}
                <button class="remove-btn" @click="removeFile">×</button>
              </div>
            </div>

            <button @click="applyJob" class="btn-primary">
              สมัครงาน
            </button>
          </div>

          <!-- เจ้าของโพสต์ -->
          <div v-else-if="isOwner" class="info-box owner">
            คุณเป็นผู้โพสต์งานนี้
          </div>

          <!-- สมัครแล้ว -->
          <div v-else-if="alreadyApplied" class="info-box applied">
            <p>คุณได้สมัครงานนี้แล้ว</p>

            <button class="btn-danger" @click="cancelApplication">
              ยกเลิกการสมัคร
            </button>
          </div>

          <!-- ปิดรับ -->
          <div v-else class="info-box closed">
            งานนี้ปิดรับสมัครแล้ว
          </div>

        </div>

      </div>

    </div>

  </div>
</template>

<script>
import api from "../services/api";

export default {
  data() {
    return {
      job: {},
      resume: null,
      resumePreview: null,
      alreadyApplied: false,
    };
  },

  computed: {
    isOpen() {
      return this.job.status?.trim().toLowerCase() === "open";
    },

    isOwner() {
      const user = JSON.parse(localStorage.getItem("user"));
      return user && Number(user.id) === Number(this.job.user_id);
    },

    canApply() {
      return this.isOpen && !this.alreadyApplied && !this.isOwner;
    },
  },

  async mounted() {
    await this.loadJob();
  },

  methods: {
    async loadJob() {
      const id = this.$route.params.id;
      const res = await api.get(`/jobs/${id}`);
      this.job = res.data;

      if (localStorage.getItem("token")) {
        try {
          const check = await api.get(`/applications/check/${id}`);
          this.alreadyApplied = check.data.applied;
        } catch {
          this.alreadyApplied = false;
        }
      }
    },

    handleFile(e) {
      const file = e.target.files[0];
      this.resume = file;

      if (file) {
        this.resumePreview = file.name;
      }
    },

    removeFile() {
      this.resume = null;
      this.resumePreview = null;
    },

    async applyJob() {
      if (!this.resume) {
        alert("กรุณาแนบไฟล์ Resume");
        return;
      }

      const formData = new FormData();
      formData.append("job_id", this.job.id);
      formData.append("resume", this.resume);

      const res = await api.post("/applications", formData);
      alert(res.data.message);

      this.alreadyApplied = true;
      this.resume = null;
      this.resumePreview = null;
    },

    async cancelApplication() {
      if (!confirm("คุณต้องการยกเลิกการสมัครใช่หรือไม่?")) return;

      try {
        await api.delete(`/applications/${this.job.id}`);
        alert("ยกเลิกการสมัครสำเร็จ");
        this.alreadyApplied = false;
      } catch (err) {
        alert(err.response?.data?.message || "เกิดข้อผิดพลาด");
      }
    },
  },
};
</script>

<style scoped>

/* COVER */
.cover {
  height: 260px;
  background-size: cover;
  background-position: center;
  position: relative;
}

.overlay {
  background: linear-gradient(to right, rgba(15,23,42,0.7), rgba(15,23,42,0.4));
  height: 100%;
  display: flex;
  align-items: center;
  padding: 40px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.detail-logo {
  width: 90px;
  height: 90px;
  object-fit: contain;
  background: white;
  border-radius: 12px;
  padding: 10px;
}

.title {
  color: white;
  font-size: 28px;
  font-weight: 700;
}

.company {
  color: #cbd5f5;
}

/* CONTENT */
.container {
  max-width: 900px;
  margin: 30px auto;
}

.card {
  background: white;
  padding: 30px;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 6px 20px rgba(0,0,0,0.05);
}

/* META */
.meta {
  display: flex;
  gap: 40px;
  margin-bottom: 20px;
}

.meta-item {
  display: flex;
  flex-direction: column;
}

.label {
  font-size: 12px;
  color: #6b7280;
}

/* SECTION */
.section {
  margin-top: 25px;
}

.description {
  margin-top: 10px;
  line-height: 1.7;
  color: #374151;
}

/* APPLY */
.apply-box {
  margin-top: 10px;
}

.file-input {
  margin: 10px 0;
}

/* RESUME PREVIEW */
.resume-preview {
  margin-bottom: 10px;
}

.file-card {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: #f1f5f9;
  padding: 8px 12px;
  border-radius: 8px;
  position: relative;
}

/* REMOVE BUTTON */
.remove-btn {
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
}

/* BUTTON */
.btn-primary {
  background: #2563eb;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.btn-danger {
  background: #dc2626;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-danger:hover {
  background: #b91c1c;
}

/* INFO BOX */
.info-box {
  padding: 15px;
  border-radius: 10px;
  font-weight: 500;
}

.owner {
  background: #e0f2fe;
  color: #0369a1;
}

.applied {
  background: #dcfce7;
  color: #166534;
}

.closed {
  background: #f3f4f6;
  color: #374151;
}

</style>