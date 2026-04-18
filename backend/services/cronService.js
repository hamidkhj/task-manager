const cron = require('node-cron');
const db = require('../config/db');
const emailService = require('./emailService');

const start = () => {
  // Run every hour
  cron.schedule('0 * * * *', async () => {
    console.log('Running hourly cron job to check for overdue tasks');
    try {
      const now = new Date();
      
      // Find active tasks with past master_deadline
      const result = await db.query(`
        SELECT t.id, t.title, t.master_deadline, u.email 
        FROM tasks t
        JOIN users u ON t.user_id = u.id
        WHERE t.status = 'Active' AND t.master_deadline < $1
      `, [now]);

      const overdueTasks = result.rows;
      if (overdueTasks.length > 0) {
        console.log(`Found ${overdueTasks.length} overdue tasks. Sending emails...`);
        for (const task of overdueTasks) {
          await emailService.sendOverdueEmail(task.email, task);
        }
      }
    } catch (error) {
      console.error('Error in cron job:', error);
    }
  });
};

module.exports = { start };
