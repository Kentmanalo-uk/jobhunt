
  /*
    MIT License
    
    Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
    Mindoro State University - Philippines

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */
    
import express from "express";
import { homePage } from "../controllers/homeController.js";
import { 
  loginPage, 
  registerPage, 
  forgotPasswordPage, 
  dashboardPage, 
  loginUser, 
  registerUser, 
  logoutUser 
} from "../controllers/authController.js";
import { employerRegisterPage, employerRegister, employerDashboard } from "../controllers/employercontroller.js";
import { registerJobseeker } from "../controllers/registercontroller.js"; 
import { smartLogin } from "../controllers/logincontroller.js"; 
import { Job } from "../models/Job.js";
import { Baranggay } from "../models/Baranggay.js";
import { Op } from "sequelize";
import { getJobSuggestions, getLocationSuggestions, createJob } from '../controllers/jobController.js'; // this now


const router = express.Router();

router.get('/api/job-suggestions', getJobSuggestions);
router.get('/api/location-suggestions', getLocationSuggestions);
router.post('/api/jobs', createJob);

import { sequelize } from "../models/db.js"; 


// Home
router.get("/", homePage);

// Employer
router.get("/empr", employerRegisterPage);
router.post("/empr/register", employerRegister);

// Jobseeker
router.get("/jobseeker", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.redirect('/login');
  }
  res.render("jobseeker", { 
    username: req.session.username 
  });
});

// Employer
router.get("/emprpage", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.redirect('/login');
  }
  res.render("emprpage", { 
    username: req.session.username,
    email: req.session.email,
    company_name: req.session.company_name,
    memberSince: req.session.created_at
  });
});

// Auth
router.get("/login", loginPage);
router.post("/login", smartLogin);
router.get("/register", registerPage);
router.post("/register", registerUser);
router.post("/register-jobseeker", registerJobseeker);
router.get("/forgot-password", forgotPasswordPage);
router.get("/dashboard", dashboardPage);
router.get("/logout", logoutUser);

// API
router.get("/api/user-data", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.json({ success: false, message: 'Not authenticated' });
  }
  
  res.json({
    success: true,
    username: req.session.username,
    email: req.session.email,
    company_name: req.session.company_name,
    memberSince: req.session.created_at
  });
});

// API
router.get("/api/jobseeker-data", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.json({ success: false, message: 'Not authenticated' });
  }
  
  res.json({
    success: true,
    username: req.session.username,
    email: req.session.email,
    mobile_number: req.session.mobile_number,
    memberSince: req.session.created_at
  });
});

//jobseekpanel
router.get("/jobseekpanel/anal", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.redirect('/login');
  }
  res.render("jobseekpanel/anal");
});

router.get("/jobseekpanel/interviews", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.redirect('/login');
  }
  res.render("jobseekpanel/interviews");
});

router.get("/jobseekpanel/jobs", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.redirect('/login');
  }
  res.render("jobseekpanel/jobs");
});

router.get("/jobseekpanel/jobseekdashboard", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.redirect('/login');
  }
  res.render("jobseekpanel/jobseekdashboard");
});

router.get("/jobseekpanel/tools", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'jobseeker') {
    return res.redirect('/login');
  }
  res.render("jobseekpanel/tools");
});





// Panel
router.get("/empleftpanel/emppost", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.redirect('/login');
  }
  res.render("empleftpanel/emppost");
});

//applications empleftpanel
router.get("/empleftpanel/applications", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.redirect('/login');
  }
  res.render("empleftpanel/applications");
});




router.get("/empleftpanel/settings", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.redirect('/login');
  }
  res.render("empleftpanel/settings");
});








// Panel
router.get("/empleftpanel/empdashboard", (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.redirect('/login');
  }
  res.render("empleftpanel/empdashboard");
});

// API - ITO YUNG GUMAGANA NA ROUTE
/*router.post("/api/jobs", async (req, res) => {
  try {
    const { 
      job_title, 
      company_name, 
      location_id, 
      job_type, 
      salary_range,
      job_description, 
      requirements, 
      category_id 
    } = req.body;
    
    console.log('Data:', req.body);
    
    let salary_amount = null;
    let salary_period = null;
    
    if (salary_range) {
      const salaryMatch = salary_range.match(/(\d+[,.]?\d*)\s*(daily|weekly|monthly|project)/i);
      if (salaryMatch) {
        salary_amount = salaryMatch[1];
        salary_period = salaryMatch[2].toLowerCase();
      }
    }
    
    const newJob = await Job.create({
      employer_id: req.session.userId,
      job_title,
      company_name,
      location_id: parseInt(location_id),
      job_type,
      salary_range,        
      salary_amount,      
      salary_period,       
      job_description,
      requirements,
      category_id: category_id ? parseInt(category_id) : null,
      is_active: true
    });
    
    console.log('Success:', newJob.id);
    res.json({ success: true, jobId: newJob.id });
    
  } catch (error) {
    console.error('Error:', error);
    res.json({ 
      success: false, 
      message: 'Error: ' + error.message 
    });
  }
}); */

// API - Get employer's jobs
router.get("/api/employer/jobs", async (req, res) => {
  if (!req.session.userId || req.session.userType !== 'employer') {
    return res.json({ success: false, message: 'Not authenticated' });
  }
  
  try {
    const [jobs] = await sequelize.query(`
      SELECT 
        j.id,
        j.job_title,
        j.company_name,
        j.job_type,
        j.salary_range,
        j.created_at,
        j.is_active,
        j.custom_location,
        b.barangay,
        b.municipality,
        COUNT(DISTINCT a.id) as application_count
      FROM jobs j
      LEFT JOIN baranggay b ON j.location_id = b.id
      LEFT JOIN applications a ON j.id = a.job_id
      WHERE j.employer_id = ?
      GROUP BY j.id
      ORDER BY j.created_at DESC
    `, {
      replacements: [req.session.userId]
    });
    
    res.json({ success: true, jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.json({ success: false, message: error.message });
  }
});














export default router;