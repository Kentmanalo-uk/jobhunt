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
import { sequelize } from '../models/db.js';

// ✅ DAGDAGAN MO NG MGA ITO:
export const getJobSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    const [results] = await sequelize.query(`
      SELECT id, job_title, category 
      FROM non_degree_jobs 
      WHERE job_title LIKE ? 
      LIMIT 10
    `, {
      replacements: [`%${q}%`]
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getLocationSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    // Get both regular and custom locations from baranggay
    const [results] = await sequelize.query(`
      SELECT id, municipality, barangay, is_custom
      FROM baranggay 
      WHERE (barangay LIKE ? OR municipality LIKE ?)
      AND is_custom = FALSE
      LIMIT 10
    `, {
      replacements: [`%${q}%`, `%${q}%`]
    });
    
    // Also get custom locations created by employers
    const [customResults] = await sequelize.query(`
      SELECT id, municipality as municipality, barangay as barangay, is_custom
      FROM baranggay
      WHERE (barangay LIKE ? OR municipality LIKE ?)
      AND is_custom = TRUE
      LIMIT 10
    `, {
      replacements: [`%${q}%`, `%${q}%`]
    });
    
    const allResults = [...results, ...customResults];
    res.json(allResults);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createJob = async (req, res) => {
  try {
    const { 
      job_title, 
      company_name, 
      location_id, 
      job_type, 
      salary_range, 
      job_description, 
      requirements, 
      category_id,
      is_custom_location,
      custom_location,
      is_custom_job
    } = req.body;
    
    const employerId = req.session.userId;
    
    console.log('✅ DEBUG - Received values:');
    console.log('job_title:', job_title);
    console.log('is_custom_job:', is_custom_job);
    console.log('location_id:', location_id);
    console.log('is_custom_location:', is_custom_location);
    console.log('custom_location:', custom_location);
    
    let finalLocationId = location_id;
    let finalCustomLocation = null;
    let finalCategoryId = category_id;

    // 1. CHECK IF CUSTOM JOB TITLE - AUTO SAVE TO DATABASE
    if (is_custom_job === true || is_custom_job === 'true') {
      if (job_title && job_title.trim()) {
        // Check if job title already exists
        const [existingJob] = await sequelize.query(`
          SELECT id FROM non_degree_jobs 
          WHERE LOWER(job_title) = LOWER(?) AND is_custom = TRUE
          LIMIT 1
        `, {
          replacements: [job_title.trim()]
        });
        
        if (existingJob.length === 0) {
          // Save new custom job title
          await sequelize.query(`
            INSERT INTO non_degree_jobs (job_title, category, is_custom, created_by_employer_id, created_at)
            VALUES (?, 'Custom', TRUE, ?, NOW())
          `, {
            replacements: [job_title.trim(), employerId]
          });
          console.log('✅ New custom job title saved:', job_title);
        }
        
        // Get the job title ID for category_id
        const [jobRecord] = await sequelize.query(`
          SELECT id FROM non_degree_jobs 
          WHERE LOWER(job_title) = LOWER(?)
          ORDER BY created_at DESC LIMIT 1
        `, {
          replacements: [job_title.trim()]
        });
        
        if (jobRecord.length > 0) {
          finalCategoryId = jobRecord[0].id;
        }
      }
    }

    // If location_id is empty/null, it's a custom location
    const hasLocationId = location_id && location_id !== '';
    
    if (!hasLocationId) {
      // Custom location
      if (custom_location && custom_location.trim()) {
        finalCustomLocation = custom_location.trim();
        finalLocationId = null;
        
        console.log('✅ Using custom location:', finalCustomLocation);
        
        // Check if location already exists
        const [existingLocation] = await sequelize.query(`
          SELECT id FROM baranggay 
          WHERE LOWER(barangay) = LOWER(?) AND is_custom = TRUE
          LIMIT 1
        `, {
          replacements: [finalCustomLocation]
        });
        
        if (existingLocation.length === 0) {
          // Save new custom location
          await sequelize.query(`
            INSERT IGNORE INTO baranggay (municipality, barangay, is_custom, created_by_employer_id, created_at)
            VALUES (?, ?, TRUE, ?, NOW())
          `, {
            replacements: [finalCustomLocation, finalCustomLocation, employerId]
          });
          console.log('✅ New custom location saved:', finalCustomLocation);
        }
      } else {
        return res.status(400).json({ 
          success: false, 
          message: 'Please provide a location' 
        });
      }
    } else {
      // Using suggested location, ensure it's a valid integer
      finalLocationId = parseInt(location_id);
      if (isNaN(finalLocationId)) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid location ID' 
        });
      }
    }

    // 3. VALIDATE THAT WE HAVE EITHER location_id OR custom_location
    if (!finalLocationId && !finalCustomLocation) {
      console.log('❌ No location provided');
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a location' 
      });
    }

    // 4. PARSE SALARY DATA
    const salaryData = parseSalary(salary_range);
    
    // 5. CREATE THE JOB POSTING WITH custom_location SUPPORT
    const [result] = await sequelize.query(`
      INSERT INTO jobs (employer_id, job_title, company_name, location_id, custom_location, job_type, 
                       salary_range, job_description, requirements, category_id,
                       salary_amount, salary_period, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())
    `, {
      replacements: [
        employerId,
        job_title, 
        company_name, 
        finalLocationId,  // NULL if custom location
        finalCustomLocation, // Custom location text
        job_type, 
        salary_range, 
        job_description, 
        requirements, 
        finalCategoryId,
        salaryData.amount, 
        salaryData.period
      ]
    });
    
    console.log('✅ Job posted successfully');
    res.json({ success: true, message: 'Job posted successfully!' });
  } catch (error) {
    console.error('Error in createJob:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ✅ DAGDAGAN MO RIN NG HELPER FUNCTION:
function parseSalary(salaryRange) {
  // Example: "₱500 daily", "₱15,000 monthly", "₱5,000 weekly"
  const amount = salaryRange.replace(/[^\d]/g, '');
  let period = 'monthly'; // default
  
  if (salaryRange.toLowerCase().includes('daily')) period = 'daily';
  if (salaryRange.toLowerCase().includes('weekly')) period = 'weekly';
  if (salaryRange.toLowerCase().includes('monthly')) period = 'monthly';
  
  return { amount: amount || 0, period };
}