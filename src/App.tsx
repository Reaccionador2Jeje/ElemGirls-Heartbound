import { useEffect, useMemo, useState, type CSSProperties } from "react";
import ChatPanel from "./ChatPanel";
import type { Character } from "./types";

type Bonds = Record<string, number>;
type StoryChoice = { label: string; response: string; points: number };
type JournalEntry = { id: string; characterId: string; characterName: string; title: string; text: string; createdAt: number };
type Tab = "discover" | "stories" | "collection" | "journal" | "events";

const catalogUrl = "/data/elemgirls.json";
const events = [
  { id: "lumina-fair", title: "Festival de las Luces", tag: "CELEBRACIÓN", description: "Las calles de Lumina se llenan de faroles, música y pequeños acertijos. Cada ElemGirl puede aportar una creación.", reward: "Recuerdo: Farol de Lumina" },
  { id: "library-week", title: "Semana de la Biblioteca", tag: "DESCUBRIMIENTO", description: "Un mapa antiguo apareció entre los libros. Reúne pistas, comparte teorías y descubre una sala escondida.", reward: "Recuerdo: Marcapáginas estelar" },
  { id: "creative-lab", title: "Laboratorio de Ideas", tag: "CREATIVIDAD", description: "La comunidad está invitada a imaginar un invento, un juego o una obra artística para el mundo de Lumina.", reward: "Recuerdo: Insignia de creatividad" }
];
const imageUrl = (id: string) =>
  `https://raw.githubusercontent.com/Reaccionador2Jeje/ElemGirls/main/src/characters/${id}.svg`;

const stories: Record<string, { title: string; intro: string; choices: StoryChoice[] }> = {
  "EG-001": {
    title: "Una señal entre las estrellas",
    intro: "Lúmina-7 encuentra una pequeña señal luminosa cerca de la plaza de Lumina. Parece querer mostrar algo, pero no logra descifrarla.",
    choices: [
      { label: "Investigar la señal en equipo", response: "¡Buena idea! Lúmina-7 analiza la señal contigo y descubre un mapa de constelaciones. Le encanta trabajar en equipo.", points: 3 },
      { label: "Buscar pistas en la biblioteca", response: "En la biblioteca encuentran un antiguo atlas. Lúmina-7 agradece tu paciencia y curiosidad.", points: 2 },
      { label: "Observar primero desde lejos", response: "La señal cambia de forma suavemente. Lúmina-7 anota cada detalle antes de acercarse.", points: 1 }
    ]
  },
  "EG-006": {
    title: "El misterio del arroyo brillante",
    intro: "Aquelia nota que el arroyo de Lumina refleja estrellas incluso durante el día. Quiere averiguar por qué.",
    choices: [
      { label: "Tomar notas y comparar reflejos", response: "Aquelia se entusiasma con tu método. ¡El agua está reflejando minerales luminosos!", points: 3 },
      { label: "Preguntar a los vecinos", response: "Los vecinos cuentan una leyenda local. Aquelia disfruta escuchar distintas perspectivas.", points: 2 },
      { label: "Dibujar lo que vemos", response: "El dibujo ayuda a detectar un patrón. Aquelia guarda el boceto en su cuaderno.", points: 1 }
    ]
  },
  "EG-023": {
    title: "El nivel secreto de Pixella",
    intro: "Pixella está diseñando un nivel nuevo para su videojuego y necesita una idea inesperada para el desafío final.",
    choices: [
      { label: "Crear un acertijo cooperativo", response: "¡Un acertijo de dos pasos! Pixella lo prueba y celebra que el nivel ahora sea más divertido.", points: 3 },
      { label: "Añadir plataformas móviles", response: "Pixella ajusta el ritmo del nivel y apunta tu propuesta para la siguiente versión.", points: 2 },
      { label: "Diseñar un paisaje sorprendente", response: "El escenario queda precioso. Pixella añade luces y pequeños secretos por descubrir.", points: 1 }
    ]
  }
};

const fallbackStory = (character: Character) => ({
  title: `Una tarde con ${character.name}`,
  intro: `${character.name} te encuentra en una zona tranquila de Lumina. Tiene una idea para explorar ${character.group.toLowerCase()} y te invita a participar en una pequeña aventura.`,
  choices: [
    { label: "Explorar juntos y compartir ideas", response: `${character.name} se alegra de contar con tu ayuda. Descubren algo interesante y anotan la experiencia en su diario.`, points: 3 },
    { label: "Hacer preguntas y escuchar", response: `${character.name} te cuenta más sobre su mundo. La conversación deja una nueva pista para la próxima aventura.`, points: 2 },
    { label: "Proponer una pausa creativa", response: `${character.name} disfruta el momento tranquilo y guarda la idea para continuar después.`, points: 1 }
  ]
});

