<template>
  <div class="container">

    <h2 class="title">ใบสมัครของฉัน</h2>

    <div class="card">

      <div v-if="applications.length === 0" class="empty">
        ยังไม่มีใบสมัคร
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ชื่องาน</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="app in applications" :key="app.id">

              <!-- JOB -->
              <td class="job-title">
                {{ app.title }}
              </td>

              <!-- STATUS -->
              <td>
                <span :class="['badge', app.status]">
                  {{ formatStatus(app.status) }}
                </span>
              </td>

              <!-- ACTION -->
              <td class="action-col">

                <router-link 
                  :to="`/job/${app.job_id}`"
                  class="btn-primary"
                >
                  ดูรายละเอียด
                </router-link>

                <button
                  class="btn-danger"
                  @click="cancel(app.job_id)"
                >
                  ยกเลิก
                </button>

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
      applications: []
    }
  },

  async mounted() {
    const res = await api.get('/applications/my')
    this.applications = res.data
  },

  methods: {

    formatStatus(status) {
      const map = {
        pending: 'รอพิจารณา',
        reviewing: 'กำลังตรวจสอบ',
        interview: 'นัดสัมภาษณ์',
        approved: 'รับเข้าทำงาน',
        rejected: 'ไม่ผ่าน'
      }
      return map[status] || status
    },

    async cancel(jobId) {
      if (!confirm("ต้องการยกเลิกใบสมัครนี้หรือไม่?")) return

      try {
        await api.delete(`/applications/${jobId}`)
        this.applications = this.applications.filter(a => a.job_id !== jobId)
      } catch (err) {
        alert("ยกเลิกไม่สำเร็จ")
      }
    }

  }
}
</script>

<style scoped>

/* CONTAINER */
.container {
  max-width: 1100px;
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

/* ACTION */
.action-col {
  display: flex;
  gap: 8px;
  justify-content: center;
}

/* BUTTON */
.btn-primary {
  background: #2563eb;
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  text-decoration: none;
  font-size: 13px;
}

.btn-danger {
  background: #dc2626;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-danger:hover {
  background: #b91c1c;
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