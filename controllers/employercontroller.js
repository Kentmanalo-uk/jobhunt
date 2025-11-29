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
import { Employer } from "../models/Employer.js";
import bcrypt from "bcryptjs";

export const employerRegisterPage = (req, res) => {
  res.render("Empr", { 
    message: null,
    success: false 
  });
};

export const employerRegister = async (req, res) => {
  try {
    console.log("📝 Employer registration attempt:", req.body);
    
    const { company_name, email, username, password } = req.body;
    
    // Validation
    if (!company_name || !email || !username || !password) {
      return res.render("Empr", { 
        message: "❌ Please fill all fields",
        success: false 
      });
    }

    // Check if email exists
    const existingEmployer = await Employer.findOne({ where: { email } });
    if (existingEmployer) {
      return res.render("Empr", {
        message: "Email already registered",
        success: false
      });
    }
    // Hash 
    const hashedPassword = await bcrypt.hash(password, 10);
    const newEmployer = await Employer.create({
      company_name,
      email,
      username,
      password: hashedPassword
    });

    console.log("✅ Employer created with ID:", newEmployer.id);
    res.redirect("/emprpage");
    
  } catch (error) {
    console.error("Registration error:", error);
    res.render("Empr", { 
      message: "Registration failed",
      success: false 
    });
  }
};

export const employerDashboard = (req, res) => {
  res.render("Emprpage");
};