<template>
  <div class="container">

    <!-- HEADER -->
    <div class="header">
      <div>
        <h2 class="title">งานที่เปิดรับสมัคร</h2>
        <p class="subtitle">ค้นหาและสมัครงานพาร์ทไทม์ได้ในที่เดียว</p>
      </div>
    </div>

    <!-- FILTER BAR -->
    <div class="filter-bar">

      <input 
        v-model="filters.keyword"
        placeholder="ค้นหาตำแหน่ง / บริษัท"
        class="input"
      />

      <button @click="searchJob" class="btn-primary">
        ค้นหา
      </button>

      <button @click="resetFilter" class="btn-secondary">
        รีเซ็ต
      </button>

    </div>

    <!-- EMPTY -->
    <div v-if="jobs.length === 0" class="empty">
      ไม่พบงานที่ตรงกับการค้นหา
    </div>

    <!-- JOB LIST -->
    <div class="job-list">

      <div v-for="job in jobs" :key="job.id" class="job-card">

        <div class="logo-box">
          <img
            v-if="job.logo"
            :src="`http://localhost:3000/uploads/logos/${job.logo}`"
            class="logo"
          />
          <div v-else class="no-logo">
            {{ job.company_name?.charAt(0) }}
          </div>
        </div>

        <div class="info">
          <h3 class="job-title">{{ job.title }}</h3>
          <p class="company">{{ job.company_name }}</p>

          <div class="meta">
            <span>{{ job.location }}</span>
            <span>{{ job.salary }}</span>
          </div>

          <router-link :to="`/job/${job.id}`" class="btn-success">
            ดูรายละเอียด
          </router-link>
        </div>

      </div>

    </div>

  </div>
</template>

<script>
import api from '../services/api'

export default {
  data() {
    return {
      jobs: [],
      filters: {
        keyword: '',
        location: '',
        salary: ''
      },
      timeout: null
    }
  },

  watch: {
    filters: {
      handler() {
        clearTimeout(this.timeout)
        
        this.timeout = setTimeout(() => {
          this.searchJob()
        }, 400)
      },
      deep: true
    }
  },

  async mounted() {
    await this.loadJobs()
  },

  methods: {

    async loadJobs() {
      const res = await api.get('/jobs')
      this.jobs = res.data
    },

    async searchJob() {
      const res = await api.get('/jobs', {
        params: {
          search: this.filters.keyword,
          location: this.filters.location,
          salary: this.filters.salary
        }
      })
      this.jobs = res.data
    },

    async resetFilter() {
      this.filters = {
        keyword: '',
        location: '',
        salary: ''
      }
      await this.loadJobs()
    }

  }
}
</script>

<style scoped>

.container {
  max-width: 1100px;
  margin: 40px auto;
}

/* HEADER */
.title {
  font-size: 24px;
  font-weight: 600;
}

.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 20px;
}

/* FILTER BAR */
.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.input {
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
  min-width: 200px;
}

/* BUTTON */
.btn-primary {
  background: #2563eb;
  color: white;
  padding: 10px 14px;
  border-radius: 8px;
  border: none;
}

.btn-secondary {
  background: #64748b;
  color: white;
  padding: 10px 14px;
  border-radius: 8px;
  border: none;
}

.btn-success {
  background: #16a34a;
  color: white;
  padding: 7px 14px;
  border-radius: 6px;
  text-decoration: none;
}

/* CARD */
.job-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.job-card {
  display: flex;
  gap: 20px;
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e5e7eb;
}

.job-card:hover {
  transform: translateY(-2px);
}

/* LOGO */
.logo-box {
  width: 70px;
  height: 70px;
}

.logo {
  width: 100%;
  height: 100%;
}

.no-logo {
  background: #e5e7eb;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* INFO */
.info {
  flex: 1;
}

.job-title {
  font-size: 18px;
  font-weight: 600;
}

.company {
  color: #6b7280;
}

/* META */
.meta {
  display: flex;
  gap: 20px;
  margin: 10px 0;
}

/* EMPTY */
.empty {
  text-align: center;
  color: #9ca3af;
}

</style>