document.addEventListener('DOMContentLoaded', () => {
  
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.app-section');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      navLinks.forEach(l => {
        l.classList.remove('bg-blue-500/10', 'text-blue-400');
        l.classList.add('text-slate-300');
      });
      this.classList.remove('text-slate-300');
      this.classList.add('bg-blue-500/10', 'text-blue-400');
      
      sections.forEach(sec => sec.classList.add('hidden'));
      const targetId = this.getAttribute('data-section');
      const targetSection = document.getElementById(targetId);
      if (targetSection) targetSection.classList.remove('hidden');
    });
  });

  async function fetchAPOD() {
    const imgEl = document.getElementById('apod-image');
    const titleEl = document.getElementById('apod-title');
    const descEl = document.getElementById('apod-explanation');
    const viewBtn = document.getElementById('apod-view-btn'); 

    try {
      const res = await fetch('https://api.nasa.gov/planetary/apod?api_key=QeNEm77qZbLMKEjESfUlLCwueG38wkaN721K9rDb&count=1');
      const data = await res.json();
      const apod = data[0]; 

      if (imgEl && apod.url) imgEl.src = apod.url;
      if (titleEl) titleEl.innerText = apod.title || "NASA APOD";
      if (descEl) descEl.innerText = apod.explanation || "No explanation available.";

      if (viewBtn && apod.hdurl) {
          viewBtn.addEventListener('click', () => {
              window.open(apod.hdurl, '_blank');
          });
      } else if (viewBtn && apod.url) {
          viewBtn.addEventListener('click', () => {
              window.open(apod.url, '_blank');
          });
      }
      
    } catch (err) {
      console.error("Error fetching APOD:", err);
    }
  }

  async function fetchLaunches() {
    try {
      const res = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=3');
      const data = await res.json();
      const cards = document.querySelectorAll('#launches-grid > div'); 
      
      if (data.results) {
        data.results.forEach((launch, i) => {
          if (cards[i]) {
            const card = cards[i];
            const h4 = card.querySelector('h4');
            const p = card.querySelector('p');
            const dateSpan = card.querySelector('.date-span');
            const img = card.querySelector('img'); 
            
            if (h4) h4.innerText = launch.name;
            if (p) p.innerText = launch.launch_service_provider?.name || 'Unknown Provider';
            if (dateSpan) dateSpan.innerText = new Date(launch.net).toLocaleDateString();
            if (img && launch.image) img.src = launch.image;
          }
        });
      }
    } catch(e) { console.error("Error fetching launches:", e); }
  }



