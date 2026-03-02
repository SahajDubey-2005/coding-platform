import mysql from 'mysql2/promise';

async function resetPassword() {
  try {
    // Try to connect with empty password (most likely)
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      // Don't specify database initially
    });
    
    console.log('✓ Connected without password!');
    
    // Create database if it doesn't exist
    await conn.execute('CREATE DATABASE IF NOT EXISTS cp_platform');
    console.log('✓ Database cp_platform created/exists');
    
    // Use the database
    await conn.execute('USE cp_platform');
    
    // Create tables (basic version)
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS problems (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        difficulty ENUM('Easy','Medium','Hard'),
        time_limit INT DEFAULT 2000,
        memory_limit INT DEFAULT 256,
        tags JSON,
        accepted INT DEFAULT 0,
        submitted INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Problems table created');
    
    // Insert sample problems
    await conn.execute(`
      INSERT IGNORE INTO problems (title, description, difficulty, time_limit, memory_limit, tags) VALUES
      ('Two Sum', 'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target.', 'Easy', 2000, 256, '["array","hashmap"]'),
      ('Binary Tree Inorder', 'Given the root of a binary tree, return the inorder traversal of its nodes'' values.', 'Medium', 3000, 512, '["tree","dfs"]'),
      ('Shortest Path', 'Find the shortest path between two nodes in a graph using Dijkstra algorithm.', 'Hard', 5000, 512, '["graph","dijkstra"]'),
      ('Longest Palindromic Substring', 'Given a string s, return the longest palindromic substring in s.', 'Medium', 3000, 256, '["string","dp"]'),
      ('Merge Intervals', 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals.', 'Easy', 2000, 256, '["intervals","sorting"]')
    `);
    console.log('✓ Sample problems inserted');
    
    await conn.end();
    return true;
  } catch (err) {
    console.error('Error:', err.message);
    return false;
  }
}

resetPassword();
