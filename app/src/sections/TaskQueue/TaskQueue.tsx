import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Play, Pause, RotateCcw, Trash2, Plus, 
  Server, CheckCircle, XCircle, Clock, 
  Activity, BarChart3, Cpu, Layers, Sparkles,
  AlertCircle, RefreshCw, Zap, Database
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

gsap.registerPlugin(ScrollTrigger);

interface Job {
  id: string;
  name: string;
  data: any;
  progress: number;
  attemptsMade: number;
  timestamp: number;
  processedOn?: number;
  finishedOn?: number;
  failedReason?: string;
}

interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}

interface Stats {
  tasks: QueueStats;
  emails: QueueStats;
  images: QueueStats;
}

const API_BASE = 'http://localhost:3001/api';

const TaskQueue = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);
  
  const [stats, setStats] = useState<Stats | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedQueue, setSelectedQueue] = useState('tasks');
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newJob, setNewJob] = useState({
    type: 'process-data',
    data: '',
    priority: '5',
    attempts: '3',
  });

  // Animation setup
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        dashboardRef.current,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          delay: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/queues/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  // Fetch jobs
  const fetchJobs = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/queues/${selectedQueue}/jobs?status=${activeTab}`);
      if (response.ok) {
        const data = await response.json();
        setJobs(data);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Poll for updates
  useEffect(() => {
    fetchStats();
    fetchJobs();
    
    const interval = setInterval(() => {
      fetchStats();
      fetchJobs();
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedQueue, activeTab]);

  // Add job
  const handleAddJob = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/queues/${selectedQueue}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: newJob.type,
          data: { message: newJob.data || 'Default task data' },
          options: {
            priority: parseInt(newJob.priority),
            attempts: parseInt(newJob.attempts),
          },
        }),
      });
      
      if (response.ok) {
        setNewJob({ type: 'process-data', data: '', priority: '5', attempts: '3' });
        fetchJobs();
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to add job:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Retry job
  const handleRetry = async (jobId: string) => {
    try {
      await fetch(`${API_BASE}/queues/${selectedQueue}/jobs/${jobId}/retry`, {
        method: 'POST',
      });
      fetchJobs();
      fetchStats();
    } catch (error) {
      console.error('Failed to retry job:', error);
    }
  };

  // Remove job
  const handleRemove = async (jobId: string) => {
    try {
      await fetch(`${API_BASE}/queues/${selectedQueue}/jobs/${jobId}`, {
        method: 'DELETE',
      });
      fetchJobs();
      fetchStats();
    } catch (error) {
      console.error('Failed to remove job:', error);
    }
  };

  // Pause/Resume queue
  const handleTogglePause = async () => {
    const isPaused = stats?.[selectedQueue as keyof Stats]?.paused;
    try {
      await fetch(`${API_BASE}/queues/${selectedQueue}/${isPaused ? 'resume' : 'pause'}`, {
        method: 'POST',
      });
      fetchStats();
    } catch (error) {
      console.error('Failed to toggle pause:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      case 'active': return 'bg-blue-500';
      case 'waiting': return 'bg-yellow-500';
      case 'delayed': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusBadge = (job: Job) => {
    if (job.failedReason) return <Badge variant="destructive">Failed</Badge>;
    if (job.finishedOn) return <Badge className="bg-green-500">Completed</Badge>;
    if (job.processedOn) return <Badge className="bg-blue-500">Active</Badge>;
    return <Badge variant="secondary">Waiting</Badge>;
  };

  return (
    <section
      id="taskqueue"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 sm:py-32 bg-gradient-to-b from-white via-gray-50 to-white overflow-hidden"
    >
      {/* Background decorations */}
      <div className="absolute top-20 right-20 w-64 h-64 bg-primary-purple/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-48 h-48 bg-secondary-blue/5 rounded-full blur-3xl" />

      <div className="w-full px-6 sm:px-8 lg:px-16 xl:px-24">
        {/* Header */}
        <div ref={headingRef} className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-5 h-5 text-primary-purple" />
            <span className="text-primary-purple text-sm tracking-[0.2em] uppercase font-medium">System Design Demo</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-4">
            Distributed <span className="text-gradient-purple">Task Queue</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            A production-ready task queue system built with Node.js, BullMQ, and Redis. 
            Features job scheduling, retries, progress tracking, and horizontal scaling.
          </p>
          
          {/* Tech Stack Tags */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {['Node.js', 'BullMQ', 'Redis', 'React', 'WebSocket'].map((tech) => (
              <span key={tech} className="px-3 py-1 bg-primary-purple/10 text-primary-purple rounded-full text-sm font-medium">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Dashboard */}
        <div ref={dashboardRef} className="max-w-7xl mx-auto">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-500">Waiting</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats ? stats.tasks.waiting + stats.emails.waiting + stats.images.waiting : 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Activity className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-500">Active</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats ? stats.tasks.active + stats.emails.active + stats.images.active : 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-sm text-gray-500">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats ? stats.tasks.completed + stats.emails.completed + stats.images.completed : 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <XCircle className="w-8 h-8 text-red-500" />
                  <div>
                    <p className="text-sm text-gray-500">Failed</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats ? stats.tasks.failed + stats.emails.failed + stats.images.failed : 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Dashboard */}
          <Card className="shadow-lg">
            <CardHeader className="border-b">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Select value={selectedQueue} onValueChange={setSelectedQueue}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tasks">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-4 h-4" />
                          Tasks
                        </div>
                      </SelectItem>
                      <SelectItem value="emails">
                        <div className="flex items-center gap-2">
                          <Server className="w-4 h-4" />
                          Emails
                        </div>
                      </SelectItem>
                      <SelectItem value="images">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4" />
                          Images
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList>
                      <TabsTrigger value="all">All</TabsTrigger>
                      <TabsTrigger value="waiting">Waiting</TabsTrigger>
                      <TabsTrigger value="active">Active</TabsTrigger>
                      <TabsTrigger value="completed">Completed</TabsTrigger>
                      <TabsTrigger value="failed">Failed</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-purple hover:shadow-purple-lg">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Job
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Job</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div>
                          <Label>Job Type</Label>
                          <Select 
                            value={newJob.type} 
                            onValueChange={(v) => setNewJob({ ...newJob, type: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="process-data">Process Data</SelectItem>
                              <SelectItem value="send-notification">Send Notification</SelectItem>
                              <SelectItem value="generate-report">Generate Report</SelectItem>
                              <SelectItem value="cleanup">Cleanup Task</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Data (JSON or text)</Label>
                          <Input
                            placeholder='{"key": "value"}'
                            value={newJob.data}
                            onChange={(e) => setNewJob({ ...newJob, data: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Priority (1-10)</Label>
                            <Select 
                              value={newJob.priority} 
                              onValueChange={(v) => setNewJob({ ...newJob, priority: v })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                  <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Retry Attempts</Label>
                            <Select 
                              value={newJob.attempts} 
                              onValueChange={(v) => setNewJob({ ...newJob, attempts: v })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {[1, 2, 3, 5, 10].map((n) => (
                                  <SelectItem key={n} value={n.toString()}>{n}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button 
                          onClick={handleAddJob} 
                          disabled={isSubmitting}
                          className="w-full bg-gradient-purple"
                        >
                          {isSubmitting ? 'Adding...' : 'Add Job'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={handleTogglePause}
                  >
                    {stats?.[selectedQueue as keyof Stats]?.paused ? (
                      <Play className="w-4 h-4" />
                    ) : (
                      <Pause className="w-4 h-4" />
                    )}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => { fetchJobs(); fetchStats(); }}
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <div className="divide-y">
                {jobs.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No jobs found in this queue</p>
                  </div>
                ) : (
                  jobs.map((job) => (
                    <div key={job.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(job.failedReason ? 'failed' : job.finishedOn ? 'completed' : job.processedOn ? 'active' : 'waiting')}`} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">{job.name}</span>
                              {getStatusBadge(job)}
                            </div>
                            <p className="text-sm text-gray-500 font-mono">{job.id}</p>
                            {job.data?.message && (
                              <p className="text-sm text-gray-600 mt-1">{job.data.message}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {job.processedOn && !job.finishedOn && (
                            <div className="w-32">
                              <Progress value={job.progress} className="h-2" />
                              <p className="text-xs text-gray-500 text-right mt-1">{job.progress}%</p>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-1">
                            {job.failedReason && (
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleRetry(job.id)}
                                title="Retry"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleRemove(job.id)}
                              title="Remove"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      {job.failedReason && (
                        <div className="mt-2 p-2 bg-red-50 rounded text-sm text-red-600 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          {job.failedReason}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Architecture Info */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-primary-purple/5 to-secondary-blue/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Zap className="w-5 h-5 text-primary-purple" />
                  Key Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Job scheduling with delays</li>
                  <li>• Exponential backoff retries</li>
                  <li>• Priority queues</li>
                  <li>• Progress tracking</li>
                  <li>• Dead letter queues</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-primary-purple/5 to-secondary-blue/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="w-5 h-5 text-primary-purple" />
                  Scalability
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Multiple worker processes</li>
                  <li>• Concurrency control</li>
                  <li>• Horizontal scaling ready</li>
                  <li>• Redis-backed persistence</li>
                  <li>• Auto-scaling policies</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-primary-purple/5 to-secondary-blue/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Database className="w-5 h-5 text-primary-purple" />
                  Tech Stack
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Node.js + Express</li>
                  <li>• BullMQ (Redis-based)</li>
                  <li>• React + TypeScript</li>
                  <li>• RESTful API</li>
                  <li>• Docker + K8s ready</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TaskQueue;
