import React, { useState } from 'react';

/**
 * TeamContests - Create and manage teams for contests
 */
export default function TeamContests() {
  const [view, setView] = useState('lobby'); // 'lobby', 'create', 'leaderboard'
  const [teams, setTeams] = useState([
    { id: 1, name: 'Alpha Squad', members: 3, score: 1540, rank: 1 },
    { id: 2, name: 'Beta Coders', members: 4, score: 1480, rank: 2 }
  ]);
  const [teamName, setTeamName] = useState('');
  const [teamMembers, setTeamMembers] = useState('');

  function handleCreateTeam() {
    if (!teamName.trim()) return;
    const newTeam = {
      id: teams.length + 1,
      name: teamName,
      members: 1,
      score: 0,
      rank: teams.length + 1
    };
    setTeams([...teams, newTeam]);
    setTeamName('');
    setView('lobby');
  }

  return (
    <div style={containerStyle}>
      <h2>Team Contests</h2>

      {/* View Tabs */}
      <div style={tabsStyle}>
        <button
          onClick={() => setView('lobby')}
          style={{...tabBtnStyle, borderBottom: view === 'lobby' ? '2px solid #a855f7' : 'none'}}
        >
          Teams
        </button>
        <button
          onClick={() => setView('create')}
          style={{...tabBtnStyle, borderBottom: view === 'create' ? '2px solid #a855f7' : 'none'}}
        >
          Create Team
        </button>
        <button
          onClick={() => setView('leaderboard')}
          style={{...tabBtnStyle, borderBottom: view === 'leaderboard' ? '2px solid #a855f7' : 'none'}}
        >
          Leaderboard
        </button>
      </div>

      {/* Teams Lobby */}
      {view === 'lobby' && (
        <div style={{marginTop:16}}>
          <div style={gridStyle}>
            {teams.map(team => (
              <TeamCard key={team.id} team={team} />
            ))}
          </div>
        </div>
      )}

      {/* Create Team */}
      {view === 'create' && (
        <div style={formContainerStyle}>
          <h3>Create New Team</h3>
          <input
            type="text"
            placeholder="Team Name"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            style={inputStyle}
          />
          <button onClick={handleCreateTeam} style={primaryBtnStyle}>
            Create Team
          </button>
        </div>
      )}

      {/* Leaderboard */}
      {view === 'leaderboard' && (
        <div style={{marginTop:16}}>
          <table style={tableStyle}>
            <thead>
              <tr style={{borderBottom:'1px solid rgba(168,85,247,0.2)'}}>
                <th style={thStyle}>Rank</th>
                <th style={thStyle}>Team</th>
                <th style={thStyle}>Members</th>
                <th style={thStyle}>Score</th>
              </tr>
            </thead>
            <tbody>
              {teams.map(team => (
                <tr key={team.id} style={{borderBottom:'1px solid rgba(168,85,247,0.1)'}}>
                  <td style={tdStyle}>#{team.rank}</td>
                  <td style={tdStyle}><strong>{team.name}</strong></td>
                  <td style={tdStyle}>{team.members}</td>
                  <td style={{...tdStyle,color:'#a855f7',fontWeight:600}}>{team.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TeamCard({ team }) {
  return (
    <div style={cardStyle}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'start',marginBottom:12}}>
        <h4>{team.name}</h4>
        <span style={badgeStyle}>#{team.rank}</span>
      </div>
      <p style={{fontSize:12,color:'#666666'}}>Members: {team.members}</p>
      <p style={{fontSize:14,fontWeight:600,color:'#a855f7',marginTop:8}}>Score: {team.score}</p>
      <button style={joinBtnStyle}>Join Team</button>
    </div>
  );
}

const containerStyle = {
  background: '#f8f7ff',
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 8,
  padding: 20
};

const tabsStyle = {
  display: 'flex',
  gap: 16,
  borderBottom: '1px solid rgba(168,85,247,0.1)',
  marginTop: 16
};

const tabBtnStyle = {
  background: 'transparent',
  border: 'none',
  padding: '10px 0',
  color: '#666666',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
  gap: 16
};

const cardStyle = {
  background: '#fff',
  border: '1px solid rgba(168,85,247,0.1)',
  borderRadius: 8,
  padding: 16
};

const badgeStyle = {
  background: '#a855f7',
  color: '#fff',
  padding: '4px 8px',
  borderRadius: 6,
  fontSize: 12,
  fontWeight: 600
};

const joinBtnStyle = {
  width: '100%',
  marginTop: 12,
  padding: '8px',
  background: 'transparent',
  border: '1px solid rgba(168,85,247,0.3)',
  color: '#a855f7',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 12
};

const formContainerStyle = {
  background: '#fff',
  border: '1px solid rgba(168,85,247,0.1)',
  borderRadius: 8,
  padding: 20,
  marginTop: 16,
  maxWidth: 400
};

const inputStyle = {
  width: '100%',
  padding: '10px',
  marginBottom: 12,
  border: '1px solid rgba(168,85,247,0.2)',
  borderRadius: 6,
  background: '#fff',
  color: '#1a1a1a'
};

const primaryBtnStyle = {
  width: '100%',
  padding: '10px',
  background: '#a855f7',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontWeight: 600
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse'
};

const thStyle = {
  textAlign: 'left',
  padding: '12px',
  fontWeight: 600,
  color: '#1a1a1a'
};

const tdStyle = {
  padding: '12px',
  fontSize: 14,
  color: '#666666'
};
