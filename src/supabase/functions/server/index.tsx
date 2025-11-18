import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Signup route
app.post('/make-server-f75a8938/signup', async (c) => {
  try {
    const { email, password, name, isAdmin } = await c.req.json();

    const userData: any = {
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    };

    // Add admin role if specified
    if (isAdmin) {
      userData.user_metadata.role = 'admin';
    }

    const { data, error } = await supabase.auth.admin.createUser(userData);

    if (error) {
      console.log(`Error during user signup: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// Reset password route
app.post('/make-server-f75a8938/reset-password', async (c) => {
  try {
    const { email, newPassword } = await c.req.json();

    // Find user by email
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) {
      console.log(`Error listing users for password reset: ${listError.message}`);
      return c.json({ error: listError.message }, 400);
    }

    const user = users.users.find(u => u.email === email);
    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    const { error } = await supabase.auth.admin.updateUserById(user.id, {
      password: newPassword
    });

    if (error) {
      console.log(`Error resetting password: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.log(`Reset password error: ${error}`);
    return c.json({ error: 'Failed to reset password' }, 500);
  }
});

// Get user's purchased courses
app.get('/make-server-f75a8938/my-courses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while fetching courses: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userCourses = await kv.get(`user_courses:${user.id}`);
    const courseIds = userCourses || [];

    const courses = [];
    for (const courseId of courseIds) {
      const course = await kv.get(`course:${courseId}`);
      if (course) {
        courses.push(course);
      }
    }

    return c.json({ courses });
  } catch (error) {
    console.log(`Error fetching user courses: ${error}`);
    return c.json({ error: 'Failed to fetch courses' }, 500);
  }
});

// Get course details
app.get('/make-server-f75a8938/course/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while fetching course details: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const courseId = c.req.param('id');
    const course = await kv.get(`course:${courseId}`);

    if (!course) {
      return c.json({ error: 'Course not found' }, 404);
    }

    // Get user's progress for this course
    const progress = await kv.get(`progress:${user.id}:${courseId}`) || {};

    return c.json({ course, progress });
  } catch (error) {
    console.log(`Error fetching course details: ${error}`);
    return c.json({ error: 'Failed to fetch course' }, 500);
  }
});

// Update lesson progress
app.post('/make-server-f75a8938/progress', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while updating progress: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { courseId, lessonIndex, completed } = await c.req.json();
    
    const progressKey = `progress:${user.id}:${courseId}`;
    const currentProgress = await kv.get(progressKey) || {};
    
    currentProgress[lessonIndex] = completed;
    await kv.set(progressKey, currentProgress);

    return c.json({ success: true, progress: currentProgress });
  } catch (error) {
    console.log(`Error updating progress: ${error}`);
    return c.json({ error: 'Failed to update progress' }, 500);
  }
});

// Admin: Get all courses
app.get('/make-server-f75a8938/admin/courses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while fetching admin courses: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Check if user is admin
    if (user.user_metadata?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin only' }, 403);
    }

    const allKeys = await kv.getByPrefix('course:');
    const courses = allKeys.map(item => item.value);

    return c.json({ courses });
  } catch (error) {
    console.log(`Error fetching admin courses: ${error}`);
    return c.json({ error: 'Failed to fetch courses' }, 500);
  }
});

// Admin: Create or update course
app.post('/make-server-f75a8938/admin/courses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError || user.user_metadata?.role !== 'admin') {
      console.log(`Authorization error while creating/updating course: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const course = await c.req.json();
    await kv.set(`course:${course.id}`, course);

    return c.json({ success: true, course });
  } catch (error) {
    console.log(`Error saving course: ${error}`);
    return c.json({ error: 'Failed to save course' }, 500);
  }
});

// Admin: Delete course
app.delete('/make-server-f75a8938/admin/courses/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError || user.user_metadata?.role !== 'admin') {
      console.log(`Authorization error while deleting course: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const courseId = c.req.param('id');
    await kv.del(`course:${courseId}`);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting course: ${error}`);
    return c.json({ error: 'Failed to delete course' }, 500);
  }
});

// Admin: Get all members
app.get('/make-server-f75a8938/admin/members', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError || user.user_metadata?.role !== 'admin') {
      console.log(`Authorization error while fetching members: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { users }, error } = await supabase.auth.admin.listUsers();
    if (error) {
      console.log(`Error listing users: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    const members = [];
    for (const u of users) {
      if (u.user_metadata?.role !== 'admin') {
        const userCourses = await kv.get(`user_courses:${u.id}`) || [];
        members.push({
          id: u.id,
          email: u.email,
          name: u.user_metadata?.name || 'User',
          created_at: u.created_at,
          courses: userCourses
        });
      }
    }

    return c.json({ members });
  } catch (error) {
    console.log(`Error fetching members: ${error}`);
    return c.json({ error: 'Failed to fetch members' }, 500);
  }
});

// Admin: Get all payment requests
app.get('/make-server-f75a8938/admin/payments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError || user.user_metadata?.role !== 'admin') {
      console.log(`Authorization error while fetching payments: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const allPayments = await kv.getByPrefix('payment:');
    const payments = allPayments.map(item => item.value);

    return c.json({ payments });
  } catch (error) {
    console.log(`Error fetching payments: ${error}`);
    return c.json({ error: 'Failed to fetch payments' }, 500);
  }
});

