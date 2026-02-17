const express = require('express');
const cors = require('cors');
const { Queue, Worker, Job } = require('bullmq');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Redis connection config
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
};

// Create queues
const taskQueue = new Queue('tasks', { connection: redisConfig });
const emailQueue = new Queue('emails', { connection: redisConfig });
const imageQueue = new Queue('images', { connection: redisConfig });

// Store job history (in production, use Redis/DB)
const jobHistory = new Map();
const maxHistorySize = 100;

// Job processors simulation
const processTask = async (job) => {
  const { type, data } = job.data;
  const progressSteps = 10;
  
  console.log(`Processing ${type} job ${job.id}:`, data);
  
  // Simulate work with progress updates
  for (let i = 0; i <= progressSteps; i++) {
    await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 400));
    await job.updateProgress(i * 10);
    
    // Random failure simulation (5% chance for demo)
    if (i === 5 && Math.random() < 0.05) {
      throw new Error(`Simulated processing error for job ${job.id}`);
    }
  }
  
  return { 
    success: true, 
    processedAt: new Date().toISOString(),
    result: `Task ${type} completed successfully`
  };
};

// Create workers
const taskWorker = new Worker('tasks', processTask, { 
  connection: redisConfig,
  concurrency: 3 
});

const emailWorker = new Worker('emails', processTask, { 
  connection: redisConfig,
  concurrency: 2 
});

const imageWorker = new Worker('images', processTask, { 
  connection: redisConfig,
  concurrency: 2 
});

// Worker event handlers
[taskWorker, emailWorker, imageWorker].forEach(worker => {
  worker.on('completed', (job, result) => {
    console.log(`Job ${job.id} completed`);
    addToHistory(job, 'completed', result);
  });
  
  worker.on('failed', (job, err) => {
    console.log(`Job ${job.id} failed:`, err.message);
    addToHistory(job, 'failed', null, err.message);
  });
  
  worker.on('progress', (job, progress) => {
    console.log(`Job ${job.id} progress: ${progress}%`);
  });
});

function addToHistory(job, status, result = null, error = null) {
  const historyEntry = {
    id: job.id,
    name: job.name,
    data: job.data,
    status,
    result,
    error,
    timestamp: new Date().toISOString(),
    processedOn: job.processedOn,
    finishedOn: Date.now(),
    attemptsMade: job.attemptsMade,
  };
  
  jobHistory.set(job.id, historyEntry);
  
  // Trim history
  if (jobHistory.size > maxHistorySize) {
    const firstKey = jobHistory.keys().next().value;
    jobHistory.delete(firstKey);
  }
}

// API Routes

// Get queue stats
app.get('/api/queues/stats', async (req, res) => {
  try {
    const [taskCounts, emailCounts, imageCounts] = await Promise.all([
      taskQueue.getJobCounts(),
      emailQueue.getJobCounts(),
      imageQueue.getJobCounts(),
    ]);
    
    res.json({
      tasks: taskCounts,
      emails: emailCounts,
      images: imageCounts,
      workers: {
        tasks: { isRunning: !taskWorker.isRunning },
        emails: { isRunning: !emailWorker.isRunning },
        images: { isRunning: !imageWorker.isRunning },
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add job to queue
app.post('/api/queues/:queueName/jobs', async (req, res) => {
  try {
    const { queueName } = req.params;
    const { type, data, options = {} } = req.body;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    const job = await queue.add(type || 'default', data, {
      jobId: uuidv4(),
      attempts: options.attempts || 3,
      backoff: {
        type: 'exponential',
        delay: options.backoffDelay || 2000,
      },
      delay: options.delay || 0,
      priority: options.priority || 5,
    });
    
    res.json({ 
      success: true, 
      jobId: job.id,
      message: `Job added to ${queueName} queue` 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get jobs from queue
app.get('/api/queues/:queueName/jobs', async (req, res) => {
  try {
    const { queueName } = req.params;
    const { status = 'all', start = 0, end = 50 } = req.query;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    let jobs = [];
    if (status === 'all' || status === 'waiting') {
      jobs = await queue.getWaiting(start, end);
    } else if (status === 'active') {
      jobs = await queue.getActive(start, end);
    } else if (status === 'completed') {
      jobs = await queue.getCompleted(start, end);
    } else if (status === 'failed') {
      jobs = await queue.getFailed(start, end);
    } else if (status === 'delayed') {
      jobs = await queue.getDelayed(start, end);
    }
    
    const formattedJobs = jobs.map(job => ({
      id: job.id,
      name: job.name,
      data: job.data,
      progress: job.progress,
      attemptsMade: job.attemptsMade,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn,
      timestamp: job.timestamp,
      failedReason: job.failedReason,
    }));
    
    res.json(formattedJobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get job details
app.get('/api/queues/:queueName/jobs/:jobId', async (req, res) => {
  try {
    const { queueName, jobId } = req.params;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    const job = await queue.getJob(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json({
      id: job.id,
      name: job.name,
      data: job.data,
      progress: job.progress,
      attemptsMade: job.attemptsMade,
      processedOn: job.processedOn,
      finishedOn: job.finishedOn,
      timestamp: job.timestamp,
      failedReason: job.failedReason,
      returnvalue: job.returnvalue,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Retry failed job
app.post('/api/queues/:queueName/jobs/:jobId/retry', async (req, res) => {
  try {
    const { queueName, jobId } = req.params;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    const job = await queue.getJob(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    await job.retry();
    res.json({ success: true, message: 'Job scheduled for retry' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove job
app.delete('/api/queues/:queueName/jobs/:jobId', async (req, res) => {
  try {
    const { queueName, jobId } = req.params;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    const job = await queue.getJob(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    await job.remove();
    res.json({ success: true, message: 'Job removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get job history
app.get('/api/history', (req, res) => {
  const history = Array.from(jobHistory.values())
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 50);
  res.json(history);
});

// Pause/Resume queue
app.post('/api/queues/:queueName/pause', async (req, res) => {
  try {
    const { queueName } = req.params;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    await queue.pause();
    res.json({ success: true, message: `${queueName} queue paused` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/queues/:queueName/resume', async (req, res) => {
  try {
    const { queueName } = req.params;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    await queue.resume();
    res.json({ success: true, message: `${queueName} queue resumed` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clean queue
app.post('/api/queues/:queueName/clean', async (req, res) => {
  try {
    const { queueName } = req.params;
    const { status = 'completed', gracePeriod = 0 } = req.body;
    
    let queue;
    switch (queueName) {
      case 'tasks': queue = taskQueue; break;
      case 'emails': queue = emailQueue; break;
      case 'images': queue = imageQueue; break;
      default: return res.status(400).json({ error: 'Invalid queue name' });
    }
    
    await queue.clean(gracePeriod, gracePeriod, status);
    res.json({ success: true, message: `${queueName} queue cleaned` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    queues: ['tasks', 'emails', 'images'],
    workers: {
      tasks: !taskWorker.isRunning,
      emails: !emailWorker.isRunning,
      images: !imageWorker.isRunning,
    }
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing queues...');
  await taskQueue.close();
  await emailQueue.close();
  await imageQueue.close();
  await taskWorker.close();
  await emailWorker.close();
  await imageWorker.close();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`🚀 Task Queue Server running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/health`);
});

module.exports = app;
