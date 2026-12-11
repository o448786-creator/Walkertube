const videos = [
  {
    id: "darkside",
    title: "Alan Walker - Darkside (feat. Au/Ra and Tomine Harket)",
    channel: "Alan Walker",
    category: "Clipes",
    file: "Alan Walker - Darkside (feat. Au_Ra and Tomine Harket).mp4",
    thumb: "Darkside.jpeg",
    duration: "3:58"
  },
  {
    id: "onmyway",
    title: "Alan Walker, Sabrina Carpenter & Farruko - On My Way",
    channel: "Alan Walker",
    category: "Clipes",
    file: "Alan Walker, Sabrina Carpenter & Farruko  - On My Way.mp4",
    thumb: "On My Way.jpeg",
    duration: "3:14"
  },
  {
    id: "fate",
    title: "Alan Walker, Ava Max - FATE (Official Lyric Video)",
    channel: "Alan Walker",
    category: "Visualizers",
    file: "Alan Walker, Ava Max - FATE (Official Lyric Video).mp4",
    thumb: "Fate.jpeg",
    duration: "2:50"
  },
  {
    id: "alone",
    title: "Alan Walker - Alone",
    channel: "Alan Walker",
    category: "Música",
    file: "Alan Walker - Alone.mp4",
    thumb: "alone.jpeg",
    duration: "3:41"
  },
  {
    id: "getaway",
    title: "Alan Walker, Emyrson Flora - Getaway",
    channel: "Alan Walker",
    category: "Clipes",
    file: "Alan Walker, Emyrson Flora - Getaway (Official Music Video).mp4",
    thumb: "GETAWAY.JPEG",
    duration: "2:31"
  },
  {
    id: "sailing",
    title: "Alan Walker - Sailing (Official Visualizer)",
    channel: "Alan Walker",
    category: "Visualizers",
    file: "Alan Walker - Sailing (Official Visualizer).mp4.mp4",
    thumb: "SAILIG.JPEG",
    duration: "3:12"
  }
];

// Dados pessoais salvos no navegador
function readData(key) {
  try {
    return JSON.parse(localStorage.getItem("wt_" + key) || "[]");
  } catch {
    return [];
  }
}

function saveData(key, value) {
  localStorage.setItem("wt_" + key, JSON.stringify(value));
}

let currentView = "home";
let currentCategory = "Todos";
let currentVideo = null;

const grid = document.getElementById("videoGrid");
const playerPanel = document.getElementById("playerPanel");
const player = document.getElementById("videoPlayer");

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function render() {
  let list = [...videos];
  const query = document.getElementById("searchInput").value
    .trim().toLowerCase();

  if (currentView === "history") {
    const history = readData("history");
    list = history.map(id => videos.find(v => v.id === id)).filter(Boolean);
  }

  if (currentView === "liked") {
    list = list.filter(v => readData("liked").includes(v.id));
  }

  if (currentView === "saved") {
    list = list.filter(v => readData("saved").includes(v.id));
  }

  if (currentView === "trending") {
    list.reverse();
  }

  if (currentCategory !== "Todos") {
    list = list.filter(v => v.category === currentCategory);
  }

  if (query) {
    list = list.filter(v =>
      (v.title + " " + v.channel + " " + v.category)
        .toLowerCase().includes(query)
    );
  }

  const labels = {
    home: ["WALKER LIBRARY", "Vídeos para descobrir"],
    trending: ["EM DESTAQUE", "Vídeos em destaque"],
    history: ["SUA ATIVIDADE", "Histórico"],
    liked: ["SUA COLEÇÃO", "Vídeos curtidos"],
    saved: ["SUA COLEÇÃO", "Assistir mais tarde"]
  };

  const label = labels[currentView] || labels.home;

  document.getElementById("sectionEyebrow").textContent = label[0];
  document.getElementById("sectionTitle").textContent =
    currentCategory !== "Todos" ? currentCategory : label[1];

  document.getElementById("resultCount").textContent =
    `${list.length} vídeo(s)`;

  grid.innerHTML = list.map(video => `
    <article class="video-card" data-id="${video.id}">
      <div class="thumb">
        ${video.thumb
          ? `<img src="thumbnails/${encodeURIComponent(video.thumb)}"
               alt="${escapeHTML(video.title)}"
               onerror="this.style.display='none'">`
          : `<div class="thumb-fallback">W</div>`
        }
        <span class="duration">${video.duration}</span>
      </div>

      <div class="card-row">
        <div class="channel-icon">AW</div>

        <div class="card-text">
          <h3>${escapeHTML(video.title)}</h3>
          <p>${escapeHTML(video.channel)} · ${video.category}</p>
        </div>

        <button class="card-menu"
          data-save="${video.id}"
          title="Salvar para depois">⋮</button>
      </div>
    </article>
  `).join("");

  document.getElementById("emptyState")
    .classList.toggle("hidden", list.length !== 0);

  grid.querySelectorAll(".video-card").forEach(card => {
    card.addEventListener("click", event => {
      if (!event.target.closest("[data-save]")) {
        playVideo(card.dataset.id);
      }
    });
  });

  grid.querySelectorAll("[data-save]").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();
      toggleData("saved", button.dataset.save);
    });
  });
}

