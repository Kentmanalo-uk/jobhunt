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
import { Jobseeker } from "../models/jobseekermodel.js";
import { Employer } from "../models/Employer.js"; 
import bcrypt from "bcrypt"; 

export const smartLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Smart login attempt:", { email });
     let jobseeker = await Jobseeker.findOne({ where: { email } });
    if (jobseeker) {
      const isValidPassword = await jobseeker.checkPassword(password);
      if (isValidPassword) {
        req.session.userId = jobseeker.id;
        req.session.userType = 'jobseeker';
        req.session.username = jobseeker.username;
        req.session.email = jobseeker.email; 
        req.session.mobile_number = jobseeker.mobile_number; 
        req.session.created_at = jobseeker.created_at; // 
        console.log("Redirectiong...");
        return res.redirect('/jobseeker');
      }
    }
let employer = await Employer.findOne({ where: { email } });
if (employer) {
  const isValidPassword = await bcrypt.compare(password, employer.password);
  if (isValidPassword) {
    req.session.userId = employer.id;
    req.session.userType = 'employer';
    req.session.username = employer.username;
    req.session.company_name = employer.company_name; // Store company name in session
    req.session.email = employer.email; 
    req.session.created_at = employer.created_at; 
    console.log("Redirecting...");
    return res.redirect('/emprpage');
  }
}

    console.log("No user found with these credentials");
    return res.render('login', {
      message: 'Invalid email or password',
      success: false
    });

  } catch (error) {
    console.error('Login error:', error);
    res.render('login', {
      message: 'Error during login. Please try again.',
      success: false
    });
  }
};