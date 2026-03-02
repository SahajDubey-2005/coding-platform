import React, { useEffect, useMemo, useState } from 'react';

const INITIAL_DC_SECONDS = 14 * 3600 + 23 * 60 + 6; // 14:23:06

function formatTime(total) {
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

const CAL_PATTERN = [
  1, 1, 1, 1, 1, 1, 1,
  1, 1, 0, 1, 1, 1, 1,
  1, 1, 1, 1, 1, 1, 1,
  1, 1, 1, 1, 1, 1, 0,
  1,
];

export default function Daily() {
  const [dcSeconds, setDcSeconds] = useState(INITIAL_DC_SECONDS);

  useEffect(() => {
    const id = setInterval(
      () => setDcSeconds((prev) => (prev > 0 ? prev - 1 : 0)),
      1000,
    );
    return () => clearInterval(id);
  }, []);

  const dcTime = formatTime(dcSeconds);

  const calendarDays = useMemo(
    () =>
      CAL_PATTERN.map((v, index) => {
        let cls = 'cal-day';
        if (index === 28) cls += ' today';
        else if (v === 1) cls += ' done';
        else cls += ' missed';
        return <div key={index} className={cls} />;
      }),
    [],
  );

  return (
    <div className="content">
      <div className="dc-header">
        <h1>🔥 Daily Challenge</h1>
        <p>Solve one problem every day and keep your streak alive</p>
      </div>

      <div className="top-row">
        <div className="dc-stat">
          <div className="num" style={{ color: '#F2540C' }}>
            18
          </div>
          <div className="label">Current Streak 🔥</div>
        </div>
        <div className="dc-stat">
          <div className="num">34</div>
          <div className="label">Longest Streak</div>
        </div>
        <div className="dc-stat">
          <div className="num">72</div>
          <div className="label">Total Completed</div>
        </div>
        <div className="dc-stat">
          <div className="num">
            94
            <span style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)' }}>%</span>
          </div>
          <div className="label">Completion Rate</div>
        </div>
      </div>

      <div className="main-grid">
        <div className="today-card">
          <div className="today-label">Today&apos;s Challenge — March 1, 2026</div>
          <div className="challenge-title">Trapping Rain Water</div>
          <div className="challenge-meta">
            <span className="diff-badge diff-hard">Hard</span>
            <div className="meta-info">
              <span>
                <svg
                  width="13"
                  height="13"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
                8,241 solved today
              </span>
              <span>
                <svg
                  width="13"
                  height="13"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                Resets in <strong style={{ color: 'rgba(255,255,255,0.7)', marginLeft: 3 }}>{dcTime}</strong>
              </span>
            </div>
          </div>
          <p className="challenge-desc">
            Given{' '}
            <code
              style={{
                background: 'rgba(155,92,255,0.15)',
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: '0.85em',
              }}
            >
              n
            </code>{' '}
            non-negative integers representing an elevation map where the width of each bar is 1,
            compute how much water it can trap after raining.
            <br />
            <br />
            For example, given{' '}
            <code
              style={{
                background: 'rgba(155,92,255,0.15)',
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: '0.85em',
              }}
            >
              height = [0,1,0,2,1,0,1,3,2,1,2,1]
            </code>
            , the output should be{' '}
            <code
              style={{
                background: 'rgba(155,92,255,0.15)',
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: '0.85em',
              }}
            >
              6
            </code>
            .
          </p>
          <div className="challenge-tags">
            <span className="ctag">Array</span>
            <span className="ctag">Two Pointers</span>
            <span className="ctag">Dynamic Programming</span>
            <span className="ctag">Stack</span>
            <span className="ctag">Monotonic Stack</span>
          </div>
          <button type="button" className="btn-solve">
            <svg
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            Solve Challenge
          </button>
          <div className="reset-timer">
            New challenge resets at midnight · <strong>{dcTime}</strong> remaining
          </div>
        </div>

        <div className="right-col">
          <div className="side-card">
            <div className="side-card-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#F2540C">
                <path d="M13.5 0.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z" />
              </svg>
              February Streak
            </div>
            <div className="calendar-grid">{calendarDays}</div>
            <div className="cal-legend">
              <div className="leg">
                <div
                  className="leg-dot"
                  style={{
                    background: 'rgba(155,92,255,0.5)',
                    border: '1px solid #9B5CFF',
                  }}
                />
                Solved
              </div>
              <div className="leg">
                <div
                  className="leg-dot"
                  style={{
                    background: 'rgba(242,84,12,0.5)',
                    border: '1px solid #F2540C',
                  }}
                />
                Today
              </div>
              <div className="leg">
                <div
                  className="leg-dot"
                  style={{
                    background: 'rgba(239,68,68,0.15)',
                    border: '1px solid rgba(239,68,68,0.3)',
                  }}
                />
                Missed
              </div>
            </div>
          </div>

          <div className="side-card">
            <div className="side-card-title">
              <svg
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
              Past Challenges
            </div>
            <div className="past-list">
              <div className="past-item">
                <div className="past-left">
                  <div className="past-icon solved">✓</div>
                  <div>
                    <div className="past-name">Valid Parentheses</div>
                    <div className="past-date">Feb 28, 2026</div>
                  </div>
                </div>
                <div className="past-diff easy">Easy</div>
              </div>
              <div className="past-item">
                <div className="past-left">
                  <div className="past-icon solved">✓</div>
                  <div>
                    <div className="past-name">LRU Cache</div>
                    <div className="past-date">Feb 27, 2026</div>
                  </div>
                </div>
                <div className="past-diff medium">Medium</div>
              </div>
              <div className="past-item">
                <div className="past-left">
                  <div className="past-icon unsolved">✗</div>
                  <div>
                    <div className="past-name">Word Ladder II</div>
                    <div className="past-date">Feb 26, 2026</div>
                  </div>
                </div>
                <div className="past-diff hard">Hard</div>
              </div>
              <div className="past-item">
                <div className="past-left">
                  <div className="past-icon solved">✓</div>
                  <div>
                    <div className="past-name">Merge K Sorted Lists</div>
                    <div className="past-date">Feb 25, 2026</div>
                  </div>
                </div>
                <div className="past-diff hard">Hard</div>
              </div>
              <div className="past-item">
                <div className="past-left">
                  <div className="past-icon solved">✓</div>
                  <div>
                    <div className="past-name">Coin Change</div>
                    <div className="past-date">Feb 24, 2026</div>
                  </div>
                </div>
                <div className="past-diff medium">Medium</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