function playVideo(id) {
  const video = videos.find(item => item.id === id);
  if (!video) return;

  currentVideo = video;

  // O arquivo precisa existir dentro da pasta videos/
  player.src = "videos/" + video.file;

  document.getElementById("playerTitle").textContent = video.title;
  document.getElementById("playerMeta").textContent =
    video.channel + " · " + video.category;

  playerPanel.classList.remove("hidden");

  const history = readData("history").filter(item => item !== id);
  history.unshift(id);
  saveData("history", history.slice(0, 100));

  updatePlayerButtons();

  playerPanel.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  player.play().catch(() => {});
}

function toggleData(key, id) {
  let items = readData(key);

  if (items.includes(id)) {
    items = items.filter(item => item !== id);
  } else {
    items.unshift(id);
  }

  saveData(key, items);

  if (currentVideo) {
    updatePlayerButtons();
  }

  render();
}

function updatePlayerButtons() {
  const liked = readData("liked").includes(currentVideo.id);
  const saved = readData("saved").includes(currentVideo.id);

  const likeButton = document.getElementById("likeCurrent");
  const saveButton = document.getElementById("saveCurrent");

  likeButton.classList.toggle("active", liked);
  likeButton.textContent = liked ? "♥ Curtido" : "♡ Curtir";

  saveButton.classList.toggle("active", saved);
  saveButton.textContent = saved ? "✓ Salvo" : "＋ Assistir depois";
}

// Curtir e salvar no player
document.getElementById("likeCurrent").addEventListener("click", () => {
  if (currentVideo) toggleData("liked", currentVideo.id);
});

document.getElementById("saveCurrent").addEventListener("click", () => {
  if (currentVideo) toggleData("saved", currentVideo.id);
});

// Pesquisa
document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  currentView = "home";
  render();
});

document.getElementById("searchInput").addEventListener("input", render);

// Navegação
document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    currentCategory = "Todos";

    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    document.getElementById("sidebar").classList.remove("open");
    render();
  });
});

// Categorias
document.querySelectorAll("[data-category], [data-chip]").forEach(button => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.category || button.dataset.chip;
    currentView = "home";

    document.querySelectorAll(".chip").forEach(chip => {
      chip.classList.toggle("selected",
        chip.dataset.chip === currentCategory);
    });

    render();
  });
});

// Menu mobile
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// Voltar ao início
document.getElementById("homeLink").addEventListener("click", event => {
  event.preventDefault();
  currentView = "home";
  currentCategory = "Todos";
  document.getElementById("searchInput").value = "";
  render();
});

render();