function App() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("Todos");
  const [selected, setSelected] = useState<Character | null>(null);
  const [bonds, setBonds] = useState<Bonds>(() => {
    try { return JSON.parse(localStorage.getItem("heartbound:bonds") || "{}") as Bonds; }
    catch { return {}; }
  });
  const [storyMessage, setStoryMessage] = useState("");
  const [storyStep, setStoryStep] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>("discover");
  const [journal, setJournal] = useState<JournalEntry[]>(() => { try { return JSON.parse(localStorage.getItem("heartbound:journal") || "[]") as JournalEntry[]; } catch { return []; } });

  useEffect(() => {
    fetch(catalogUrl)
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo cargar el catálogo.");
        return response.json() as Promise<Character[]>;
      })
      .then(setCharacters)
      .catch(() => setCharacters([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    localStorage.setItem("heartbound:bonds", JSON.stringify(bonds));
  }, [bonds]);
  useEffect(() => {
    localStorage.setItem("heartbound:journal", JSON.stringify(journal.slice(0, 200)));
  }, [journal]);

  const groups = useMemo(() => ["Todos", ...Array.from(new Set(characters.map((item) => item.group))).sort()], [characters]);
  const filtered = useMemo(() => characters.filter((character) => {
    const matchesQuery = `${character.name} ${character.id} ${character.group} ${character.personality}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (group === "Todos" || character.group === group);
  }), [characters, query, group]);

  const totalPoints = Object.values(bonds).reduce((sum, value) => sum + value, 0);
  const metCount = Object.keys(bonds).filter((id) => (bonds[id] || 0) > 0).length;
  const story = selected ? (stories[selected.id] || fallbackStory(selected)) : null;
  const bondLevel = (points: number) => points >= 12 ? "Gran amistad" : points >= 6 ? "Amistad cercana" : points > 0 ? "Conocidos" : "Por conocer";

  const followUpChoices = (character: Character): StoryChoice[] => [
    { label: "Seguir la pista misteriosa", response: character.name + " sigue las pequeñas señales y descubre un rincón secreto de Lumina. ¡La aventura termina con un nuevo recuerdo!", points: 3 },
    { label: "Invitar a más personajes", response: character.name + " reúne a más ElemGirls. Cada una aporta una idea y juntas resuelven el misterio.", points: 2 },
    { label: "Registrar el hallazgo", response: character.name + " dibuja un mapa y escribe lo aprendido. ¡Así otras personas podrán continuar la exploración!", points: 1 }
  ];
  const activeChoices = selected && storyStep > 0 ? followUpChoices(selected) : story?.choices || [];
  function chooseStory(choice: StoryChoice) {
    if (!selected) return;
    setBonds((current) => ({ ...current, [selected.id]: Math.min(30, (current[selected.id] || 0) + choice.points) }));
    setJournal((current) => [{ id: crypto.randomUUID(), characterId: selected.id, characterName: selected.name, title: storyStep === 0 ? story?.title || "Aventura en Lumina" : "Un nuevo descubrimiento", text: choice.response, createdAt: Date.now() }, ...current].slice(0, 200));
    setStoryMessage(choice.response);
  }
  function continueStory() {
    if (storyStep === 0) { setStoryStep(1); setStoryMessage(""); }
    else { setStoryStep(0); setStoryMessage(""); }
  }
  function joinEvent(event: (typeof events)[number]) {
    setJournal((current) => [{ id: crypto.randomUUID(), characterId: "LUMINA", characterName: "Lumina", title: event.title, text: event.description + " " + event.reward, createdAt: Date.now() }, ...current].slice(0, 200));
    setStoryMessage("¡Te has unido a " + event.title + "! El recuerdo quedó guardado en tu diario.");
  }

  function openCharacter(character: Character) {
    setSelected(character);
    setStoryMessage("");
    setStoryStep(0);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => { setActiveTab("discover"); setSelected(null); }}>
          <span className="brand-mark">♡</span>
          <span><strong>heartbound</strong><small>un mundo ElemGirls</small></span>
        </a>
        <div className="side-label">TU ESPACIO</div>
        <button className={activeTab === "discover" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("discover"); setSelected(null); }}>✦ <span>Descubrir</span></button>
        <button className={activeTab === "stories" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("stories"); setSelected(null); }}>▤ <span>Historias</span></button>
        <button className={activeTab === "collection" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("collection"); setSelected(null); }}>♡ <span>Mis vínculos</span></button>
        <button className={activeTab === "journal" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("journal"); setSelected(null); }}>▧ <span>Diario</span></button>
        <button className={activeTab === "events" ? "nav-item active" : "nav-item"} onClick={() => { setActiveTab("events"); setSelected(null); }}>✧ <span>Eventos</span></button>
        <div className="sidebar-bottom">
          <div className="mini-stat"><span className="mini-icon">✧</span><div><strong>{metCount} / {characters.length || "—"}</strong><small>personajes conocidos</small></div></div>
          <div className="sidebar-note">Un espacio para descubrir historias, compartir ideas y construir amistades.</div>
          <span className="version">HEARTBOUND 0.3.0 · PREVIEW</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">ELEM GIRLS <span>/</span> <b>{activeTab === "discover" ? "DESCUBRIR" : activeTab === "stories" ? "HISTORIAS" : activeTab === "collection" ? "MIS VÍNCULOS" : activeTab === "journal" ? "DIARIO" : "EVENTOS"}</b></div>
          <div className="top-actions"><span className="status-dot"></span> Tu progreso se guarda en este dispositivo</div>
        </header>

        {selected ? (
          <section className="profile-view">
            <button className="back-link" onClick={() => { setSelected(null); setStoryMessage(""); }}>← Volver al catálogo</button>
            <div className="profile-grid">
              <div className="profile-art" style={{ "--character-color": selected.color } as CSSProperties}>
                <div className="art-glow"></div>
                <img src={imageUrl(selected.id)} alt={selected.name} onError={(event) => { event.currentTarget.style.display = "none"; }} />
                <span className="art-emoji">{selected.emoji}</span>
                <span className="art-id">{selected.id}</span>
              </div>
              <div className="profile-info">
                <div className="eyebrow">PERSONAJE DEL UNIVERSO ELEM GIRLS</div>
                <h1>{selected.name}</h1>
                <p className="profile-subtitle">{selected.species} · {selected.group}</p>
                <p className="profile-description">{selected.description}</p>
                <div className="personality-chip">✧ {selected.personality}</div>
                <div className="bond-panel">
                  <div><span className="eyebrow">TU VÍNCULO</span><strong>{bondLevel(bonds[selected.id] || 0)}</strong></div>
                  <div className="bond-number">{bonds[selected.id] || 0}<small> / 30 pts</small></div>
                  <div className="progress-track"><span style={{ width: `${Math.min(100, ((bonds[selected.id] || 0) / 30) * 100)}%` }} /></div>
                </div>
              </div>
            </div>
            <section className="story-panel">
              <div className="story-heading"><div><span className="eyebrow">MODO HISTORIA · CAPÍTULO {selected.chapter}</span><h2>{story?.title}</h2></div><span className="story-symbol">✧</span></div>
              <p className="story-intro">{story?.intro}</p>
              {storyMessage ? (
                <div className="story-response"><span>✦</span><p>{storyMessage}</p><button onClick={continueStory}>{storyStep === 0 ? "Descubrir qué ocurre después →" : "Volver a comenzar ↻"}</button></div>
              ) : (
                <div className="choices"><span className="choice-label">{storyStep === 0 ? "PRIMERA DECISIÓN" : "SEGUNDA DECISIÓN · EL DESENLACE"}</span>{activeChoices.map((choice) => <button className="choice-button" key={choice.label} onClick={() => chooseStory(choice)}><span>{choice.label}</span><b>↗</b></button>)}</div>
              )}
            </section>
            <ChatPanel key={selected.id} character={selected} />
          </section>
        ) : (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span className="sparkle">✦</span> TU HISTORIA COMIENZA AQUÍ</div>
                <h1>{activeTab === "discover" ? <>Conoce un mundo<br /><em>lleno de historias.</em></> : activeTab === "stories" ? <>Pequeñas aventuras,<br /><em>grandes recuerdos.</em></> : activeTab === "collection" ? <>Cada amistad tiene<br /><em>su propia historia.</em></> : activeTab === "journal" ? <>Tus recuerdos,<br /><em>siempre contigo.</em></> : <>Lumina está viva,<br /><em>¡ven a explorar!</em></>}</h1>
                <p>{activeTab === "discover" ? "Descubre a las ElemGirls, conoce sus mundos y encuentra nuevas historias para explorar." : activeTab === "stories" ? "Elige un personaje del catálogo para continuar una aventura en Lumina." : activeTab === "collection" ? "Aquí aparecen los personajes con quienes ya compartiste alguna aventura." : activeTab === "journal" ? "Un registro de decisiones, descubrimientos y momentos que has vivido en Lumina." : "Participa en celebraciones, retos creativos y actividades narrativas del universo ElemGirls."}</p>
                <div className="hero-actions"><button className="primary-button" onClick={() => { setActiveTab("discover"); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }}>Explorar personajes <span>↗</span></button><span className="hero-caption">250 PERSONAJES · UN UNIVERSO</span></div>
              </div>
              <div className="hero-visual">
                <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
                <div className="hero-orb orb-back">✧</div><div className="hero-orb orb-front">♡</div>
                <span className="floating-star star-a">✦</span><span className="floating-star star-b">✧</span><span className="floating-star star-c">·</span>
                <div className="hero-visual-caption">LUMINA <span>—</span> UN LUGAR PARA DESCUBRIR</div>
              </div>
            </section>

            <section className="stats-row">
              <div className="stat-card"><span>✧</span><div><strong>{characters.length || "—"}</strong><small>ElemGirls en el catálogo</small></div></div>
              <div className="stat-card"><span>♡</span><div><strong>{metCount}</strong><small>Personajes conocidos</small></div></div>
              <div className="stat-card"><span>✦</span><div><strong>{totalPoints}</strong><small>Puntos de amistad</small></div></div>
            </section>

            {activeTab === "journal" ? (
              <section className="catalog-section journal-section">
                <div className="section-heading"><div><div className="eyebrow">TUS RECUERDOS DE LUMINA</div><h2>Diario de aventuras</h2><p>Las decisiones y eventos que has vivido quedan guardados aquí.</p></div><span className="section-count">{journal.length} RECUERDOS</span></div>
                {journal.length === 0 ? <div className="empty-state">Tu diario está esperando su primera aventura. Explora una ElemGirl o participa en un evento.</div> : <div className="journal-list">{journal.map((entry) => <article className="journal-entry" key={entry.id}><div className="journal-entry-mark">✧</div><div><span className="eyebrow">{entry.characterName} · {new Date(entry.createdAt).toLocaleString()}</span><h3>{entry.title}</h3><p>{entry.text}</p></div></article>)}</div>}
                <button className="chat-clear" onClick={() => setJournal([])} disabled={!journal.length}>Borrar diario</button>
              </section>
            ) : activeTab === "events" ? (
              <section className="catalog-section events-section">
                <div className="section-heading"><div><div className="eyebrow">ACTIVIDADES DE LA COMUNIDAD</div><h2>Eventos de Lumina</h2><p>Participa en actividades narrativas y guarda tus recuerdos en el diario.</p></div><span className="section-count">{events.length} EVENTOS</span></div>
                {storyMessage && <div className="event-confirmation">✦ {storyMessage}</div>}
                <div className="event-grid">{events.map((event) => <article className="event-card" key={event.id}><span className="eyebrow">{event.tag}</span><h3>{event.title}</h3><p>{event.description}</p><div className="event-reward">✧ {event.reward}</div><button className="primary-button" onClick={() => joinEvent(event)}>Participar <span>↗</span></button></article>)}</div>
              </section>
            ) : (
            <section className="catalog-section" id="catalog">
              <div className="section-heading"><div><div className="eyebrow">EL UNIVERSO TE ESPERA</div><h2>{activeTab === "collection" ? "Tus amistades" : "Descubre las ElemGirls"}</h2><p>{activeTab === "collection" ? "Personajes con quienes ya compartiste una historia." : "Cada personaje tiene su propio mundo, personalidad y aventura."}</p></div><span className="section-count">{filtered.length} RESULTADOS</span></div>
              <div className="filters">
                <div className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, elemento o ID..." /></div>
                <select value={group} onChange={(event) => setGroup(event.target.value)} aria-label="Filtrar por grupo">{groups.map((item) => <option key={item}>{item}</option>)}</select>
              </div>
              {loading ? <div className="empty-state">Preparando el universo de Lumina…</div> : (
                <div className="character-grid">
                  {filtered.filter((character) => activeTab !== "collection" || (bonds[character.id] || 0) > 0).slice(0, 60).map((character) => (
                    <button className="character-card" key={character.id} onClick={() => openCharacter(character)} style={{ "--character-color": character.color } as CSSProperties}>
                      <div className="character-art"><div className="character-halo"></div><img src={imageUrl(character.id)} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} /><span className="character-fallback">{character.emoji}</span><span className="character-code">{character.id}</span></div>
                      <div className="character-meta"><span>{character.group}</span><h3>{character.name}</h3><p>{character.personality}</p><div className="card-bottom"><span>{bondLevel(bonds[character.id] || 0)}</span><b>↗</b></div></div>
                    </button>
                  ))}
                </div>
              )}
              {!loading && filtered.length === 0 && <div className="empty-state">No encontramos personajes con esa búsqueda. Prueba otro nombre o grupo.</div>}
              {!loading && filtered.length > 60 && <p className="catalog-hint">Mostrando 60 de {filtered.length}. Usa el buscador o el filtro para encontrar otros personajes.</p>}
              {activeTab === "collection" && metCount === 0 && <div className="empty-state">Todavía no tienes vínculos. Descubre un personaje y comienza tu primera aventura.</div>}
            </section>
            )}
          </>
        )}
        <footer className="footer"><span>♡ HEARTBOUND</span><span>Un proyecto independiente del universo ElemGirls.</span><span>Hecho para historias y amistades.</span></footer>
      </main>
    </div>
  );
}

export default App;
