import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Terminal, GitBranch, Webhook, Sparkles, 
  Code2, Copy, Check, Github, Gitlab,
  ArrowRight, Zap, Cpu, FileCode, Bot
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

gsap.registerPlugin(ScrollTrigger);

const PRDescriber = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const demoRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState('cli');
  const [copied, setCopied] = useState(false);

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
        demoRef.current,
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cliExample = `git add .
git commit
# 🤖 AI generates description automatically
# Edit if needed, then save`;

  const webhookExample = `# GitHub webhook payload
{
  "action": "opened",
  "pull_request": {
    "number": 42,
    "title": "Add user auth"
  }
}

# → Auto-generated description posted to PR`;

  const generatedExample = `## Summary
Implements JWT-based user authentication with refresh token rotation.

## Type
feat

## Changes
- Added /auth/login and /auth/refresh endpoints
- Implemented password hashing with bcrypt
- Added middleware for route protection
- Created auth context for React components

## Breaking Changes
None

## Testing
1. Run \`npm test:auth\`
2. Test login flow in staging environment`;

  return (
    <section
      id="prdescriber"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 sm:py-32 bg-gradient-to-b from-white via-gray-50 to-white overflow-hidden"
    >
      {/* Background decorations */}
      <div className="absolute top-20 right-20 w-64 h-64 bg-primary-purple/5 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-48 h-48 bg-green-500/5 rounded-full blur-3xl" />

      <div className="w-full px-6 sm:px-8 lg:px-16 xl:px-24">
        {/* Header */}
        <div ref={headingRef} className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bot className="w-6 h-6 text-primary-purple" />
            <span className="text-primary-purple text-sm tracking-[0.2em] uppercase font-medium">AI Agent Project</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 mb-4">
            PR <span className="text-gradient-purple">Describer</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            An AI agent that analyzes code changes and writes professional PR descriptions. 
            Works as a CLI tool and GitHub/GitLab webhook.
          </p>
          
          {/* Tech Stack Tags */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {['Node.js', 'OpenAI GPT-4', 'GitHub API', 'GitLab API', 'Express'].map((tech) => (
              <span key={tech} className="px-3 py-1 bg-primary-purple/10 text-primary-purple rounded-full text-sm font-medium">
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div ref={demoRef} className="max-w-6xl mx-auto">
          {/* Architecture Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-gradient-to-br from-blue-500/5 to-blue-600/5 border-blue-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Terminal className="w-5 h-5 text-blue-500" />
                  CLI Tool
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Git hook that auto-generates commit messages when you type <code>git commit</code>
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Zap className="w-4 h-4" />
                  <span>Works offline</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500/5 to-purple-600/5 border-purple-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Webhook className="w-5 h-5 text-purple-500" />
                  Webhook Server
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Auto-posts descriptions when PRs are opened on GitHub or GitLab
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Github className="w-4 h-4" />
                  <Gitlab className="w-4 h-4" />
                  <span>GitHub + GitLab</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500/5 to-green-600/5 border-green-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Cpu className="w-5 h-5 text-green-500" />
                  AI Engine
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Shared core that parses diffs and generates structured descriptions
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Sparkles className="w-4 h-4" />
                  <span>GPT-4 powered</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Demo Tabs */}
          <Card className="shadow-lg overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <CardHeader className="border-b bg-gray-50/50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <CardTitle className="flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-primary-purple" />
                    How It Works
                  </CardTitle>
                  <TabsList>
                    <TabsTrigger value="cli" className="flex items-center gap-2">
                      <Terminal className="w-4 h-4" />
                      CLI
                    </TabsTrigger>
                    <TabsTrigger value="webhook" className="flex items-center gap-2">
                      <Webhook className="w-4 h-4" />
                      Webhook
                    </TabsTrigger>
                    <TabsTrigger value="output" className="flex items-center gap-2">
                      <FileCode className="w-4 h-4" />
                      Output
                    </TabsTrigger>
                  </TabsList>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <TabsContent value="cli" className="m-0">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-gray-900">Git Commit Hook</h3>
                        <p className="text-sm text-gray-500">Auto-generates commit messages</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(cliExample)}
                      >
                        {copied && activeTab === 'cli' ? (
                          <><Check className="w-4 h-4 mr-2" /> Copied</>
                        ) : (
                          <><Copy className="w-4 h-4 mr-2" /> Copy</>
                        )}
                      </Button>
                    </div>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono">
                      <code>{cliExample}</code>
                    </pre>
                    <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                      <Badge variant="secondary">Install</Badge>
                      <code className="bg-gray-100 px-2 py-1 rounded">npx pr-describe-install</code>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="webhook" className="m-0">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-gray-900">Webhook Integration</h3>
                        <p className="text-sm text-gray-500">Auto-posts on PR open/update</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(webhookExample)}
                      >
                        {copied && activeTab === 'webhook' ? (
                          <><Check className="w-4 h-4 mr-2" /> Copied</>
                        ) : (
                          <><Copy className="w-4 h-4 mr-2" /> Copy</>
                        )}
                      </Button>
                    </div>
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono">
                      <code>{webhookExample}</code>
                    </pre>
                    <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                      <Badge variant="secondary">Endpoint</Badge>
                      <code className="bg-gray-100 px-2 py-1 rounded">POST /webhook/github</code>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="output" className="m-0">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-gray-900">Generated Description</h3>
                        <p className="text-sm text-gray-500">AI analyzes diff and outputs structured markdown</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(generatedExample)}
                      >
                        {copied && activeTab === 'output' ? (
                          <><Check className="w-4 h-4 mr-2" /> Copied</>
                        ) : (
                          <><Copy className="w-4 h-4 mr-2" /> Copy</>
                        )}
                      </Button>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg overflow-x-auto">
                      <pre className="text-sm font-mono text-gray-800 whitespace-pre-wrap">
                        <code>{generatedExample}</code>
                      </pre>
                    </div>
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>

          {/* Features */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: GitBranch, title: 'Diff Parsing', desc: 'Parses unified diff format to extract changes' },
              { icon: Sparkles, title: 'Smart Prompts', desc: 'Engineered prompts for accurate descriptions' },
              { icon: Zap, title: 'Fast & Cheap', desc: 'Uses GPT-4-mini for speed and cost efficiency' },
              { icon: FileCode, title: 'Structured Output', desc: 'Consistent format: Summary, Changes, Testing' },
            ].map((feature, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="p-2 bg-primary-purple/10 rounded-lg">
                  <feature.icon className="w-5 h-5 text-primary-purple" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{feature.title}</h4>
                  <p className="text-sm text-gray-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* GitHub Link */}
          <div className="mt-12 text-center">
            <a
              href="https://github.com/pratyushchakra/pr-describer"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors"
            >
              <Github className="w-5 h-5" />
              View on GitHub
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PRDescriber;