// 3. Fetch Launches (Dynamic 9 Cards with Images)
  async function fetchLaunches() {
    try {
      const res = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=9');
      if (!res.ok) return; 
      
      const data = await res.json();
      const grid = document.getElementById('launches-grid');
      
      if (grid && data.results && data.results.length > 0) {
        grid.innerHTML = ''; 

        data.results.forEach(launch => {
          const statusAbbrev = launch.status?.abbrev || 'TBD';
          let statusColor = 'bg-blue-500/90'; 
          if (statusAbbrev === 'Go' || statusAbbrev === 'Success') statusColor = 'bg-green-500/90';
          else if (statusAbbrev === 'TBC') statusColor = 'bg-yellow-500/90';

          const imgUrl = launch.image || 'https://via.placeholder.com/400x300?text=Cosmos+Launch';
          const launchDate = new Date(launch.net);
          const dateStr = launchDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          const timeStr = launchDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

          grid.innerHTML += `
            <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group flex flex-col cursor-pointer shadow-lg">
              
              <div class="relative h-48 bg-slate-900/50 overflow-hidden">
                <img src="${imgUrl}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Launch">
                <div class="absolute top-3 right-3">
                  <span class="px-3 py-1 ${statusColor} text-white backdrop-blur-sm rounded-full text-xs font-semibold shadow-sm">
                    ${statusAbbrev}
                  </span>
                </div>
                <div class="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-slate-800/90 to-transparent"></div>
              </div>

              <div class="p-5 flex-1 flex flex-col">
                <div class="mb-3">
                  <h4 class="font-bold text-base md:text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors text-white" title="${launch.name}">
                    ${launch.name}
                  </h4>
                  <p class="text-xs md:text-sm text-slate-400 flex items-center gap-2 line-clamp-1">
                    <i class="fas fa-building text-xs w-3 text-center"></i>
                    ${launch.launch_service_provider?.name || 'Unknown Provider'}
                  </p>
                </div>

                <div class="space-y-2 mb-4 mt-auto">
                  <div class="flex items-center gap-2 text-xs md:text-sm">
                    <i class="fas fa-calendar text-slate-500 w-4 text-center"></i>
                    <span class="text-slate-300">${dateStr}</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs md:text-sm">
                    <i class="fas fa-clock text-slate-500 w-4 text-center"></i>
                    <span class="text-slate-300">${timeStr}</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs md:text-sm">
                    <i class="fas fa-rocket text-slate-500 w-4 text-center"></i>
                    <span class="text-slate-300 line-clamp-1">${launch.rocket?.configuration?.name || 'Unknown Rocket'}</span>
                  </div>
                  <div class="flex items-center gap-2 text-xs md:text-sm">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4 text-center"></i>
                    <span class="text-slate-300 line-clamp-1" title="${launch.pad?.location?.name || 'N/A'}">
                      ${launch.pad?.location?.name || 'Unknown Location'}
                    </span>
                  </div>
                </div>

                <div class="flex items-center gap-2 pt-4 border-t border-slate-700 mt-2">
                  <button class="flex-1 px-4 py-2 bg-slate-700/80 rounded-lg hover:bg-blue-600 hover:text-white transition-colors text-sm font-semibold text-slate-200">
                    Details
                  </button>
                  <button class="px-3 py-2 bg-slate-700/80 rounded-lg hover:bg-pink-600 hover:text-white transition-colors text-slate-200">
                    <i class="far fa-heart"></i>
                  </button>
                </div>
              </div>
            </div>
          `;
        });
      }
    } catch(e) { console.warn("Launches API busy, using static data."); }
  }




  // 4. Planets Logic (Mock Data - Exact Match to Screenshots)
  const planetDescriptions = {
    mercury: "Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the planets in the Solar System.", 
    venus: "Venus is the second planet from the Sun. It is named after the Roman goddess of love and beauty. As the second-brightest natural object in the night sky after the Moon, Venus can cast shadows.",
    earth: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water.", 
    mars: "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Named after the Roman god of war, it is often referred to as the \"Red Planet\" due to its reddish appearance.",
    jupiter: "Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass one-thousandth that of the Sun, but two-and-a-half times that of all the other planets combined.", 
    saturn: "Saturn is the sixth planet from the Sun and the second-largest in the Solar System. It is a gas giant with an average radius about nine times that of Earth, and is best known for its extensive ring system.",
    uranus: "Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is unique in that it rotates on its side.", 
    neptune: "Neptune is the eighth and farthest known planet from the Sun in the Solar System. It is the fourth-largest planet by diameter and the third-most-massive planet."
  };

  const localPlanetsData = {
    mercury: { name: "Mercury", distance: "57.9M km", radius: "2439 km", mass: "3.30114 × 10^23 kg", density: "5.43 g/cm³", orbit: "87.97 days", rotation: "1407.60 hours", moons: "0", gravity: "3.70 m/s²", discoverer: "Known since antiquity", discoveryDate: "Ancient times", bodyType: "Planet", volume: "6.083 × 10^10 km³", perihelion: "46.0M km", aphelion: "69.8M km", eccentricity: "0.20560", inclination: "7.00°", axialTilt: "0.04°", temp: "N/A", escape: "4.25 km/s" },
    venus: { name: "Venus", distance: "108.2M km", radius: "6052 km", mass: "4.86747 × 10^24 kg", density: "5.24 g/cm³", orbit: "224.70 days", rotation: "-5832.50 hours", moons: "0", gravity: "8.87 m/s²", discoverer: "Known since antiquity", discoveryDate: "Ancient times", bodyType: "Planet", volume: "9.2843 × 10^11 km³", perihelion: "107.5M km", aphelion: "108.9M km", eccentricity: "0.00670", inclination: "3.39°", axialTilt: "177.36°", temp: "737°C", escape: "10.36 km/s" },
    earth: { name: "Earth", distance: "149.6M km", radius: "6371 km", mass: "5.97237 × 10^24 kg", density: "5.51 g/cm³", orbit: "365.26 days", rotation: "23.93 hours", moons: "1", gravity: "9.81 m/s²", discoverer: "Known since antiquity", discoveryDate: "Ancient times", bodyType: "Planet", volume: "1.08321 × 10^12 km³", perihelion: "147.1M km", aphelion: "152.1M km", eccentricity: "0.01670", inclination: "N/A", axialTilt: "23.44°", temp: "288°C", escape: "11.19 km/s" },
    mars: { name: "Mars", distance: "227.9M km", radius: "3390 km", mass: "6.41712 × 10^23 kg", density: "3.93 g/cm³", orbit: "686.98 days", rotation: "24.62 hours", moons: "2", gravity: "3.71 m/s²", discoverer: "Known since antiquity", discoveryDate: "Ancient times", bodyType: "Planet", volume: "1.6318 × 10^11 km³", perihelion: "206.7M km", aphelion: "249.2M km", eccentricity: "0.09350", inclination: "1.85°", axialTilt: "25.19°", temp: "210°C", escape: "5.03 km/s" },
    jupiter: { name: "Jupiter", distance: "778.3M km", radius: "69911 km", mass: "1.89819 × 10^27 kg", density: "1.33 g/cm³", orbit: "4332.59 days", rotation: "9.93 hours", moons: "101", gravity: "24.79 m/s²", discoverer: "Known since antiquity", discoveryDate: "Ancient times", bodyType: "Planet", volume: "1.43128 × 10^15 km³", perihelion: "740.4M km", aphelion: "816.6M km", eccentricity: "0.04890", inclination: "1.30°", axialTilt: "3.12°", temp: "165°C", escape: "60.20 km/s" },
    saturn: { name: "Saturn", distance: "1426.7M km", radius: "58232 km", mass: "5.68336 × 10^26 kg", density: "0.69 g/cm³", orbit: "10759.22 days", rotation: "10.66 hours", moons: "285", gravity: "10.44 m/s²", discoverer: "Known since antiquity", discoveryDate: "Ancient times", bodyType: "Planet", volume: "8.2713 × 10^14 km³", perihelion: "1349.8M km", aphelion: "1503.5M km", eccentricity: "0.05650", inclination: "2.48°", axialTilt: "26.73°", temp: "134°C", escape: "36.09 km/s" },
    uranus: { name: "Uranus", distance: "2870.7M km", radius: "25362 km", mass: "8.68127 × 10^25 kg", density: "1.27 g/cm³", orbit: "30685.40 days", rotation: "-17.24 hours", moons: "29", gravity: "8.87 m/s²", discoverer: "William Herschel", discoveryDate: "13/03/1781", bodyType: "Planet", volume: "6.833 × 10^13 km³", perihelion: "2735.0M km", aphelion: "3006.3M km", eccentricity: "0.04570", inclination: "0.77°", axialTilt: "97.77°", temp: "76°C", escape: "21.38 km/s" },
    neptune: { name: "Neptune", distance: "4498.4M km", radius: "24622 km", mass: "1.02413 × 10^26 kg", density: "1.64 g/cm³", orbit: "60189.00 days", rotation: "16.11 hours", moons: "16", gravity: "11.15 m/s²", discoverer: "Urbain Le Verrier, John Couch Adams, Johann Galle", discoveryDate: "23/09/1846", bodyType: "Planet", volume: "6.254 × 10^13 km³", perihelion: "4459.8M km", aphelion: "4537.0M km", eccentricity: "0.01130", inclination: "1.77°", axialTilt: "28.32°", temp: "55°C", escape: "23.56 km/s" }
  };

  document.querySelectorAll('.planet-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-planet-id');
      const p = localPlanetsData[id];
      const update = (elId, val) => { const el = document.getElementById(elId); if(el) el.innerText = val; };
      
      update('planet-detail-name', p.name);
      update('planet-detail-description', planetDescriptions[id]);
      const img = document.getElementById('planet-detail-image');
      if(img) img.src = `pics/${id}.png`;

      update('planet-distance', p.distance);
      update('planet-radius', p.radius);
      update('planet-mass', p.mass);
      update('planet-density', p.density);
      update('planet-orbital-period', p.orbit);
      update('planet-rotation', p.rotation);
      update('planet-moons', p.moons);
      update('planet-gravity', p.gravity);
      
      update('planet-discoverer', p.discoverer);
      update('planet-discovery-date', p.discoveryDate);
      update('planet-body-type', p.bodyType);
      update('planet-volume', p.volume);
      
      update('planet-perihelion', p.perihelion);
      update('planet-aphelion', p.aphelion);
      update('planet-eccentricity', p.eccentricity);
      update('planet-inclination', p.inclination);
      update('planet-axial-tilt', p.axialTilt);
      update('planet-temp', p.temp);
      update('planet-escape', p.escape);
    });
  });

  setTimeout(() => {
    const earthCard = document.querySelector('.planet-card[data-planet-id="earth"]');
    if(earthCard) earthCard.click();
  }, 100);

  // 5. Auto-Date 
  const dateInput = document.getElementById('apod-date-input');
  const wrapper = document.querySelector('.date-input-wrapper');
  const today = new Date();
  
  if(dateInput) dateInput.value = today.toISOString().split('T')[0];
  if(wrapper) wrapper.setAttribute('data-date', today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));

  if(dateInput) {
    dateInput.addEventListener('change', (e) => {
      const newDate = new Date(e.target.value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      if(wrapper) wrapper.setAttribute('data-date', newDate);
    });
  }

  fetchAPOD();
  fetchLaunches();
});