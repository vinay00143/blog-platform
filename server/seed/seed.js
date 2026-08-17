require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Like = require('../models/Like');

const categories = [
  'Technology',
  'Programming',
  'Artificial Intelligence',
  'Web Development',
  'Career',
  'Cloud',
  'Cybersecurity'
];

const tags = ['JavaScript', 'React', 'Node.js', 'Machine Learning', 'AWS', 'Security', 'ResumeTips', 'Express', 'Mongoose', 'Database', 'Careers'];

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blog_platform';
    await mongoose.connect(mongoUri);
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await Like.deleteMany({});
    console.log('Cleared existing database records.');

    // 1. Create Users
    const adminUser = await User.create({
      name: 'System Admin',
      username: 'admin',
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
      bio: 'Lead Platform Administrator. Passionate about software architecture and content moderation.',
      role: 'ADMIN',
    });

    const user1 = await User.create({
      name: 'Vinay Kumar',
      username: 'vinay',
      email: 'vinay@example.com',
      password: 'User@123',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      bio: 'Full Stack Engineer. Building awesome interfaces and highly scalable backend systems.',
      role: 'USER',
    });

    const user2 = await User.create({
      name: 'Alice Johnson',
      username: 'alice',
      email: 'alice@example.com',
      password: 'User@123',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: 'UI/UX Designer turned React Developer. Focused on styling and accessibility.',
      role: 'USER',
    });

    const user3 = await User.create({
      name: 'Bob Smith',
      username: 'bob',
      email: 'bob@example.com',
      password: 'User@123',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'Cloud Architect. Specializing in AWS deployment, serverless development, and docker containers.',
      role: 'USER',
    });

    const user4 = await User.create({
      name: 'Carol White',
      username: 'carol',
      email: 'carol@example.com',
      password: 'User@123',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      bio: 'Data Scientist. Love training neural networks and playing with PyTorch.',
      role: 'USER',
    });

    console.log('Seeded users: 1 admin and 4 normal users.');

    const authors = [adminUser, user1, user2, user3, user4];

    // 2. Create Posts
    const postsData = [
      {
        title: 'Mastering React Router v6: A Comprehensive Guide',
        content: `React Router v6 is here, and it brings a ton of new features and improvements. In this post, we will explore layout routes, nested routes, navigation hooks, and how to protect route structures in your application.

### Why Nested Routing Matters
Nested routing lets you render sub-routes inside parent route components. Using the \`<Outlet />\` component from React Router, you can build dashboards and persistent user interfaces with minimal code.

\`\`\`jsx
import { Outlet } from 'react-router-dom';

function DashboardLayout() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="content">
        <Outlet />
      </div>
    </div>
  );
}
\`\`\`

### Dynamic Path Parameters
Accessing params is a breeze with the \`useParams\` hook. Let us see how:
\`\`\`jsx
const { slug } = useParams();
// Query database with slug
\`\`\`

Hope this guide clarifies your router structure! Keep coding.`,
        excerpt: 'Learn the ins and outs of React Router v6, including layout layouts, outlets, guards, and search queries.',
        category: 'Web Development',
        tags: ['React', 'JavaScript'],
        status: 'PUBLISHED',
        views: 350,
      },
      {
        title: 'An Introduction to Deep Learning with PyTorch',
        content: `PyTorch has become the go-to framework for artificial intelligence research and deep learning models. In this post, we will walk through constructing a simple fully-connected neural network to classify digits from the MNIST dataset.

### Building Your First Model
A neural network in PyTorch extends \`nn.Module\`. Let's define the structure:
\`\`\`python
import torch.nn as nn

class SimpleNet(nn.Module):
    def __init__(self):
        super(SimpleNet, self).__init__()
        self.fc1 = nn.Linear(784, 128)
        self.fc2 = nn.Linear(128, 10)
        
    def forward(self, x):
        x = torch.relu(self.fc1(x))
        return self.fc2(x)
\`\`\`

This simple layout is capable of reaching over 95% accuracy in MNIST with proper optimization!`,
        excerpt: 'Get started with neural network development using PyTorch. Build and train a simple digit classifier.',
        category: 'Artificial Intelligence',
        tags: ['Machine Learning'],
        status: 'PUBLISHED',
        views: 520,
      },
      {
        title: 'Securing Express APIs: Best Practices',
        content: `Building APIs is easy; securing them is a challenge. When exposing endpoints on the open internet, it is critical to ensure that your database and user authentication processes are robust. Let's cover key Express.js security tips.

### 1. Hide Server Fingerprints
Express adds an \`X-Powered-By\` header to responses. Turn it off:
\`\`\`javascript
app.disable('x-powered-by');
\`\`\`

### 2. Sanitize Inputs
Ensure database queries are protected against injection. Using Mongoose schemas helps enforce strict typing, but always sanitize incoming query params!`,
        excerpt: 'Secure your Node/Express REST APIs using standard guidelines, helmet configurations, and token policies.',
        category: 'Cybersecurity',
        tags: ['Node.js', 'Express', 'Security'],
        status: 'PUBLISHED',
        views: 240,
      },
      {
        title: 'AWS Serverless Architecture: Lambda & DynamoDB',
        content: `Serverless architecture has revolutionized the way we build and deploy web applications. Instead of managing servers, we simply deploy code packages that scale automatically based on user demands.

### Why AWS Lambda?
With Lambda, you pay only for compute time. When your API endpoint is hit, AWS spins up a container, executes the handler, and tears it down immediately.

Combined with DynamoDB, you get a highly scalable, zero-maintenance datastore that operates in milliseconds.`,
        excerpt: 'Explore the power of serverless systems on AWS using Lambda functions and DynamoDB databases.',
        category: 'Cloud',
        tags: ['AWS', 'Database'],
        status: 'PUBLISHED',
        views: 180,
      },
      {
        title: 'Building Interactive User Interfaces with CSS Gradients',
        content: `Visual appeal can make or break a blogging platform. Using curated color themes, hover effects, and CSS transitions allows you to wow your readers at first glance.

Let's look at how to create a sleek glassmorphic effect in vanilla CSS:
\`\`\`css
.glass-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
}
\`\`\`

This premium look feels high-end and keeps readers engaged!`,
        excerpt: 'Create modern, glassmorphic UI designs using pure CSS, linear gradients, and subtle animations.',
        category: 'Web Development',
        tags: ['React', 'JavaScript'],
        status: 'PUBLISHED',
        views: 290,
      },
      {
        title: 'Resume Tips for Software Engineers in 2026',
        content: `Landing a software engineering role requires standing out from thousands of applicants. In this career guide, we analyze how to write a resume that clears both automated parsing systems and human screeners.

### Structure Matters
- **Contact Info**: Keep it simple. LinkedIn, GitHub, Email, Portfolio link.
- **Experience**: Use the Google X-Y-Z formula. "Accomplished [X] as measured by [Y], by doing [Z]".
- **Skills**: List core languages (JavaScript, Python) and libraries (React, Express) rather than generic keywords.`,
        excerpt: 'Make your software engineering resume shine by applying standard templates and structural best practices.',
        category: 'Career',
        tags: ['ResumeTips', 'Careers'],
        status: 'PUBLISHED',
        views: 640,
      },
      {
        title: 'Understanding Database Indexes for Scale',
        content: `Slow database queries are the primary cause of app lag. Today we discuss how MongoDB/Mongoose indexes work under the hood and why single vs compound index strategies matter.

Let's say we search posts by author and category:
\`\`\`javascript
postSchema.index({ author: 1, category: 1 });
\`\`\`

This compound index ensures search queries complete in milliseconds rather than running a full collection scan!`,
        excerpt: 'Speed up your queries by understanding how database indexes function inside MongoDB.',
        category: 'Programming',
        tags: ['Mongoose', 'Database'],
        status: 'PUBLISHED',
        views: 195,
      },
      {
        title: 'The Future of AI: Generative Models & LLMs',
        content: `Generative Artificial Intelligence is transforming productivity workflows. Large Language Models (LLMs) are no longer just chatbots; they act as agentic coding assistants that pair program with developers.

In this deep dive, we explore transformer architectures, context windows, and how local models are run directly on user machines.`,
        excerpt: 'A deep dive into how modern LLMs are trained, how context windows function, and what the future holds.',
        category: 'Artificial Intelligence',
        tags: ['Machine Learning'],
        status: 'PUBLISHED',
        views: 710,
      },
      {
        title: 'Designing a Clean REST API with Node & Express',
        content: `Creating a robust API architecture is essential for modern applications. Learn how to structure controller handlers, centralize error logic, and authenticate requests using JWT tokens.

Let's examine how Express parses routes:
\`\`\`javascript
app.use('/api/posts', postRoutes);
\`\`\`

Keeping routes distinct from database models makes your code modular and readable.`,
        excerpt: 'Create a clean, standardized, and scalable REST API using Node, Express, and Mongoose.',
        category: 'Web Development',
        tags: ['Node.js', 'Express', 'Mongoose'],
        status: 'PUBLISHED',
        views: 310,
      },
      {
        title: 'A Beginners Guide to Cloud Migration',
        content: `Moving an on-premise system to the cloud can feel overwhelming. Today we analyze the 5 Rs of cloud migration: Rehost, Replatform, Refactor, Retain, and Retire.

Understanding this framework allows enterprise teams to deploy safely without breaking critical production workloads.`,
        excerpt: 'Understand cloud migration pathways, cost optimizations, and key structural patterns.',
        category: 'Cloud',
        tags: ['AWS'],
        status: 'PUBLISHED',
        views: 120,
      },
      {
        title: 'Common Cybersecurity Mistakes Developers Make',
        content: `Even senior developers sometimes overlook basic security protocols. In this article, we point out common issues like commiting environment credentials to git repositories, leaking error stack traces, and leaving database ports open.

Always use tools like dotenv to load credentials dynamically!`,
        excerpt: 'Avoid typical coding security mistakes such as hardcoded API tokens or insecure CORS policies.',
        category: 'Cybersecurity',
        tags: ['Security'],
        status: 'PUBLISHED',
        views: 405,
      },
      {
        title: 'JavaScript Async/Await: Demystifying Promises',
        content: `Async/Await simplifies writing asynchronous JavaScript. Gone are the days of callback hell and complex promise chaining.

Let's write a standard fetch function:
\`\`\`javascript
const getPost = async (id) => {
  try {
    const res = await fetch(\`/api/posts/\${id}\`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
  }
};
\`\`\`

Notice how easy it is to wrap async operations in a standard try-catch block!`,
        excerpt: 'Learn promise handling, asynchronous loops, and error catch blocks using async/await syntax.',
        category: 'Programming',
        tags: ['JavaScript'],
        status: 'PUBLISHED',
        views: 450,
      },
      {
        title: 'Drafting: Next-Gen CSS Layouts (Grid & Flexbox)',
        content: `Draft Post. This is a draft post to test user-facing authorization and filter functions. If you see this, it means you are authorized to view drafts!

CSS Grid allows you to build layout templates that align perfectly across columns and rows, providing a premium visual grid flow.`,
        excerpt: 'A draft article focusing on advanced responsive web layouts using CSS Grid.',
        category: 'Web Development',
        tags: ['React'],
        status: 'DRAFT',
        views: 5,
      },
      {
        title: 'Drafting: How to Prepare for Coding Interviews',
        content: `Another Draft Post. Preparing for technical interviews requires solving problems on data structures and algorithms. 

We will outline the major pattern paradigms: Sliding Window, Two Pointers, and BFS/DFS traversal.`,
        excerpt: 'A draft career roadmap for landing top-tier tech jobs through structured coding preparation.',
        category: 'Career',
        tags: ['Careers'],
        status: 'DRAFT',
        views: 12,
      },
      {
        title: 'Navigating Career Growth: From Junior to Senior Dev',
        content: `Transitioning to a senior software role is less about writing more lines of code and more about architecture, mentorship, and system design.

In this guide, we layout the technical and soft skill transformations required to lead engineering groups and execute successful projects.`,
        excerpt: 'A blueprint on shifting your focus from syntax optimization to system design, ownership, and mentorship.',
        category: 'Career',
        tags: ['Careers'],
        status: 'PUBLISHED',
        views: 280,
      }
    ];

    // Seed Posts
    const createdPosts = [];
    const coverImages = [
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800', // React Router
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800', // PyTorch AI
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800', // Express API
      'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800', // AWS Serverless
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800', // CSS Gradients
      'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800', // Resume Tips
      'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800', // DB Indexing
      'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800', // Generative AI
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800', // REST API Node
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800', // Cloud Migration
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800', // Security Mistakes
      'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800', // JS Async Promise
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800', // Grid Layout Draft
      'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800', // Interview Draft
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800'  // Dev Career Growth
    ];

    for (let i = 0; i < postsData.length; i++) {
      const postInfo = postsData[i];
      // Randomly assign authors
      const author = authors[i % authors.length];
      
      const post = await Post.create({
        ...postInfo,
        author: author._id,
        coverImage: coverImages[i] || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
      });
      createdPosts.push(post);
    }

    console.log(`Seeded ${createdPosts.length} blog posts.`);

    // 3. Seed Comments & Replies
    const sampleComments = [
      { content: 'This is a fantastic layout guide! Really helped me understand <Outlet /> nesting.' },
      { content: 'Very descriptive. I had trouble configuring protected sub-routes, but your structure makes perfect sense.' },
      { content: 'Does this router structure handle page query parameters inside useSearchParams hook?' },
      { content: 'PyTorch classification is indeed super powerful. Have you compared the speed to TensorFlow?' },
      { content: 'Thanks for this! Saving server fingerprint headers was something I completely forgot about.' },
      { content: 'AWS Lambda cold-starts can be slow. Do you recommend keeping functions active with warming cron scripts?' },
      { content: 'Great tips on compound indexing. My team was seeing 10s query times before implementing this compound key!' },
      { content: 'I love async await, but how do you run multiple fetch calls in parallel? Should I use Promise.all?' },
      { content: 'A very helpful guide for developers aiming for senior titles. Mentorship is often undervalued.' }
    ];

    // Seed top-level comments
    const topLevelComments = [];
    for (let i = 0; i < sampleComments.length; i++) {
      const commentInfo = sampleComments[i];
      const author = authors[(i + 1) % authors.length];
      const post = createdPosts[i % createdPosts.length];
      
      const comment = await Comment.create({
        content: commentInfo.content,
        author: author._id,
        post: post._id,
        parentId: null,
      });
      topLevelComments.push(comment);
    }
    console.log(`Seeded ${topLevelComments.length} top-level comments.`);

    // Seed Nested Replies (comments pointing to other comments as parentId)
    const replies = [
      { content: 'Yes, just import useSearchParams from react-router-dom to read query params!', parentIdx: 2, authorIdx: 1 },
      { content: 'I agree. Tensorboard integrations in PyTorch are also extremely user-friendly.', parentIdx: 3, authorIdx: 4 },
      { content: 'For Lambda warming, AWS Provisioned Concurrency is now the standard way to prevent cold starts.', parentIdx: 5, authorIdx: 0 },
      { content: 'Yes, Promise.all([promise1, promise2]) is the recommended pattern to process them concurrently!', parentIdx: 7, authorIdx: 1 },
      { content: 'Absolutely, nested routes have simplified complex layout structures significantly.', parentIdx: 0, authorIdx: 2 }
    ];

    for (let i = 0; i < replies.length; i++) {
      const replyData = replies[i];
      const parent = topLevelComments[replyData.parentIdx];
      const author = authors[replyData.authorIdx];

      await Comment.create({
        content: replyData.content,
        author: author._id,
        post: parent.post,
        parentId: parent._id,
      });
    }
    console.log(`Seeded nested replies.`);

    // 4. Seed Likes
    // Add random likes to posts
    for (let i = 0; i < createdPosts.length; i++) {
      const post = createdPosts[i];
      // Random number of likes between 1 and 4
      const likesCount = Math.floor(Math.random() * 4) + 1;
      
      for (let j = 0; j < likesCount; j++) {
        const user = authors[j % authors.length];
        
        try {
          await Like.create({
            post: post._id,
            user: user._id,
          });
        } catch (err) {
          // Unique index might throw if duplicate user likes, ignore
        }
      }

      // Sync likes count on post
      post.likes = await Like.countDocuments({ post: post._id });
      await post.save();
    }
    console.log('Seeded post likes.');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed database:', error);
    process.exit(1);
  }
};

seedData();
