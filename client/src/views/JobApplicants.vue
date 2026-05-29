<template>
  <div class="container">

    <h2 class="title">รายชื่อผู้สมัคร</h2>

    <div class="card">

      <div v-if="applicants.length === 0" class="empty">
        ยังไม่มีผู้สมัคร
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>เบอร์โทร</th>
              <th>Resume</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="app in applicants" :key="app.id">

              <td>{{ app.name }}</td>
              <td>{{ app.email }}</td>

              <!-- PHONE -->
              <td>
                <a 
                  v-if="app.phone"
                  :href="`tel:${app.phone}`"
                  class="link phone"
                >
                  {{ app.phone }}
                </a>
                <span v-else class="no-data">-</span>
              </td>

              <!-- RESUME -->
              <td>
                <a
                  v-if="app.resume"
                  :href="resumeUrl(app.resume)"
                  target="_blank"
                  class="link resume"
                >
                  ดูไฟล์
                </a>
                <span v-else class="no-data">-</span>
              </td>

              <!-- STATUS -->
              <td>
                <span :class="['badge', app.status]">
                  {{ formatStatus(app.status) }}
                </span>
              </td>

              <!-- ACTION -->
              <td class="action-col">

                <select
                  :value="app.status"
                  @change="confirmUpdate(app.id, $event.target.value)"
                  class="select"
                >
                  <option value="pending">รอพิจารณา</option>
                  <option value="reviewing">กำลังตรวจสอบ</option>
                  <option value="interview">นัดสัมภาษณ์</option>
                  <option value="approved">รับเข้าทำงาน</option>
                  <option value="rejected">ไม่ผ่าน</option>
                </select>

                <a 
                  :href="`mailto:${app.email}`"
                  class="btn-primary"
                >
                  อีเมล
                </a>

              </td>

            </tr>
          </tbody>
        </table>
      </div>

    </div>

  </div>
</template>

<script>
import api from '../services/api'

export default {
  data() {
    return {
      applicants: []
    }
  },

  async mounted() {
    try {
      const jobId = this.$route.params.id
      const res = await api.get(`/applications/job/${jobId}`)
      this.applicants = res.data
    } catch (err) {
      console.error("โหลดผู้สมัครไม่สำเร็จ:", err)
    }
  },

  methods: {

    resumeUrl(file) {
      return `http://localhost:3000/uploads/resumes/${file}`
    },

    formatStatus(status) {
      const map = {
        pending: "รอพิจารณา",
        reviewing: "กำลังตรวจสอบ",
        interview: "นัดสัมภาษณ์",
        approved: "รับเข้าทำงาน",
        rejected: "ไม่ผ่าน"
      }
      return map[status] || status
    },

    async confirmUpdate(id, status) {
      if (!confirm("คุณต้องการเปลี่ยนสถานะใช่หรือไม่?")) return

      try {
        await api.put(`/applications/${id}/status`, { status })
        this.applicants = this.applicants.map(app =>
          app.id === id ? { ...app, status } : app
        )
      } catch (err) {
        alert("อัปเดตสถานะไม่สำเร็จ")
      }
    }

  }
}
</script>

<style scoped>

/* CONTAINER */
.container {
  max-width: 1200px;
  margin: 40px auto;
}

/* TITLE */
.title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 20px;
}

/* CARD */
.card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  padding: 20px;
}

/* EMPTY */
.empty {
  text-align: center;
  color: #9ca3af;
  padding: 20px;
}

/* TABLE */
.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  background: #f9fafb;
  padding: 12px;
  font-size: 14px;
}

td {
  padding: 12px;
  text-align: center;
  border-top: 1px solid #eee;
  font-size: 14px;
}

tr:hover {
  background: #f9fafb;
}

/* LINKS */
.link {
  text-decoration: none;
  font-weight: 500;
}

.phone {
  color: #16a34a;
}

.resume {
  color: #2563eb;
}

.link:hover {
  text-decoration: underline;
}

.no-data {
  color: #9ca3af;
}

/* ACTION */
.action-col {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: center;
}

/* SELECT */
.select {
  padding: 5px;
  border-radius: 6px;
  border: 1px solid #ddd;
}

/* BUTTON */
.btn-primary {
  background: #2563eb;
  color: white;
  padding: 6px 10px;
  border-radius: 6px;
  text-decoration: none;
  font-size: 13px;
}

/* BADGE */
.badge {
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
}

.pending { background:#fef3c7;color:#b45309; }
.reviewing { background:#dbeafe;color:#1d4ed8; }
.interview { background:#ede9fe;color:#6d28d9; }
.approved { background:#dcfce7;color:#15803d; }
.rejected { background:#fee2e2;color:#b91c1c; }

</style>