import { createRouter, createWebHistory } from 'vue-router'
import api from '../services/api'

import JobList from '../views/JobList.vue'
import JobDetail from '../views/JobDetail.vue'
import Login from '../views/Login.vue'
import MyApplications from '../views/MyApplications.vue'
import JobApplicants from '../views/JobApplicants.vue'
import AdminPanel from '../views/AdminPanel.vue'
import EditProfile from '../views/EditProfile.vue'
import Register from '../views/Register.vue'
import CreateJob from '../views/CreateJob.vue'
import EditJob from '../views/EditJob.vue'
import Suspended from '../views/Suspended.vue'
import MyJobs from '../views/MyJobs.vue'

const routes = [
  { path: '/', component: JobList },
  { path: '/login', component: Login },
  { path: '/job/:id', component: JobDetail },
  { path: '/job/:id/applicants', component: JobApplicants },
  { path: '/my-applications', component: MyApplications },
  { path:'/admin', component: AdminPanel },
  { path:'/profile', component: EditProfile },
  { path:'/register', component: Register },
  { path: '/create-job', component: CreateJob },
  { path:'/edit-job/:id', component: EditJob },
  { path:'/suspended', component: Suspended },
  { path:'/my-jobs', component: MyJobs }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to) => {

  const token = localStorage.getItem("token")

  const publicPages = ['/','/login','/register','/suspended']

  const isPublicJobDetail = to.path.startsWith('/job/')

  if (!token &&
      !publicPages.includes(to.path) &&
      !isPublicJobDetail) {

    return "/login"
  }

  if(token){

    try{
      await api.get('/users/status')
    }
    catch(err){

      if(err.response?.data?.suspended){
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        return "/suspended"
      }

      return "/login"
    }
  }

  return true
})

export default router