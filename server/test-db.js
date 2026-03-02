import mysql from 'mysql2/promise';

async function testConnection() {
  const passwords = ['', 'root', 'password', 'mysql'];
  
  for (const pwd of passwords) {
    try {
      const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: pwd,
        database: 'cp_platform',
      });
      
      const [rows] = await conn.execute('SELECT 1');
      console.log(`✓ Connection successful with password: "${pwd}"`);
      
      // Create sample problems
      await conn.execute(`
        INSERT IGNORE INTO problems (title, description, difficulty, time_limit, memory_limit, tags) VALUES
        ('Two Sum', 'Find two numbers that add up to target', 'Easy', 2000, 256, '["array","hashmap"]'),
        ('Binary Tree Inorder', 'Traverse binary tree in order', 'Medium', 3000, 512, '["tree","dfs"]'),
        ('Shortest Path', 'Find shortest path in graph', 'Hard', 5000, 512, '["graph","dijkstra"]'),
        ('Longest Palindromic', 'Find longest palindromic substring', 'Medium', 3000, 256, '["string","dp"]'),
        ('Merge Intervals', 'Merge overlapping intervals', 'Easy', 2000, 256, '["intervals","sorting"]')
      `);
      console.log('✓ Sample problems inserted');
      
      await conn.end();
      return pwd;
    } catch (err) {
      console.log(`✗ Failed with password: "${pwd}" - ${err.message.split('\n')[0]}`);
    }
  }
  
  console.log('\nNone of the default passwords worked!');
}

testConnection();
