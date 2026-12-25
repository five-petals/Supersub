(function () {
  const { clubs: INITIAL_CLUBS, players: INITIAL_PLAYERS } = window.TOUCHLINE_DATA;

  const state = {
    tab: "vacancies", // 'vacancies' | 'players' | 'clubs' | 'profile'
    clubs: [...INITIAL_CLUBS],
    players: [...INITIAL_PLAYERS],
    currentUser: {
      name: "Muhammed Colley",
      role: "PLAYER",
      linkedPlayerId: "muhammed-colley"
    },
    filters: {
      vacQuery: "",
      vacPos: "ALL",
      vacAge: "ALL",
      vacDay: "ALL",
      plyQuery: "",
      plyPos: "ALL",
      plyAge: "ALL",
      plyFoot: "ALL",
      plyVerified: false
    }
  };

  const viewContainer = document.getElementById("viewContainer");
  const heroSection = document.getElementById("heroSection");
  const sheetBackdrop = document.getElementById("sheetBackdrop");
  const sheetPanel = document.getElementById("sheetPanel");
  const toastEl = document.getElementById("toast");

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.add("hidden"), 2800);
  }

  function closeSheet() {
    sheetBackdrop.classList.add("hidden");
    sheetPanel.innerHTML = "";
  }

  function openSheet(html) {
    sheetPanel.innerHTML = `<div class="sheet-handle"></div>${html}`;
    sheetBackdrop.classList.remove("hidden");
  }

  sheetBackdrop.addEventListener("click", (e) => {
    if (e.target === sheetBackdrop) closeSheet();
  });

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    heroSection.classList.toggle("hidden", tab === "profile");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("brandBtn").addEventListener("click", () => switchTab("vacancies"));
  document.getElementById("openPostBtn").addEventListener("click", openPostVacancySheet);
  document.getElementById("openRoleBtn").addEventListener("click", openRoleSheet);

  /* ---------------- RENDER VIEWS ---------------- */
  function render() {
    if (state.tab === "vacancies") renderVacancies();
    else if (state.tab === "players") renderPlayers();
    else if (state.tab === "clubs") renderClubs();
    else if (state.tab === "profile") renderMyProfile();
  }

  function renderVacancies() {
    const f = state.filters;
    const filtered = state.clubs.filter((c) => {
      const q = f.vacQuery.toLowerCase();
      const matchQ = !q || c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || c.division.toLowerCase().includes(q);
      const matchPos = f.vacPos === "ALL" || c.vacancies.some((v) => v.pos === f.vacPos);
      const matchAge = f.vacAge === "ALL" || c.ageBand.includes(f.vacAge);
      const matchDay = f.vacDay === "ALL" || c.matchday === f.vacDay;
      return matchQ && matchPos && matchAge && matchDay;
    });

    const positions = ["ALL", "GK", "CB", "LB", "CM", "CAM", "RW", "ST"];

    viewContainer.innerHTML = `
      <div class="search-bar-wrap">
        <input class="input-field" id="vacQueryInput" type="search" placeholder="Search club, division, or postcode (e.g. NE15, Alliance)..." value="${esc(f.vacQuery)}" />
        <div class="filter-selects">
          <select class="select-field" id="vacAgeSelect">
            <option value="ALL" ${f.vacAge === "ALL" ? "selected" : ""}>All Ages</option>
            <option value="Adult" ${f.vacAge === "Adult" ? "selected" : ""}>Adult (18+)</option>
            <option value="U21" ${f.vacAge === "U21" ? "selected" : ""}>U21 / Dev</option>
            <option value="U15" ${f.vacAge === "U15" ? "selected" : ""}>U15 Youth</option>
          </select>
          <select class="select-field" id="vacDaySelect">
            <option value="ALL" ${f.vacDay === "ALL" ? "selected" : ""}>Any Matchday</option>
            <option value="Saturday PM" ${f.vacDay === "Saturday PM" ? "selected" : ""}>Saturday PM</option>
            <option value="Saturday AM" ${f.vacDay === "Saturday AM" ? "selected" : ""}>Saturday AM</option>
          </select>
        </div>
        <div class="chips-scroll">
          ${positions.map((p) => `<button class="chip ${f.vacPos === p ? "active" : ""}" data-vac-pos="${p}">${p === "ALL" ? "All Positions" : p}</button>`).join("")}
        </div>
      </div>

      <div class="cards-grid">
        ${filtered.length === 0 ? `<div class="card"><p class="card-sub">No clubs match your current filters.</p></div>` : filtered.map((c) => `
          <article class="card">
            <div class="card-top">
              <div class="identity">
                <img class="club-logo" src="${esc(c.logo)}" onerror="this.src='./images/default-crest.svg'" alt="${esc(c.name)} crest" />
                <div>
                  <h2 class="card-title">${esc(c.name)}</h2>
                  <p class="card-sub">${esc(c.division)}</p>
                </div>
              </div>
              ${c.verified ? `<span class="badge badge-verified">✓ Verified</span>` : ""}
            </div>

            <div class="badge-row">
              ${c.vacancies.map((v) => `<span class="badge ${v.priority === "Priority" ? "badge-urgent" : "badge-blue"}">${esc(v.pos)} · ${esc(v.priority)}</span>`).join("")}
            </div>

            <p class="card-desc">${esc(c.summary)}</p>

            <div class="meta-box">
              <div><div class="meta-lbl">Location</div><div class="meta-val">${esc(c.location)}</div></div>
              <div><div class="meta-lbl">Pitch & Day</div><div class="meta-val">${esc(c.pitch)} · ${esc(c.matchday)}</div></div>
              <div><div class="meta-lbl">Training</div><div class="meta-val">${esc(c.training)}</div></div>
              <div><div class="meta-lbl">Age Band</div><div class="meta-val">${esc(c.ageBand)}</div></div>
            </div>

            <div class="card-actions">
              <button class="btn-secondary" data-club-detail="${esc(c.id)}">Club Stats</button>
              <button class="btn-primary" data-club-apply="${esc(c.id)}">Apply Now</button>
            </div>
          </article>
        `).join("")}
      </div>
    `;

    document.getElementById("vacQueryInput").addEventListener("input", (e) => {
      state.filters.vacQuery = e.target.value;
      renderVacancies();
      const inp = document.getElementById("vacQueryInput");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });
    document.getElementById("vacAgeSelect").addEventListener("change", (e) => { state.filters.vacAge = e.target.value; renderVacancies(); });
    document.getElementById("vacDaySelect").addEventListener("change", (e) => { state.filters.vacDay = e.target.value; renderVacancies(); });
    viewContainer.querySelectorAll("[data-vac-pos]").forEach((b) => b.addEventListener("click", () => { state.filters.vacPos = b.dataset.vacPos; renderVacancies(); }));
    viewContainer.querySelectorAll("[data-club-detail]").forEach((b) => b.addEventListener("click", () => openClubSheet(b.dataset.clubDetail)));
    viewContainer.querySelectorAll("[data-club-apply]").forEach((b) => b.addEventListener("click", () => {
      const club = state.clubs.find((x) => x.id === b.dataset.clubApply);
      showToast(`Applied to ${club.name} as ${state.currentUser.name}`);
    }));
  }

  function renderPlayers() {
    const f = state.filters;
    const filtered = state.players.filter((p) => {
      const q = f.plyQuery.toLowerCase();
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q) || p.highestDivision.toLowerCase().includes(q);
      const matchPos = f.plyPos === "ALL" || p.position === f.plyPos;
      const matchAge = f.plyAge === "ALL" || p.ageBand === f.plyAge;
      const matchFoot = f.plyFoot === "ALL" || p.foot === f.plyFoot;
      const matchVer = !f.plyVerified || p.verified;
      return matchQ && matchPos && matchAge && matchFoot && matchVer;
    });

    const positions = ["ALL", "CB", "CM", "CAM", "ST"];

    viewContainer.innerHTML = `
      <div class="search-bar-wrap">
        <input class="input-field" id="plyQueryInput" type="search" placeholder="Search player, area, or previous division (e.g. Cramlington)..." value="${esc(f.plyQuery)}" />
        <div class="filter-selects">
          <select class="select-field" id="plyAgeSelect">
            <option value="ALL" ${f.plyAge === "ALL" ? "selected" : ""}>All Age Bands</option>
            <option value="Adult (18+)" ${f.plyAge === "Adult (18+)" ? "selected" : ""}>Adult (18+)</option>
            <option value="U21" ${f.plyAge === "U21" ? "selected" : ""}>U21</option>
            <option value="U15" ${f.plyAge === "U15" ? "selected" : ""}>U15 (Parent Managed)</option>
            <option value="Over 40s" ${f.plyAge === "Over 40s" ? "selected" : ""}>Over 40s</option>
          </select>
          <select class="select-field" id="plyFootSelect">
            <option value="ALL" ${f.plyFoot === "ALL" ? "selected" : ""}>Preferred Foot</option>
            <option value="Right" ${f.plyFoot === "Right" ? "selected" : ""}>Right</option>
            <option value="Left" ${f.plyFoot === "Left" ? "selected" : ""}>Left</option>
            <option value="Both" ${f.plyFoot === "Both" ? "selected" : ""}>Both</option>
          </select>
        </div>
        <div class="chips-scroll">
          ${positions.map((p) => `<button class="chip ${f.plyPos === p ? "active" : ""}" data-ply-pos="${p}">${p === "ALL" ? "All Positions" : p}</button>`).join("")}
          <button class="chip ${f.plyVerified ? "active" : ""}" id="plyVerToggle">✓ Verified Only</button>
        </div>
      </div>

      <div class="cards-grid">
        ${filtered.map((p) => {
          const apps = p.career.reduce((s, x) => s + x.matches, 0);
          const goals = p.career.reduce((s, x) => s + x.goals, 0);
          return `
            <article class="card">
              <div class="card-top">
                <div class="identity">
                  <div class="shirt-tile">#${p.number}</div>
                  <div>
                    <h2 class="card-title">${esc(p.name)}</h2>
                    <p class="card-sub">${esc(p.position)} · ${esc(p.currentClub)}</p>
                  </div>
                </div>
                ${p.verified ? `<span class="badge badge-verified">✓ Verified</span>` : `<span class="badge">Self-Reported</span>`}
              </div>

              <div class="badge-row">
                <span class="badge badge-blue">${esc(p.availability)}</span>
                <span class="badge">${esc(p.ageBand)}</span>
                <span class="badge">${esc(p.foot)} Foot</span>
              </div>

              <p class="card-desc">${esc(p.bio)}</p>

              <div class="meta-box">
                <div><div class="meta-lbl">Location</div><div class="meta-val">${esc(p.location)}</div></div>
                <div><div class="meta-lbl">Highest Division</div><div class="meta-val">${esc(p.highestDivision)}</div></div>
                <div><div class="meta-lbl">Logged Apps</div><div class="meta-val">${apps} Matches</div></div>
                <div><div class="meta-lbl">Goals</div><div class="meta-val">${goals} Goals</div></div>
              </div>

              <div class="card-actions">
                <button class="btn-secondary" data-ply-detail="${esc(p.id)}">Career & Stats</button>
                <button class="btn-primary" data-ply-invite="${esc(p.id)}">Invite to Trial</button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("plyQueryInput").addEventListener("input", (e) => {
      state.filters.plyQuery = e.target.value;
      renderPlayers();
      const inp = document.getElementById("plyQueryInput");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    });
    document.getElementById("plyAgeSelect").addEventListener("change", (e) => { state.filters.plyAge = e.target.value; renderPlayers(); });
    document.getElementById("plyFootSelect").addEventListener("change", (e) => { state.filters.plyFoot = e.target.value; renderPlayers(); });
    document.getElementById("plyVerToggle").addEventListener("click", () => { state.filters.plyVerified = !state.filters.plyVerified; renderPlayers(); });
    viewContainer.querySelectorAll("[data-ply-pos]").forEach((b) => b.addEventListener("click", () => { state.filters.plyPos = b.dataset.plyPos; renderPlayers(); }));
    viewContainer.querySelectorAll("[data-ply-detail]").forEach((b) => b.addEventListener("click", () => openPlayerSheet(b.dataset.plyDetail)));
    viewContainer.querySelectorAll("[data-ply-invite]").forEach((b) => b.addEventListener("click", () => {
      const ply = state.players.find((x) => x.id === b.dataset.plyInvite);
      showToast(`Trial invite sent to ${ply.name}`);
    }));
  }

  function renderClubs() {
    viewContainer.innerHTML = `
      <div class="cards-grid">
        ${state.clubs.map((c) => `
          <article class="card">
            <div class="card-top">
              <div class="identity">
                <img class="club-logo" src="${esc(c.logo)}" onerror="this.src='./images/default-crest.svg'" alt="${esc(c.name)} crest" />
                <div>
                  <h2 class="card-title">${esc(c.name)}</h2>
                  <p class="card-sub">${esc(c.division)}</p>
                </div>
              </div>
              <button class="btn-secondary" data-club-detail="${esc(c.id)}">Open</button>
            </div>

            <div class="perf-card">
              <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted)">
                <span>Season Performance</span>
                <strong style="color:#fff">${c.performance.matches} Matches</strong>
              </div>
              <div class="perf-row">
                <span>Wins</span><strong>${c.performance.wins}</strong>
                <div class="perf-track"><div class="perf-fill" style="width:${(c.performance.wins / c.performance.matches) * 100}%;background:var(--accent-green)"></div></div>
              </div>
              <div class="perf-row">
                <span>Draws</span><strong>${c.performance.draws}</strong>
                <div class="perf-track"><div class="perf-fill" style="width:${(c.performance.draws / c.performance.matches) * 100}%;background:#777"></div></div>
              </div>
              <div class="perf-row">
                <span>Losses</span><strong>${c.performance.losses}</strong>
                <div class="perf-track"><div class="perf-fill" style="width:${(c.performance.losses / c.performance.matches) * 100}%;background:var(--destructive)"></div></div>
              </div>
            </div>

            <div class="form-strip">
              ${c.form.map((m) => `
                <div class="form-item">
                  <span class="dot" style="background:${m.res === "W" ? "var(--accent-green)" : m.res === "D" ? "#777" : "var(--destructive)"}"></span>
                  <span style="font-size:10px;color:var(--ink-3)">${esc(m.opp)}</span>
                  <strong>${esc(m.score)}</strong>
                </div>
              `).join("")}
            </div>
          </article>
        `).join("")}
      </div>
    `;

    viewContainer.querySelectorAll("[data-club-detail]").forEach((b) => b.addEventListener("click", () => openClubSheet(b.dataset.clubDetail)));
  }

  function renderMyProfile() {
    const me = state.players.find((p) => p.id === state.currentUser.linkedPlayerId) || state.players[0];
    viewContainer.innerHTML = `
      <div class="card" style="max-width:620px;margin:0 auto;">
        <div class="card-top">
          <div class="identity">
            <div class="shirt-tile" style="width:58px;height:58px;font-size:20px">#${me.number}</div>
            <div>
              <h2 class="card-title" style="font-size:22px">${esc(state.currentUser.name)}</h2>
              <p class="card-sub">${esc(state.currentUser.role)} · ${esc(me.position)} · ${esc(me.location)}</p>
            </div>
          </div>
          ${me.verified ? `<span class="badge badge-verified">✓ Verified</span>` : ""}
        </div>

        <div class="badge-row">
          <span class="badge badge-blue">${esc(me.availability)}</span>
          <span class="badge">${esc(me.foot)} Foot</span>
          <span class="badge">${esc(me.ageBand)}</span>
        </div>

        <p class="card-desc">${esc(me.bio)}</p>

        <div>
          <div class="timeline-head">
            <div>Career Timeline</div>
            <div class="stat-cell">M</div>
            <div class="stat-cell">G</div>
            <div class="stat-cell">A</div>
          </div>
          ${me.career.map((c) => `
            <div class="timeline-row">
              <div>
                <div style="font-weight:600">${esc(c.club)}</div>
                <div class="card-sub">${esc(c.season)} · ${esc(c.division)}</div>
              </div>
              <div class="stat-cell">${c.matches}</div>
              <div class="stat-cell">${c.goals}</div>
              <div class="stat-cell">${c.assists}</div>
            </div>
          `).join("")}
        </div>

        <button class="btn-secondary btn-full" id="switchDemoRoleBtn">Switch Demo Account Role</button>
      </div>
    `;
    document.getElementById("switchDemoRoleBtn").addEventListener("click", openRoleSheet);
  }

  /* ---------------- BOTTOM SHEETS ---------------- */
  function openPlayerSheet(playerId) {
    const p = state.players.find((x) => x.id === playerId);
    if (!p) return;

    openSheet(`
      <div class="card-top">
        <div class="identity">
          <div class="shirt-tile" style="width:54px;height:54px;font-size:18px">#${p.number}</div>
          <div>
            <h2 class="card-title" style="font-size:20px">${esc(p.name)}</h2>
            <p class="card-sub">${esc(p.roleLabel)} · ${esc(p.location)}</p>
          </div>
        </div>
        <button class="btn-secondary" id="closeSheetBtn">Close</button>
      </div>

      <div class="badge-row">
        ${p.verified ? `<span class="badge badge-verified">✓ League Verified</span>` : `<span class="badge">Self-Reported</span>`}
        <span class="badge badge-blue">${esc(p.availability)}</span>
        <span class="badge">${esc(p.foot)} Foot</span>
      </div>

      <div class="timeline-head">
        <div>Club & Division</div>
        <div class="stat-cell">M</div>
        <div class="stat-cell">G</div>
        <div class="stat-cell">A</div>
      </div>
      <div>
        ${p.career.map((c) => `
          <div class="timeline-row">
            <div>
              <div style="font-weight:600">${esc(c.club)}</div>
              <div class="card-sub">${esc(c.season)} · ${esc(c.division)}</div>
            </div>
            <div class="stat-cell">${c.matches}</div>
            <div class="stat-cell">${c.goals}</div>
            <div class="stat-cell">${c.assists}</div>
          </div>
        `).join("")}
      </div>

      <button class="btn-primary btn-full" id="sheetInviteBtn">Send Trial Invite</button>
    `);

    document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
    document.getElementById("sheetInviteBtn").addEventListener("click", () => {
      closeSheet();
      showToast(`Trial invite sent to ${p.name}`);
    });
  }

  function openClubSheet(clubId) {
    const c = state.clubs.find((x) => x.id === clubId);
    if (!c) return;

    openSheet(`
      <div class="card-top">
        <div class="identity">
          <img class="club-logo" src="${esc(c.logo)}" onerror="this.src='./images/default-crest.svg'" alt="${esc(c.name)} crest" />
          <div>
            <h2 class="card-title" style="font-size:20px">${esc(c.name)}</h2>
            <p class="card-sub">${esc(c.division)}</p>
          </div>
        </div>
        <button class="btn-secondary" id="closeSheetBtn">Close</button>
      </div>

      <div class="meta-box">
        <div><div class="meta-lbl">Ground / Pitch</div><div class="meta-val">${esc(c.pitch)}</div></div>
        <div><div class="meta-lbl">Matchday</div><div class="meta-val">${esc(c.matchday)}</div></div>
        <div><div class="meta-lbl">Training</div><div class="meta-val">${esc(c.training)}</div></div>
        <div><div class="meta-lbl">Location</div><div class="meta-val">${esc(c.location)}</div></div>
      </div>

      <div style="font-weight:600;font-size:13px">Open Squad Vacancies</div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${c.vacancies.map((v) => `
          <div class="role-card">
            <div>
              <div style="font-weight:600">${esc(v.pos)} · ${esc(v.priority)}</div>
              <div class="card-sub">${esc(v.note)}</div>
            </div>
            <button class="btn-primary apply-role-btn">Apply</button>
          </div>
        `).join("")}
      </div>

      <div style="font-weight:600;font-size:13px">Form Guide (Last 5)</div>
      <div class="form-strip">
        ${c.form.map((m) => `
          <div class="form-item">
            <span class="dot" style="background:${m.res === "W" ? "var(--accent-green)" : m.res === "D" ? "#777" : "var(--destructive)"}"></span>
            <span style="font-size:10px;color:var(--ink-3)">${esc(m.opp)}</span>
            <strong>${esc(m.score)}</strong>
          </div>
        `).join("")}
      </div>
    `);

    document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
    sheetPanel.querySelectorAll(".apply-role-btn").forEach((b) => b.addEventListener("click", () => {
      closeSheet();
      showToast(`Applied to ${c.name} (${c.contact})`);
    }));
  }

  function openRoleSheet() {
    let selected = state.currentUser.role;
    openSheet(`
      <div class="card-top">
        <div>
          <h2 class="card-title" style="font-size:20px">Your next step in football.</h2>
          <p class="card-sub">Switch demo persona to preview onboarding.</p>
        </div>
        <button class="btn-secondary" id="closeSheetBtn">Close</button>
      </div>

      <div id="roleChoices" style="display:flex;flex-direction:column;gap:8px">
        ${[
          { id: "PLAYER", title: "PLAYER", desc: "Build verified career timeline & apply to clubs" },
          { id: "COACH", title: "MANAGER / COACH", desc: "Scout players & post structured vacancies" },
          { id: "PARENT", title: "PARENT / GUARDIAN", desc: "Manage U15/U18 youth player profiles safely" },
          { id: "TEAM", title: "CLUB / TEAM", desc: "Claim club stats, form guide & squad vacancies" }
        ].map((r) => `
          <button type="button" class="role-card ${selected === r.id ? "selected" : ""}" data-role="${r.id}">
            <div>
              <div style="font-weight:600;font-size:13px">${r.title}</div>
              <div class="card-sub">${r.desc}</div>
            </div>
            <span style="font-weight:700;color:${selected === r.id ? "var(--accent-green)" : "var(--ink-3)"}">${selected === r.id ? "✓" : "○"}</span>
          </button>
        `).join("")}
      </div>

      <input class="input-field" id="roleNameInput" placeholder="Your name (optional)" value="${esc(state.currentUser.name)}" />
      <button class="btn-primary btn-full" id="saveRoleBtn">Continue</button>
    `);

    document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
    sheetPanel.querySelectorAll("[data-role]").forEach((b) => b.addEventListener("click", () => {
      selected = b.dataset.role;
      sheetPanel.querySelectorAll("[data-role]").forEach((x) => {
        const isSel = x.dataset.role === selected;
        x.classList.toggle("selected", isSel);
        x.querySelector("span").textContent = isSel ? "✓" : "○";
        x.querySelector("span").style.color = isSel ? "var(--accent-green)" : "var(--ink-3)";
      });
    }));

    document.getElementById("saveRoleBtn").addEventListener("click", () => {
      const name = document.getElementById("roleNameInput").value.trim() || "Demo User";
      state.currentUser.role = selected;
      state.currentUser.name = name;
      closeSheet();
      render();
      showToast(`Demo mode: ${name} (${selected})`);
    });
  }

  function openPostVacancySheet() {
    openSheet(`
      <div class="card-top">
        <div>
          <h2 class="card-title" style="font-size:20px">Post Recruitment Notice</h2>
          <p class="card-sub">Adds a structured card directly to the demo feed.</p>
        </div>
        <button class="btn-secondary" id="closeSheetBtn">Close</button>
      </div>
      <form id="postVacForm" style="display:flex;flex-direction:column;gap:10px">
        <input class="input-field" id="pvClub" placeholder="Club Name (e.g. Cramlington Town Res)" required />
        <input class="input-field" id="pvDiv" placeholder="Division (e.g. Northern Alliance Div 2)" required />
        <div class="filter-selects">
          <select class="select-field" id="pvPos">
            <option value="CB">Need: CB</option>
            <option value="GK">Need: GK</option>
            <option value="CM">Need: CM</option>
            <option value="CAM">Need: CAM</option>
            <option value="ST">Need: ST</option>
          </select>
          <select class="select-field" id="pvDay">
            <option value="Saturday PM">Saturday PM</option>
            <option value="Saturday AM">Saturday AM</option>
          </select>
        </div>
        <input class="input-field" id="pvLoc" placeholder="Location / Postcode" required />
        <textarea class="input-field" id="pvDesc" style="height:80px;padding:10px 14px" placeholder="Pitch type, training night, and player requirements..."></textarea>
        <button type="submit" class="btn-primary btn-full">Publish Vacancy</button>
      </form>
    `);

    document.getElementById("closeSheetBtn").addEventListener("click", closeSheet);
    document.getElementById("postVacForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("pvClub").value.trim();
      const newClub = {
        id: "custom-" + Date.now(),
        name,
        logo: "./images/default-crest.svg",
        division: document.getElementById("pvDiv").value.trim(),
        ageBand: "Adult (18+)",
        location: document.getElementById("pvLoc").value.trim(),
        pitch: "4G Pitch",
        matchday: document.getElementById("pvDay").value,
        training: "Wed 19:30",
        contact: state.currentUser.name,
        verified: true,
        summary: document.getElementById("pvDesc").value.trim() || "Looking for committed players for the 2026/27 season.",
        vacancies: [{ pos: document.getElementById("pvPos").value, priority: "Priority", note: "Immediate vacancy" }],
        performance: { matches: 10, wins: 6, draws: 2, losses: 2 },
        form: [
          { res: "W", opp: "T1", score: "2:0" },
          { res: "W", opp: "T2", score: "3:1" },
          { res: "D", opp: "T3", score: "1:1" },
          { res: "L", opp: "T4", score: "0:1" },
          { res: "W", opp: "T5", score: "2:1" }
        ]
      };
      state.clubs.unshift(newClub);
      closeSheet();
      switchTab("vacancies");
      showToast(`Published notice for ${name}`);
    });
  }

  render();
})();
