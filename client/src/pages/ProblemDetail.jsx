import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import CodeEditor from '../components/CodeEditor';
import { getProblemById, submitCode } from '../services/api';
import Loading from '../components/Loading';
import Alert from '../components/Alert';

const SAMPLE = {
  1: {title:'Two Sum', content:'Given an array of integers, return indices of the two numbers such that they add up to a specific target.'},
  2: {title:'Binary Tree Inorder', content:'Return the inorder traversal of a binary tree.'},
  3: {title:'Shortest Path', content:'Given weighted graph, compute shortest path between two nodes.'}
}

export default function ProblemDetail(){
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [output, setOutput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getProblemById(id)
      .then(data => {
        if (!mounted) return;
        if (data && data.title) setProblem(data);
        else setProblem(SAMPLE[id] || { title: 'Not Found', content: 'No problem with this id.' });
      })
      .catch(err => {
        if (!mounted) return;
        setError(err.message || 'Failed to load problem — using sample');
        setProblem(SAMPLE[id] || { title: 'Not Found', content: 'No problem with this id.' });
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false };
  }, [id]);

  function handleRun({ language, code }){
    setOutput(`Run requested — language: ${language}\n(placeholder output)\n\nSource:\n${code.slice(0,300)}`);
  }

  function handleSubmit({ language, code }){
    if (!problem) return;
    setSubmitting(true);
    setOutput('Submitting...');
    setSubmissionResult(null);
    submitCode(problem.id || id, language, code)
      .then(res => {
        setSubmissionResult(res);
        // display a friendly output — backend response shape may vary
        const status = res.status || res.result || 'submitted';
        const message = res.message || JSON.stringify(res);
        setOutput(`Submission ${status}\n\n${message}`);
      })
      .catch(err => {
        setOutput(err.message || JSON.stringify(err));
      })
      .finally(() => setSubmitting(false));
  }

  if (loading) return <Loading />;

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 520px',gap:20}}>
      <section>
        <h2>{problem.title}</h2>
        <p style={{color:'#cfe8ff'}}>{problem.content}</p>

        <h4>Examples</h4>
        <pre style={{background:'rgba(0,0,0,0.25)',padding:12,borderRadius:6}}>Input: nums = [2,7,11,15], target = 9
Output: [0,1]</pre>
        {error && <Alert message={error} />}
      </section>

      <aside style={{background:'#f8f7ff',padding:12,borderRadius:8,border:'1px solid rgba(168,85,247,0.15)'}}>
        <h3>Code Editor</h3>
        <CodeEditor
          initialLanguage="cpp"
          initialCode={'// Example: write your solution here\n'}
          onRun={handleRun}
          onSubmit={handleSubmit}
          submitting={submitting}
        />

        <div style={{marginTop:12}}>
          <h4>Output</h4>
          <pre style={{background:'rgba(0,0,0,0.3)',padding:12,borderRadius:6,whiteSpace:'pre-wrap'}}>{output || 'No output yet'}</pre>
          {submissionResult && (
            <div style={{marginTop:8}}>
              <strong>Submission Response:</strong>
              <pre style={{background:'rgba(0,0,0,0.2)',padding:8,borderRadius:6,whiteSpace:'pre-wrap'}}>{JSON.stringify(submissionResult, null, 2)}</pre>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
