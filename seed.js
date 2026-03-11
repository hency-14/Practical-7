const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const courses = [
  {
    title: 'Introduction to Computer Science',
    code: 'CS101',
    description: 'Foundational course covering algorithms, data structures, and computational thinking. Ideal for beginners in the field of computer science.',
    instructor: 'Dr. Sarah Johnson',
    credits: 4,
    maxCapacity: 40,
    schedule: 'Mon/Wed 9:00 AM - 10:30 AM'
  },
  {
    title: 'Web Development Fundamentals',
    code: 'CS201',
    description: 'Learn HTML5, CSS3, JavaScript and modern web development practices. Build responsive and interactive web applications from scratch.',
    instructor: 'Prof. Michael Chen',
    credits: 3,
    maxCapacity: 35,
    schedule: 'Tue/Thu 11:00 AM - 12:30 PM'
  },
  {
    title: 'Database Management Systems',
    code: 'CS301',
    description: 'Study relational and NoSQL databases, SQL, normalization, indexing, and transaction management for enterprise applications.',
    instructor: 'Dr. Emily Rodriguez',
    credits: 4,
    maxCapacity: 30,
    schedule: 'Mon/Wed/Fri 2:00 PM - 3:00 PM'
  },
  {
    title: 'Data Structures and Algorithms',
    code: 'CS202',
    description: 'Deep dive into arrays, linked lists, trees, graphs, sorting, searching, and algorithm analysis using Big-O notation.',
    instructor: 'Dr. James Wilson',
    credits: 4,
    maxCapacity: 35,
    schedule: 'Tue/Thu 9:00 AM - 10:30 AM'
  },
  {
    title: 'Operating Systems',
    code: 'CS302',
    description: 'Explore process management, memory allocation, file systems, scheduling algorithms, and concurrency in modern operating systems.',
    instructor: 'Prof. Lisa Park',
    credits: 3,
    maxCapacity: 30,
    schedule: 'Mon/Wed 11:00 AM - 12:30 PM'
  },
  {
    title: 'Artificial Intelligence',
    code: 'CS401',
    description: 'Introduction to AI concepts including search algorithms, machine learning basics, neural networks, and natural language processing.',
    instructor: 'Dr. Robert Thompson',
    credits: 4,
    maxCapacity: 25,
    schedule: 'Tue/Thu 2:00 PM - 3:30 PM'
  },
  {
    title: 'Computer Networks',
    code: 'CS303',
    description: 'Study network protocols (TCP/IP, HTTP), network architecture, routing, switching, and network security fundamentals.',
    instructor: 'Prof. Anna Martinez',
    credits: 3,
    maxCapacity: 35,
    schedule: 'Mon/Wed 4:00 PM - 5:30 PM'
  },
  {
    title: 'Software Engineering',
    code: 'CS304',
    description: 'Learn software development methodologies (Agile, Scrum), requirements engineering, design patterns, testing, and project management.',
    instructor: 'Dr. David Kim',
    credits: 3,
    maxCapacity: 40,
    schedule: 'Fri 10:00 AM - 1:00 PM'
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing courses
    await Course.deleteMany({});
    console.log('Cleared existing courses');

    // Insert seed data
    await Course.insertMany(courses);
    console.log(`Seeded ${courses.length} courses successfully!`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
