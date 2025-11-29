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
import { Op } from "sequelize";

export const registerJobseeker = async (req, res) => {
  try {
    const { email, username, mobile_number, password } = req.body;

    console.log("Jobseeker registration attempt:", { email, username, mobile_number });

 
    const existingUser = await Jobseeker.findOne({
      where: {
        [Op.or]: [
          { email: email },
          { username: username }
        ]
      }
    });

    if (existingUser) {
      console.log("User already exists");
      return res.render('register', {
        message: 'Email or username already exists',
        success: false
      });
    }

    const newJobseeker = await Jobseeker.create({
      email,
      username,
      mobile_number,
      password 
    });

    console.log("New jobseeker created with ID:", newJobseeker.id);

    req.session.userId = newJobseeker.id;
    req.session.userType = 'jobseeker';
    req.session.username = newJobseeker.username;


    res.redirect('/jobseeker');

  } catch (error) {
    console.error('Registration error:', error);
    res.render('register', {
      message: 'Error creating account. Please try again.',
      success: false
    });
  }
};