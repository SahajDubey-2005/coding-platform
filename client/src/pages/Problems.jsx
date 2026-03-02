import React, { useEffect, useState } from 'react';
import ProblemCard from '../components/ProblemCard';
import { getProblems } from '../services/api';
import Loading from '../components/Loading';
import Alert from '../components/Alert';

const DUMMY = [
  {id:1,title:'Two Sum',difficulty:'Easy',tags:['array','hashmap']},
  {id:2,title:'Binary Tree Inorder',difficulty:'Medium',tags:['tree','dfs']},
  {id:3,title:'Shortest Path',difficulty:'Hard',tags:['graph','dijkstra']},
  {id:4,title:'Longest Palindromic Substring',difficulty:'Medium',tags:['string','dp']},
  {id:5,title:'Merge Intervals',difficulty:'Easy',tags:['intervals','sorting']}
];

export default function Problems(){
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getProblems()
      .then(data => {
        if (!mounted) return;
        // Expect data to be an array of problems; fallback to DUMMY if unexpected
        if (Array.isArray(data) && data.length) setProblems(data);
        else setProblems(DUMMY);
      })
      .catch(err => {
        if (!mounted) return;
        setError(err.message || 'Failed to load problems — showing sample data');
        setProblems(DUMMY);
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false };
  }, []);

  return (
    <div>
      <h2>Problems</h2>
      <p style={{color:'#666666'}}>Browse practice problems.</p>

      {loading && <Loading />}
      {error && <Alert message={error} />}

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:12,marginTop:16}}>
        {problems.map(p=> (
          <ProblemCard key={p.id} problem={p} />
        ))}
      </div>
    </div>
  );
}
