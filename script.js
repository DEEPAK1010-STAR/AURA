/**
 * Aura Music App Controller
 * Production-grade Vanilla JS with State Management
 */

const STATE_KEY = 'aura_app_state';

const trackData = [
  {
    id: 1,
    title: "Midnight City",
    artist: "M83",
    cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop",
    duration: "4:03",
    color: "#3b82f6"
  },
  {
    id: 2,
    title: "Starboy",
    artist: "The Weeknd",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop",
    duration: "3:50",
    color: "#ef4444"
  },
  {
    id: 3,
    title: "Levitating",
    artist: "Dua Lipa",
    cover: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=400&h=400&fit=crop",
    duration: "3:23",
    color: "#a855f7"
  },
  {
    id: 4,
    title: "Blinding Lights",
    artist: "The Weeknd",
    cover: "https://images.unsplash.com/photo-1514525253348-8d9807cc2646?w=400&h=400&fit=crop",
    duration: "3:20",
    color: "#f59e0b"
  },
  {
    id: 5,
    title: "Heat Waves",
    artist: "Glass Animals",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=400&fit=crop",
    duration: "3:58",
    color: "#10b981"
  },
  {
    id: 6,
    title: "Circles",
    artist: "Post Malone",
    cover: "https://images.unsplash.com/photo-1459749411177-042180ce673c?w=400&h=400&fit=crop",
    duration: "3:35",
    color: "#6366f1"
  }
];

