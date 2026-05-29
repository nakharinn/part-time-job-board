<template>
  <div class="container">

    <h2 class="title">Admin Dashboard</h2>

    <!-- USERS -->
    <div class="card">
      <h3 class="section-title">ผู้ใช้ทั้งหมด</h3>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>Role</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.name }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.role }}</td>

              <td>
                <span :class="['badge', user.status]">
                  {{ user.status }}
                </span>
              </td>

              <td class="action-col">
                <button 
                  class="btn-success"
                  :disabled="user.id === currentUserId"
                  @click="updateUser(user,'active')">
                  เปิดใช้งาน
                </button>

                <button 
                  class="btn-danger"
                  :disabled="user.id === currentUserId"
                  @click="updateUser(user,'suspended')">
                  ระงับ
                </button>

                <span v-if="user.id === currentUserId" class="self-label">
                  (บัญชีของคุณ)
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- JOBS -->
    <div class="card">
      <h3 class="section-title">ประกาศงานทั้งหมด</h3>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ชื่องาน</th>
              <th>เจ้าของ</th>
              <th>สถานะ</th>
              <th>ผู้สมัคร</th>
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="job in jobs" :key="job.id">
              <td>{{ job.title }}</td>
              <td>{{ job.owner_name }}</td>

              <td>
                <span :class="['badge', job.status]">
                  {{ job.status }}
                </span>
              </td>

              <td>{{ job.applicant_count }}</td>

              <td>
                <button class="btn-danger" @click="deleteJob(job.id)">
                  ลบโพสต์
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- APPLICATIONS -->
    <div class="card">
      <h3 class="section-title">ใบสมัครทั้งหมด</h3>

      <div v-if="applications.length === 0" class="empty">
        ยังไม่มีใบสมัคร
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>งาน</th>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>เบอร์</th>
              <th>Resume</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="app in applications" :key="app.id">

              <td>{{ app.title }}</td>
              <td>{{ app.name }}</td>
              <td>{{ app.email }}</td>

              <td>
                <a v-if="app.phone" :href="`tel:${app.phone}`" class="link">
                  {{ app.phone }}
                </a>
                <span v-else>-</span>
              </td>

              <td>
                <a v-if="app.resume" :href="resumeUrl(app.resume)" target="_blank" class="link">
                  ดูไฟล์
                </a>
                <span v-else>-</span>
              </td>

              <td>
                <span :class="['badge', app.status]">
                  {{ formatStatus(app.status) }}
                </span>
              </td>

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

                <a :href="`mailto:${app.email}`" class="btn-primary">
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
  data(){
    return{
      users:[],
      jobs:[],
      applications:[],
      currentUserId:null
    }
  },

  async mounted(){
    const user = JSON.parse(localStorage.getItem("user"))
    this.currentUserId = user?.id
    await this.loadAll()
  },

  methods:{
    async loadAll(){
      this.users = (await api.get('/admin/users')).data
      this.jobs = (await api.get('/admin/jobs')).data
      this.applications = (await api.get('/admin/applications')).data
    },

    resumeUrl(file){
      return `http://localhost:3000/uploads/resumes/${file}`
    },

    formatStatus(status){
      const map = {
        pending: "รอพิจารณา",
        reviewing: "กำลังตรวจสอบ",
        interview: "นัดสัมภาษณ์",
        approved: "รับเข้าทำงาน",
        rejected: "ไม่ผ่าน"
      }
      return map[status] || status
    },

    async confirmUpdate(id,status){
      if(!confirm("คุณต้องการเปลี่ยนสถานะใช่หรือไม่?")) return
      await api.put(`/admin/applications/${id}/status`,{status})
      this.applications = this.applications.map(app =>
        app.id === id ? { ...app, status } : app
      )
    },

    async updateUser(user,status){
      if(user.id === this.currentUserId){
        alert("คุณไม่สามารถจัดการบัญชีของตนเองได้")
        return
      }
      await api.put(`/admin/users/${user.id}/status`,{status})
      user.status = status
    },

    async deleteJob(id){
      if(!confirm("คุณต้องการลบโพสต์นี้หรือไม่?")) return
      await api.delete(`/admin/jobs/${id}`)
      this.jobs = this.jobs.filter(j=>j.id !== id)
    }
  }
}
</script>

<style scoped>

.container {
  max-width: 1200px;
  margin: 40px auto;
}

/* TITLE */
.title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 25px;
}

/* CARD */
.card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  margin-bottom: 25px;
}

/* SECTION */
.section-title {
  margin-bottom: 15px;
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

/* ACTION */
.action-col {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: center;
}

/* BUTTONS */
.btn-success {
  background: #16a34a;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-danger {
  background: #dc2626;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-primary {
  background: #2563eb;
  color: white;
  padding: 6px 10px;
  border-radius: 6px;
  text-decoration: none;
  font-size: 13px;
}

/* SELECT */
.select {
  padding: 5px;
  border-radius: 6px;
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
.active { background:#dcfce7;color:#15803d; }
.suspended { background:#fee2e2;color:#b91c1c; }

/* LINK */
.link {
  color: #2563eb;
}

/* MISC */
.self-label {
  font-size: 12px;
  color: #6b7280;
}

.empty {
  text-align: center;
  color: #9ca3af;
  margin: 20px 0;
}

button:disabled {
  background: #d1d5db !important;
  color: #6b7280 !important;
  cursor: not-allowed;
}

</style>