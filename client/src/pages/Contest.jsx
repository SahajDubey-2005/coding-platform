import React, { useEffect, useState } from 'react';

const INITIAL_LIVE_SECONDS = 84 * 60 + 38; // 01:24:38

function formatHms(total) {
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function Contest() {
  const [liveSeconds, setLiveSeconds] = useState(INITIAL_LIVE_SECONDS);
  const [filterTab, setFilterTab] = useState('All');

  useEffect(() => {
    const id = setInterval(
      () => setLiveSeconds((prev) => (prev > 0 ? prev - 1 : 0)),
      1000,
    );
    return () => clearInterval(id);
  }, []);

  const liveTimer = formatHms(liveSeconds);

  return (
    <div className="content">
      <div className="page-header">
        <h1>
          <span className="icon">⚔</span> Contest
        </h1>
        <p>Compete in timed coding contests and climb the rankings</p>
      </div>

      <div className="contest-stat-cards">
        <div className="csc">
          <div className="num">24</div>
          <div className="label">Contests Participated</div>
        </div>
        <div className="csc">
          <div className="num">8</div>
          <div className="label">Contests Won</div>
        </div>
        <div className="csc">
          <div className="num">#42</div>
          <div className="label">Best Rank</div>
        </div>
      </div>

      <div className="filter-row">
        <div className="filter-tabs">
          {['All', 'Live', 'Upcoming', 'Ended'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`ftab${filterTab === tab ? ' active' : ''}`}
              onClick={() => setFilterTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="contests">
        <div className="contest-card">
          <div className="contest-left">
            <div className="contest-top">
              <div className="status-dot live" />
              <div className="contest-name">Weekly Round #58</div>
            </div>
            <div className="contest-meta">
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
                90 mins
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
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
                1,284 participants
              </span>
              <span>4 problems</span>
            </div>
            <div className="contest-tags">
              <span className="tag tag-easy">Easy</span>
              <span className="tag tag-medium">Medium</span>
              <span className="tag tag-hard">Hard</span>
            </div>
          </div>
          <div className="contest-right">
            <span className="status-badge badge-live">● Live</span>
            <div className="countdown">
              Ends in <strong>{liveTimer}</strong>
            </div>
            <button type="button" className="btn-join active-btn">
              Join Now
            </button>
          </div>
        </div>

        <div className="contest-card">
          <div className="contest-left">
            <div className="contest-top">
              <div className="status-dot upcoming" />
              <div className="contest-name">Biweekly Contest #31</div>
            </div>
            <div className="contest-meta">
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
                120 mins
              </span>
              <span>892 registered</span>
              <span>5 problems</span>
            </div>
            <div className="contest-tags">
              <span className="tag tag-mixed">Mixed</span>
            </div>
          </div>
          <div className="contest-right">
            <span className="status-badge badge-upcoming">Upcoming</span>
            <div className="countdown">
              Starts in <strong>2d 14h 30m</strong>
            </div>
            <button type="button" className="btn-join register-btn">
              Register
            </button>
          </div>
        </div>

        <div className="contest-card">
          <div className="contest-left">
            <div className="contest-top">
              <div className="status-dot upcoming" />
              <div className="contest-name">Monthly Grand Challenge</div>
            </div>
            <div className="contest-meta">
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
                180 mins
              </span>
              <span>2,541 registered</span>
              <span>6 problems</span>
            </div>
            <div className="contest-tags">
              <span className="tag tag-hard">Hard</span>
              <span className="tag tag-medium">Medium</span>
            </div>
          </div>
          <div className="contest-right">
            <span className="status-badge badge-upcoming">Upcoming</span>
            <div className="countdown">
              Starts in <strong>5d 08h 00m</strong>
            </div>
            <button type="button" className="btn-join register-btn">
              Register
            </button>
          </div>
        </div>

        <div className="contest-card">
          <div className="contest-left">
            <div className="contest-top">
              <div className="status-dot ended" />
              <div className="contest-name">Weekly Round #57</div>
            </div>
            <div className="contest-meta">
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
                90 mins
              </span>
              <span>1,109 participants</span>
              <span>Rank: #86</span>
            </div>
            <div className="contest-tags">
              <span className="tag tag-mixed">Mixed</span>
            </div>
          </div>
          <div className="contest-right">
            <span className="status-badge badge-ended">Ended</span>
            <div className="countdown">
              Ended <strong>2 days ago</strong>
            </div>
            <button type="button" className="btn-join view-btn">
              View Results
            </button>
          </div>
        </div>

        <div className="contest-card">
          <div className="contest-left">
            <div className="contest-top">
              <div className="status-dot ended" />
              <div className="contest-name">Biweekly Contest #30</div>
            </div>
            <div className="contest-meta">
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
                120 mins
              </span>
              <span>978 participants</span>
              <span>Rank: #42</span>
            </div>
            <div className="contest-tags">
              <span className="tag tag-easy">Easy</span>
              <span className="tag tag-medium">Medium</span>
            </div>
          </div>
          <div className="contest-right">
            <span className="status-badge badge-ended">Ended</span>
            <div className="countdown">
              Ended <strong>9 days ago</strong>
            </div>
            <button type="button" className="btn-join view-btn">
              View Results
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