const artists = [
  { name: "The Weeknd", img: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=200&h=200&fit=crop" },
  { name: "Dua Lipa", img: "https://images.unsplash.com/photo-1520127877030-34407135327b?w=200&h=200&fit=crop" },
  { name: "M83", img: "https://images.unsplash.com/photo-1557683311-eac922347aa1?w=200&h=200&fit=crop" },
  { name: "Glass Animals", img: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=200&h=200&fit=crop" }
];

const App = {
  state: {
    currentTrack: trackData[0],
    isPlaying: false,
    currentView: 'home',
    playlists: [],
    favorites: [1, 3]
  },

  init() {
    this.loadPersistedState();
    this.renderView();
    this.initEventListeners();
    this.updatePlayerUI();
    lucide.createIcons();
  },

  loadPersistedState() {
    try {
      const saved = localStorage.getItem(STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.state.playlists = parsed.playlists || [];
        this.state.favorites = parsed.favorites || [];
      } else {
        this.state.playlists = [{ id: Date.now(), name: "Chill Vibes", tracks: [1, 2, 5] }];
      }
    } catch (e) {
      console.error("State recovery failed", e);
    }
  },

  saveState() {
    localStorage.setItem(STATE_KEY, JSON.stringify({
      playlists: this.state.playlists,
      favorites: this.state.favorites
    }));
  },

  initEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        this.switchView(view);
      });
    });

    // Audio Controls
    const audio = document.getElementById('main-audio');
    const miniPlayBtn = document.getElementById('mini-play-btn');
    const playerPlayBtn = document.getElementById('player-play-btn');

    const togglePlay = () => {
      if (this.state.isPlaying) {
        audio.pause();
        this.state.isPlaying = false;
      } else {
        audio.play().catch(e => console.warn("Audio needs user interaction first"));
        this.state.isPlaying = true;
      }
      this.updatePlayerUI();
    };

    miniPlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePlay();
    });
    playerPlayBtn.addEventListener('click', togglePlay);

    // Player Expansion
    document.getElementById('mini-player').addEventListener('click', () => {
      document.getElementById('full-player').classList.remove('translate-y-full');
    });

    document.getElementById('close-player').addEventListener('click', () => {
      document.getElementById('full-player').classList.add('translate-y-full');
    });

    // Progress Updates
    audio.addEventListener('timeupdate', () => {
      const progress = (audio.currentTime / audio.duration) * 100 || 0;
      document.getElementById('progress-bar').style.width = `${progress}%`;
      document.getElementById('current-time').textContent = this.formatTime(audio.currentTime);
      if (!isNaN(audio.duration)) {
        document.getElementById('duration').textContent = this.formatTime(audio.duration);
      }
    });

    document.getElementById('seek-slider').addEventListener('input', (e) => {
      const val = e.target.value;
      const seekTo = (val / 100) * audio.duration;
      audio.currentTime = seekTo;
    });

    // Next/Prev
    document.querySelectorAll('#mini-next, #player-next').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      this.nextTrack();
    }));

    document.querySelectorAll('#mini-prev, #player-prev').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      this.prevTrack();
    }));

    // Overlay dismissal
    document.getElementById('bottom-sheet-overlay').addEventListener('click', () => this.closeSheet());
  },

  formatTime(secs) {
    const min = Math.floor(secs / 60);
    const sec = Math.floor(secs % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  },

  switchView(viewId) {
    if (this.state.currentView === viewId) return;
    this.state.currentView = viewId;
    
    // Update Active Nav UI
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewId);
    });

    this.renderView();
    lucide.createIcons();
  },

  nextTrack() {
    const idx = trackData.findIndex(t => t.id === this.state.currentTrack.id);
    const nextIdx = (idx + 1) % trackData.length;
    this.playTrack(trackData[nextIdx]);
  },

  prevTrack() {
    const idx = trackData.findIndex(t => t.id === this.state.currentTrack.id);
    const prevIdx = (idx - 1 + trackData.length) % trackData.length;
    this.playTrack(trackData[prevIdx]);
  },

  playTrack(track) {
    this.state.currentTrack = track;
    this.state.isPlaying = true;
    this.updatePlayerUI();
    
    const audio = document.getElementById('main-audio');
    // Note: Since all tracks use (Hook).mp3 for the demo, we just reset it
    audio.currentTime = 0;
    audio.play();
    
    // Update dynamic background
    document.getElementById('bg-mesh').style.background = `radial-gradient(circle at 50% 50%, ${track.color}44 0%, transparent 70%)`;
    document.getElementById('player-dynamic-bg').style.background = `radial-gradient(circle at 50% 50%, ${track.color}aa 0%, transparent 70%)`;
  },

  updatePlayerUI() {
    const t = this.state.currentTrack;
    // Mini Player
    document.getElementById('mini-title').textContent = t.title;
    document.getElementById('mini-artist').textContent = t.artist;
    document.getElementById('mini-art').src = t.cover;
    
    // Full Player
    document.getElementById('player-track-title').textContent = t.title;
    document.getElementById('player-track-artist').textContent = t.artist;
    document.getElementById('player-art').src = t.cover;

    // Icons
    const playIcon = this.state.isPlaying ? 'pause' : 'play';
    document.getElementById('mini-play-btn').innerHTML = `<i data-lucide="${playIcon}" fill="currentColor"></i>`;
    document.getElementById('player-play-btn').innerHTML = `<i data-lucide="${playIcon}" fill="currentColor" class="w-10 h-10 ${playIcon === 'play' ? 'ml-1' : ''}"></i>`;
    
    lucide.createIcons();
  },

  renderView() {
    const container = document.getElementById('view-container');
    container.innerHTML = '';

    if (this.state.currentView === 'home') {
      container.innerHTML = `
        <section class="mb-10">
          <h1 class="text-4xl font-bold mb-6">Good evening</h1>
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
            ${trackData.slice(0, 6).map(t => `
              <div class="glass p-2 rounded-2xl flex items-center gap-4 hover:bg-white/10 transition-all cursor-pointer group" onclick="App.playTrackById(${t.id})">
                <img src="${t.cover}" class="w-14 h-14 rounded-lg object-cover">
                <span class="font-medium line-clamp-1">${t.title}</span>
                <button class="ml-auto mr-4 w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all shadow-lg">
                  <i data-lucide="play" class="w-5 h-5" fill="currentColor"></i>
                </button>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="mb-10">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-2xl font-bold">Featured Artists</h2>
            <button class="text-sm text-white/60">See all</button>
          </div>
          <div class="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            ${artists.map(a => `
              <div class="flex flex-col items-center gap-3 min-w-[120px] cursor-pointer group">
                <div class="w-24 h-24 rounded-full overflow-hidden border-2 border-transparent group-hover:border-purple-500 transition-all shadow-xl">
                  <img src="${a.img}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                </div>
                <span class="text-sm font-medium">${a.name}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="mb-10">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-2xl font-bold">Recently Played</h2>
          </div>
          <div class="flex gap-6 overflow-x-auto pb-8 no-scrollbar">
            ${trackData.map(t => `
              <div class="track-card min-w-[180px] w-44 cursor-pointer" onclick="App.playTrackById(${t.id})">
                <div class="relative aspect-square mb-3 rounded-2xl overflow-hidden shadow-2xl">
                  <img src="${t.cover}" class="w-full h-full object-cover">
                </div>
                <h4 class="font-bold truncate">${t.title}</h4>
                <p class="text-sm text-white/40">${t.artist}</p>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    if (this.state.currentView === 'library') {
      container.innerHTML = `
        <div class="flex items-center justify-between mb-8">
          <h1 class="text-4xl font-bold">Your Library</h1>
          <button onclick="App.createPlaylist()" class="flex items-center gap-2 px-5 py-2.5 bg-white text-black rounded-full font-bold hover:scale-105 active:scale-95 transition-all shadow-xl">
            <i data-lucide="plus" class="w-5 h-5"></i> Create
          </button>
        </div>

        <div class="space-y-6">
          ${this.state.playlists.map(p => `
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="text-xl font-bold">${p.name}</h3>
                <button onclick="App.deletePlaylist(${p.id})" class="text-white/20 hover:text-red-500 transition-colors"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
              </div>
              <div class="bg-white/5 rounded-[24px] divide-y divide-white/5">
                ${p.tracks.map(tid => {
                  const t = trackData.find(x => x.id === tid);
                  return `
                    <div class="swipeable-row p-4 flex items-center justify-between hover:bg-white/5 group">
                      <div class="flex items-center gap-4 flex-1 cursor-pointer" onclick="App.playTrackById(${t.id})">
                        <img src="${t.cover}" class="w-12 h-12 rounded-lg object-cover">
                        <div>
                          <p class="font-bold">${t.title}</p>
                          <p class="text-sm text-white/40">${t.artist}</p>
                        </div>
                      </div>
                      <div class="flex items-center gap-4">
                        <span class="text-sm text-white/40">${t.duration}</span>
                        <button onclick="App.openOptions(${t.id})" class="p-2 opacity-0 group-hover:opacity-100 hover:bg-white/10 rounded-full transition-all">
                          <i data-lucide="more-vertical" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (this.state.currentView === 'search') {
      container.innerHTML = `
        <h1 class="text-4xl font-bold mb-8">Search</h1>
        <div class="flex gap-3 mb-8 overflow-x-auto no-scrollbar">
          ${['Chill', 'Pop', '80s', 'Rock', 'Electronic', 'Jazz'].map(chip => `
            <button class="px-6 py-2 glass rounded-full whitespace-nowrap hover:bg-purple-500/20 hover:border-purple-500/50 transition-all font-medium">${chip}</button>
          `).join('')}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          ${trackData.map(t => `
            <div class="track-card glass p-4 rounded-[24px] cursor-pointer" onclick="App.playTrackById(${t.id})">
              <img src="${t.cover}" class="w-full aspect-square object-cover rounded-xl mb-4 shadow-lg">
              <h4 class="font-bold line-clamp-1">${t.title}</h4>
              <p class="text-sm text-white/60">${t.artist}</p>
            </div>
          `).join('')}
        </div>
      `;
    }
  },

  playTrackById(id) {
    const track = trackData.find(t => t.id === id);
    if (track) this.playTrack(track);
  },

  createPlaylist() {
    const name = prompt("Playlist Name:") || "New Playlist";
    const newP = {
      id: Date.now(),
      name,
      tracks: [trackData[Math.floor(Math.random() * trackData.length)].id]
    };
    this.state.playlists.push(newP);
    this.saveState();
    this.renderView();
    this.showToast(`Playlist "${name}" created!`);
  },

  deletePlaylist(id) {
    this.state.playlists = this.state.playlists.filter(p => p.id !== id);
    this.saveState();
    this.renderView();
    this.showToast("Playlist deleted");
  },

  openOptions(trackId) {
    const track = trackData.find(t => t.id === trackId);
    const sheet = document.getElementById('bottom-sheet');
    const content = document.getElementById('sheet-content');
    
    content.innerHTML = `
      <div class="flex items-center gap-6 mb-10">
        <img src="${track.cover}" class="w-24 h-24 rounded-2xl shadow-xl">
        <div>
          <h2 class="text-2xl font-bold">${track.title}</h2>
          <p class="text-white/60">${track.artist}</p>
        </div>
      </div>
      <div class="space-y-2">
        <button class="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all text-left">
          <i data-lucide="list-plus"></i> <span>Add to Playlist</span>
        </button>
        <button class="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all text-left">
          <i data-lucide="heart"></i> <span>Like this track</span>
        </button>
        <button class="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all text-left">
          <i data-lucide="share-2"></i> <span>Share with friends</span>
        </button>
        <button class="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-all text-left text-red-500">
          <i data-lucide="ban"></i> <span>Don't play this artist</span>
        </button>
      </div>
    `;
    
    this.openSheet();
    lucide.createIcons();
  },

  openSheet() {
    document.getElementById('bottom-sheet-overlay').style.opacity = '1';
    document.getElementById('bottom-sheet-overlay').style.pointerEvents = 'auto';
    document.getElementById('bottom-sheet').classList.remove('translate-y-full');
  },

  closeSheet() {
    document.getElementById('bottom-sheet-overlay').style.opacity = '0';
    document.getElementById('bottom-sheet-overlay').style.pointerEvents = 'none';
    document.getElementById('bottom-sheet').classList.add('translate-y-full');
  },

  showToast(msg) {
    const toast = document.createElement('div');
    toast.className = "fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 bg-white text-black font-bold rounded-full shadow-2xl z-[200] animate-bounce";
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }
};

// Lifecycle Initialize
document.addEventListener('DOMContentLoaded', () => App.init());