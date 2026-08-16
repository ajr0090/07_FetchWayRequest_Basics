const allPlanetURL = 'https://swapi.dev/api/planets/'
const gridContainer = document.getElementById('registry-grid')
const totalCounter = document.getElementById('total-counter')
const detailPanel = document.getElementById('detail-panel')
const panelContent = document.getElementById('panel-content')

// Helper function to format numbers with commas (e.g. 200000 -> 200,000)
function formatNumber (num) {
  if (isNaN(num) || num === 'unknown') return num
  return Number(num).toLocaleString()
}

// Helper function to split multi-value strings into individual layout badges
function generateBadges (csvString, typeClass) {
  return csvString
    .split(',')
    .map(item => `<span class="badge ${typeClass}">${item.trim()}</span>`)
    .join('')
}

// Fetch the base array collection of planets
fetch(allPlanetURL, {
  headers: {
    Accept: 'application/json'
  }
})
  .then(response => response.json())
  .then(data => {
    // 1. Update total counts from top-level metadata
    totalCounter.textContent = `TOTAL SYSTEM RECORDS: ${data.count}`

    const allPlanets = data.results
    let gridHTML = ''

    // 2. Loop through each planet object inside array
    allPlanets.forEach((planet, index) => {
      // Extract out ID cleanly from API URLs (e.g., ".../planets/1/")
      const planetId = planet.url.split('/').filter(Boolean).pop()

      // Attaching data-id and data-url attributes so the card knows what its API resource is
      gridHTML += `
          <div class="planet-card" data-id="${planetId}" data-url="${
        planet.url
      }">
            <div class="card-header">
              <div class="planet-name">${planet.name}</div>
              <div class="planet-id"> 0${planetId}</div>
            </div>
            
            <div class="badge-container">
              ${generateBadges(planet.climate, 'badge-climate')}
              ${generateBadges(planet.terrain, 'badge-terrain')}
            </div>

            <div class="data-specs">
              <div class="spec-line">
                <span class="spec-label">Diameter</span>
                <span class="spec-value">${formatNumber(planet.diameter)} ${
        planet.diameter !== 'unknown' ? 'km' : ''
      }</span>
              </div>
              <div class="spec-line">
                <span class="spec-label">Gravity</span>
                <span class="spec-value">${planet.gravity}</span>
              </div>
              <div class="spec-line">
                <span class="spec-label">Rotation Period</span>
                <span class="spec-value">${planet.rotation_period} hrs</span>
              </div>
              <div class="spec-line">
                <span class="spec-label">Orbital Period</span>
                <span class="spec-value">${planet.orbital_period} days</span>
              </div>
              <div class="spec-line">
                <span class="spec-label">Population</span>
                <span class="spec-value highlight">${formatNumber(
                  planet.population
                )}</span>
              </div>
            </div>

            <div class="card-footer-meta">
              <div class="meta-item">Residents: <span>${
                planet.residents.length
              }</span></div>
              <div class="meta-item">Films: <span>${
                planet.films.length
              }</span></div>
            </div>
          </div>
        `
    })

    // 3. Inject raw mapped string chunk to avoid consecutive painting lags
    gridContainer.innerHTML = gridHTML
  })
  .catch(e => {
    console.error('Error fetching galactic records:', e)
    gridContainer.innerHTML = `<p style="color:red; text-align:center; width:100%;">Comms Error: Failed to retrieve data from Core Planet Array.</p>`
  })

// --- CLICK INTERACTION INTERCEPTOR ---
// Listen for clicks inside the card grid wrapper
gridContainer.addEventListener('click', event => {
  // Trace click back up to ensure user clicked a card element boundary
  const card = event.target.closest('.planet-card')
  if (!card) return

  // Pull structural properties out of target node attributes
  const planetId = card.getAttribute('data-id')
  const specificPlanetUrl = card.getAttribute('data-url')

  // Put side panel into loading state
  detailPanel.classList.remove('empty')
  panelContent.innerHTML = `<p class="loading-text">Requesting system intel for Array 0${planetId}... Please hold...</p>`

  // Execute secondary specific resource query lookup
  fetch(specificPlanetUrl, {
    headers: {
      Accept: 'application/json'
    }
  })
    .then(response => response.json())
    .then(planetData => {
      // Paint specific parsed structural payload onto layout panel markup
      panelContent.innerHTML = `
        <div class="panel-header">
          <h2 class="panel-title">${planetData.name}</h2>
          <small style="color: var(--text-secondary)">ID: #0${planetId}</small>
        </div>
        <div class="data-specs">
          <div class="spec-line"><span class="spec-label">Terrain Mapping</span> <span class="spec-value">${
            planetData.terrain
          }</span></div>
          <div class="spec-line"><span class="spec-label">Climate Profile</span> <span class="spec-value">${
            planetData.climate
          }</span></div>
          <div class="spec-line"><span class="spec-label">Core Gravity</span> <span class="spec-value">${
            planetData.gravity
          }</span></div>
          <div class="spec-line"><span class="spec-label">Surface Water Ratio</span> <span class="spec-value">${
            planetData.surface_water
          }%</span></div>
          <div class="spec-line"><span class="spec-label">Global Citizenry</span> <span class="spec-value highlight">${formatNumber(
            planetData.population
          )}</span></div>
          <br>
          <div class="spec-line"><span class="spec-label">Time: Rotation</span> <span class="spec-value">${
            planetData.rotation_period
          } Standard Hours</span></div>
          <div class="spec-line"><span class="spec-label">Time: Orbital</span> <span class="spec-value">${
            planetData.orbital_period
          } Local Days</span></div>
        </div>
        <div style="margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
          <h4 style="margin: 0 0 0.5rem 0; color: var(--accent-blue);">Raw Diagnostic Node Access</h4>
          <p style="font-size: 0.8rem; word-break: break-all; color: var(--text-secondary); background: rgba(0,0,0,0.2); padding: 0.5rem; border-radius: 4px;">
            ${planetData.url}
          </p>
        </div>
      `
    })
    .catch(err => {
      console.error('Error fetching specific planet array data:', err)
      panelContent.innerHTML = `<p style="color:red;">Error: Secondary transmission network down. Could not read system array records.</p>`
    })
})