// Admin: Approve payment
app.post('/make-server-f75a8938/admin/payments/:id/approve', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError || user.user_metadata?.role !== 'admin') {
      console.log(`Authorization error while approving payment: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const paymentId = c.req.param('id');
    const payment = await kv.get(`payment:${paymentId}`);

    if (!payment) {
      return c.json({ error: 'Payment not found' }, 404);
    }

    // Update payment status
    payment.status = 'approved';
    await kv.set(`payment:${paymentId}`, payment);

    // Grant course access to user
    const userCourses = await kv.get(`user_courses:${payment.userId}`) || [];
    if (!userCourses.includes(payment.courseId)) {
      userCourses.push(payment.courseId);
      await kv.set(`user_courses:${payment.userId}`, userCourses);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error approving payment: ${error}`);
    return c.json({ error: 'Failed to approve payment' }, 500);
  }
});

// Admin: Reject payment
app.post('/make-server-f75a8938/admin/payments/:id/reject', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError || user.user_metadata?.role !== 'admin') {
      console.log(`Authorization error while rejecting payment: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const paymentId = c.req.param('id');
    const payment = await kv.get(`payment:${paymentId}`);

    if (!payment) {
      return c.json({ error: 'Payment not found' }, 404);
    }

    payment.status = 'rejected';
    await kv.set(`payment:${paymentId}`, payment);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error rejecting payment: ${error}`);
    return c.json({ error: 'Failed to reject payment' }, 500);
  }
});

// User: Submit payment proof
app.post('/make-server-f75a8938/payment-proof', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while submitting payment: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { courseId, amount, proofUrl } = await c.req.json();
    
    const course = await kv.get(`course:${courseId}`);
    if (!course) {
      return c.json({ error: 'Course not found' }, 404);
    }

    const paymentId = `payment-${user.id}-${courseId}-${Date.now()}`;
    const payment = {
      id: paymentId,
      userId: user.id,
      userName: user.user_metadata?.name || 'User',
      userEmail: user.email,
      courseId,
      courseTitle: course.title,
      amount,
      proofUrl,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    await kv.set(`payment:${paymentId}`, payment);

    return c.json({ success: true, payment });
  } catch (error) {
    console.log(`Error submitting payment proof: ${error}`);
    return c.json({ error: 'Failed to submit payment proof' }, 500);
  }
});

// User: Get all available courses (not just owned)
app.get('/make-server-f75a8938/all-courses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while fetching all courses: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const allKeys = await kv.getByPrefix('course:');
    const courses = allKeys.map(item => item.value);

    // Get user's owned courses
    const userCourses = await kv.get(`user_courses:${user.id}`) || [];

    return c.json({ courses, ownedCourseIds: userCourses });
  } catch (error) {
    console.log(`Error fetching all courses: ${error}`);
    return c.json({ error: 'Failed to fetch courses' }, 500);
  }
});

// Initialize demo courses (for testing)
app.post('/make-server-f75a8938/init-demo', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user || authError) {
      console.log(`Authorization error while initializing demo: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Create demo courses
    const demoCourses = [
      {
        id: 'course-1',
        title: 'Web Development Fundamentals',
        instructor: 'ZyfaTech Academy',
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
        lessons: [
          {
            title: 'Introduction to HTML',
            youtubeUrl: 'https://www.youtube.com/watch?v=qz0aGYrrlhU',
            description: 'Pelajari dasar-dasar HTML untuk membuat struktur website. Di video ini kita akan membahas tag-tag penting, semantic HTML, dan best practices dalam penulisan HTML.'
          },
          {
            title: 'CSS Basics',
            youtubeUrl: 'https://www.youtube.com/watch?v=1PnVor36_40',
            description: 'Memahami CSS untuk styling website. Mulai dari selector, properties, flexbox, grid, dan responsive design dengan media queries.'
          },
          {
            title: 'JavaScript Essentials',
            youtubeUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk',
            description: 'Dasar-dasar JavaScript untuk membuat website interaktif. Termasuk variables, functions, DOM manipulation, dan event handling.'
          }
        ]
      },
      {
        id: 'course-2',
        title: 'React for Beginners',
        instructor: 'ZyfaTech Academy',
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee',
        lessons: [
          {
            title: 'React Introduction',
            youtubeUrl: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM',
            description: 'Pengenalan React, library JavaScript untuk membuat user interfaces. Pelajari tentang components, props, dan JSX syntax.'
          },
          {
            title: 'React Hooks',
            youtubeUrl: 'https://www.youtube.com/watch?v=-MlNBTSg_Ww',
            description: 'Memahami React Hooks seperti useState, useEffect, dan custom hooks untuk state management yang efektif.'
          }
        ]
      },
      {
        id: 'course-3',
        title: 'Tailwind CSS Mastery',
        instructor: 'ZyfaTech Academy',
        thumbnail: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2',
        lessons: [
          {
            title: 'Tailwind Setup',
            youtubeUrl: 'https://www.youtube.com/watch?v=UBOj6rqRUME',
            description: 'Setup Tailwind CSS di project Anda. Pelajari konfigurasi, customization, dan cara menggunakan utility classes.'
          },
          {
            title: 'Building with Tailwind',
            youtubeUrl: 'https://www.youtube.com/watch?v=pfaSUYaSgRo',
            description: 'Praktik membuat komponen dengan Tailwind CSS. Dari button, card, form, hingga layout yang responsive.'
          }
        ]
      }
    ];

    // Save courses
    for (const course of demoCourses) {
      await kv.set(`course:${course.id}`, course);
    }

    // Assign all courses to user
    const courseIds = demoCourses.map(c => c.id);
    await kv.set(`user_courses:${user.id}`, courseIds);

    return c.json({ success: true, message: 'Demo courses initialized' });
  } catch (error) {
    console.log(`Error initializing demo: ${error}`);
    return c.json({ error: 'Failed to initialize demo' }, 500);
  }
});

Deno.serve(app.fetch);