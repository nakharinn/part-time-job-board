<template>
  <div class="container">

    <h2 class="title">โพสต์งานของฉัน</h2>

    <!-- SUSPENDED -->
    <div v-if="isSuspended" class="alert">
      บัญชีของคุณถูกระงับการใช้งาน ไม่สามารถจัดการโพสต์ได้
    </div>

    <!-- EMPTY -->
    <div v-if="jobs.length === 0" class="empty">
      <p>ยังไม่มีโพสต์งาน</p>
    </div>

    <!-- LIST -->
    <div class="grid">
      <div v-for="job in jobs" :key="job.id" class="card">

        <!-- COVER -->
        <div
          v-if="job.cover_image"
          class="cover"
          :style="{
            backgroundImage: `url(${getImageUrl(job.cover_image, 'covers')})`,
          }"
        ></div>

        <div class="card-content">

          <!-- LOGO -->
          <div class="logo-box">
            <img
              v-if="job.logo"
              :src="getImageUrl(job.logo, 'logos')"
              class="logo"
            />
          </div>

          <!-- INFO -->
          <div class="info">

            <h3 class="job-title">{{ job.title }}</h3>
            <p class="company">{{ job.company_name }}</p>

            <div class="meta">
              <span>{{ job.location }}</span>
              <span>{{ job.salary }}</span>
            </div>

            <div class="status">
              <span class="status-label">สถานะ:</span>
              <span :class="['badge', job.status]">
                {{ job.status === "open" ? "เปิดรับสมัคร" : "ปิดรับสมัคร" }}
              </span>
            </div>

            <!-- ACTION -->
            <div v-if="!isSuspended" class="actions">

              <router-link :to="`/job/${job.id}`" class="btn btn-primary">
                ดูรายละเอียด
              </router-link>

              <button class="btn btn-secondary" @click="editJob(job.id)">
                แก้ไข
              </button>

              <button class="btn btn-danger" @click="deleteJob(job.id)">
                ลบ
              </button>

              <button
                class="btn btn-warning"
                @click="toggleStatus(job)"
                :disabled="loading"
              >
                {{ job.status === "open" ? "ปิดรับสมัคร" : "เปิดรับสมัคร" }}
              </button>

              <router-link :to="`/job/${job.id}/applicants`" class="btn btn-success">
                ผู้สมัคร
              </router-link>

            </div>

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
      jobs: [],
      isSuspended: false,
      loading: false,
    };
  },

  async mounted() {
    const user = JSON.parse(localStorage.getItem("user"));
    this.isSuspended = user?.status === "suspended";

    if (!this.isSuspended) {
      await this.loadJobs();
    }
  },

  methods: {
    async loadJobs() {
      try {
        const res = await api.get("/jobs/my");
        this.jobs = res.data;
      } catch (err) {
        alert("โหลดข้อมูลไม่สำเร็จ");
      }
    },

    getImageUrl(file, folder) {
      return `http://localhost:3000/uploads/${folder}/${file}`;
    },

    async deleteJob(id) {
      if (!confirm("คุณแน่ใจหรือไม่ที่จะลบงานนี้?")) return;

      try {
        await api.delete(`/jobs/${id}`);
        this.jobs = this.jobs.filter((j) => j.id !== id);
      } catch (err) {
        alert(err.response?.data?.message || "ไม่สามารถลบได้");
      }
    },

    async toggleStatus(job) {
      try {
        this.loading = true;

        const newStatus = job.status === "open" ? "closed" : "open";

        await api.put(`/jobs/${job.id}/status`, {
          status: newStatus,
        });

        job.status = newStatus;
      } catch (err) {
        alert(err.response?.data?.message || "ไม่สามารถเปลี่ยนสถานะได้");
      } finally {
        this.loading = false;
      }
    },

    editJob(id) {
      this.$router.push(`/edit-job/${id}`);
    },
  },
};
</script>

<style scoped>

/* CONTAINER */
.container {
  max-width: 1100px;
  margin: 40px auto;
  padding: 0 20px;
}

/* TITLE */
.title {
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 25px;
}

/* ALERT */
.alert {
  background: #fee2e2;
  color: #b91c1c;
  padding: 14px;
  border-radius: 12px;
  margin-bottom: 20px;
  font-weight: 500;
}

/* GRID */
.grid {
  display: grid;
  gap: 20px;
}

/* CARD */
.card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  transition: all 0.25s ease;
}

.card:hover {
  box-shadow: 0 10px 25px rgba(0,0,0,0.09);
}

/* COVER */
.cover {
  height: 180px;
  background-size: cover;
  background-position: center;
}

/* CONTENT */
.card-content {
  display: flex;
  gap: 18px;
  padding: 20px;
}

/* LOGO */
.logo-box {
  flex-shrink: 0;
}

.logo {
  width: 70px;
  height: 70px;
  object-fit: contain;
  border-radius: 12px;
  background: #f1f5f9;
  padding: 8px;
}

/* INFO */
.info {
  flex: 1;
}

.job-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 4px;
}

.company {
  color: #64748b;
  font-size: 14px;
  margin-bottom: 10px;
}

/* META */
.meta {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #374151;
  margin-bottom: 8px;
}

/* STATUS */
.status {
  margin-bottom: 10px;
}

.status-label {
  margin-right: 6px;
  font-size: 14px;
}

.badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.open {
  background: #dcfce7;
  color: #15803d;
}

.closed {
  background: #fee2e2;
  color: #b91c1c;
}

/* ACTIONS */
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* BUTTON SYSTEM */
.btn {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  border: none;
  cursor: pointer;
  transition: 0.2s;
}

.btn:hover {
  opacity: 0.9;
}

/* COLORS */
.btn-primary { background:#2563eb; color:white; text-decoration:none; }
.btn-secondary { background:#64748b; color:white; }
.btn-danger { background:#dc2626; color:white; }
.btn-warning { background:#f59e0b; color:white; }
.btn-success { background:#16a34a; color:white; text-decoration:none; }

/* EMPTY */
.empty {
  text-align: center;
  color: #9ca3af;
  margin-top: 40px;
  font-size: 15px;
}

</style>