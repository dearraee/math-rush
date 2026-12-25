import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Globe2, Volume2, VolumeX, Star, Trophy,
  Menu, X, Sparkles, Gamepad2, CheckCircle2,
  Compass, Award, Clock, Heart, RotateCcw, Home,
  ShoppingBag, Coins, Lock
} from "lucide-react";

const characters = [
  { id:"zippy", name:"Zippy", role:"The speedy dragon", emoji:"🐉", color:"#dff2ff", price:0 },
  { id:"luma", name:"Luma", role:"The magical fairy", emoji:"🧚", color:"#ffe6f3", price:0 },
  { id:"rocco", name:"Rocco", role:"The brave explorer", emoji:"🦊", color:"#ffecd9", price:0 },
  { id:"newton", name:"Newton", role:"The clever owl", emoji:"🦉", color:"#eee8ff", price:500 },
  { id:"bolt", name:"Bolt", role:"The cheerful hero", emoji:"🐥", color:"#fff5c9", price:500 },
  { id:"momo", name:"Momo", role:"The patient turtle", emoji:"🐢", color:"#e2f6df", price:500 }
];

const games = [
  { name:"Math Challenge", emoji:"🧠", color:"#e2f2ff", description:"Solve maths questions before time runs out.", tag:"Think fast!" },
  { name:"Math Racing", emoji:"🏎️", color:"#e2f2ff", description:"Answer correctly to speed towards the finish line.", tag:"Speed & numbers" },
  { name:"Balloon Pop", emoji:"🎈", color:"#ffe7f2", description:"Find the correct answer and pop its balloon.", tag:"Tap the answer" },
  { name:"Number Match", emoji:"🧩", color:"#eee9ff", description:"Match each maths question with its answer.", tag:"Match the pairs" },
  { name:"Math Treasure Hunt", emoji:"🗺️", color:"#e4f5df", description:"Solve clues to find hidden treasure.", tag:"Explore & solve" },
  { name:"Math Escape", emoji:"🔐", color:"#fff0d8", description:"Solve puzzles to unlock the exit door.", tag:"Crack the code" }
];

const worldLevels = [
  { number:1, name:"Addition Trail", operation:"+", difficulty:"beginner", emoji:"➕" },
  { number:2, name:"Subtraction Bridge", operation:"-", difficulty:"beginner", emoji:"➖" },
  { number:3, name:"Multiplication Grove", operation:"×", difficulty:"beginner", emoji:"✖️" },
  { number:4, name:"Division Falls", operation:"÷", difficulty:"beginner", emoji:"➗" },
  { number:5, name:"Champion Castle", operation:"+", difficulty:"intermediate", emoji:"🏰" }
];
const speedyLevels = [
  { number:1, name:"Rookie Racer", emoji:"🚦", difficulty:"beginner" },
  { number:2, name:"Speed Challenge", emoji:"🏁", difficulty:"beginner" },
  { number:3, name:"City Sprint", emoji:"🌆", difficulty:"intermediate" },
  { number:4, name:"Turbo Race", emoji:"🚀", difficulty:"intermediate" },
  { number:5, name:"Grand Champion", emoji:"🏆", difficulty:"advanced" }
];

const TOTAL_QUESTIONS = 15;
const GAME_TIME = 120;
const STARTING_LIVES = 5;
function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function makeQuestion(operation, difficulty) {
  const ranges = {
    beginner:[1,10],
    intermediate:[10,50],
    advanced:[20,100]
  };

  const [min,max] = ranges[difficulty];
  const random = (a,b) => Math.floor(Math.random() * (b-a+1)) + a;

  let a = random(min,max);
  let b = random(min,max);
  let answer;
  let symbol = operation;

  if (operation === "+") {
    answer = a + b;
  } else if (operation === "-") {
    if (b > a) [a,b] = [b,a];
    answer = a - b;
  } else if (operation === "×") {
    const limit = difficulty === "beginner" ? 10 : difficulty === "intermediate" ? 15 : 20;
    a = random(2,limit);
    b = random(2,limit);
    answer = a * b;
  } else {
    b = random(2,difficulty === "beginner" ? 10 : 15);
    answer = random(2,difficulty === "beginner" ? 10 : 20);
    a = b * answer;
  }

  const choices = new Set([answer]);

  while (choices.size < 4) {
    const offset = random(1,10);
    const wrong = Math.max(0,answer + (Math.random() < 0.5 ? offset : -offset));
    choices.add(wrong);
  }

  return {
    text:`${a} ${symbol} ${b}`,
    answer,
    choices:[...choices].sort(() => Math.random() - 0.5)
  };
}

const makeSpeedyQuestion = (difficulty) => {
  const operations = ["+", "-", "×", "÷"];
  const randomOperation =
    operations[Math.floor(Math.random() * operations.length)];

  return makeQuestion(randomOperation, difficulty);
};

function App() {
  const [language,setLanguage] = useState("EN");
  const [page,setPage] = useState("home");
  const [nickname,setNickname] = useState(() => localStorage.getItem("mathrush-nickname") || "Math Explorer");
  const [selectedCharacter,setSelectedCharacter] = useState(() => localStorage.getItem("mathrush-character") || "zippy");
  const [soundOn,setSoundOn] = useState(true);
  const [mobileMenu,setMobileMenu] = useState(false);
  const [showAccess,setShowAccess] = useState(false);
  const [notice,setNotice] = useState("");
  const [operation,setOperation] = useState("+");
  const [difficulty,setDifficulty] = useState("beginner");
  const [currentLevel,setCurrentLevel] = useState(null);
  const [currentWorld,setCurrentWorld] = useState("green");
  
const isPerQuestionTimer =
  currentWorld === "speedy" ||
  difficulty === "advanced" ||
  (difficulty === "intermediate" &&
    ["×", "÷", "*", "/"].includes(operation));  const [gameState,setGameState] = useState("setup");
  const [question,setQuestion] = useState(null);
  const [score,setScore] = useState(0);
  const [lives,setLives] = useState(STARTING_LIVES);
  const [timeLeft,setTimeLeft] = useState(GAME_TIME);
  const [correctAnswers,setCorrectAnswers] = useState(0);
  const [questionsAnswered,setQuestionsAnswered] = useState(0);
  const [raceProgress,setRaceProgress] = useState(0);
  const [answered,setAnswered] = useState(false);
  const [lastAnswerCorrect,setLastAnswerCorrect] = useState(null);
  const [resultProcessed,setResultProcessed] = useState(false);
  const [earnedCoins,setEarnedCoins] = useState(0);

  const [coins,setCoins] = useState(() => readStorage("mathrush-coins",0));
  const [ownedCharacters,setOwnedCharacters] = useState(() => readStorage("mathrush-owned-characters",["zippy","luma","rocco"]));
  const [progress,setProgress] = useState(() => readStorage("mathrush-greenvalley-progress",{
    unlockedLevel:1,
    bestStars:{}
  }));

    const [speedyProgress,setSpeedyProgress] = useState(() =>
    readStorage("mathrush-speedycity-progress",{
      unlockedLevel:1,
      bestStars:{}
    })
  );

  const character = useMemo(
    () => characters.find(c => c.id === selectedCharacter) || characters[0],
    [selectedCharacter]
  );

  const isBM = language === "BM";
  const stars = score >= 150 ? 3 : score >= 70 ? 2 : score > 0 ? 1 : 0;
const currentLevelInfo = currentWorld === "speedy"
  ? speedyLevels.find(l => l.number === currentLevel)
  : worldLevels.find(l => l.number === currentLevel);
  useEffect(() => {
    localStorage.setItem("mathrush-coins",JSON.stringify(coins));
  },[coins]);

  useEffect(() => {
    localStorage.setItem("mathrush-owned-characters",JSON.stringify(ownedCharacters));
  },[ownedCharacters]);

  useEffect(() => {
    localStorage.setItem("mathrush-greenvalley-progress",JSON.stringify(progress));
  },[progress]);

    useEffect(() => {
    localStorage.setItem("mathrush-speedycity-progress",JSON.stringify(speedyProgress));
  },[speedyProgress]);

  useEffect(() => {
    localStorage.setItem("mathrush-character",selectedCharacter);
  },[selectedCharacter]);

  const go = (next) => {
    setPage(next);
    setMobileMenu(false);
    window.scrollTo({top:0,behavior:"smooth"});
  };

  const selectLevel = (levelNumber) => {
    if (levelNumber > progress.unlockedLevel) return;

    const level = worldLevels.find(l => l.number === levelNumber);
    if (!level) return;

    setCurrentWorld("green");
    setCurrentLevel(levelNumber);
    setOperation(level.operation);
    setDifficulty(level.difficulty);
    setGameState("setup");
    go("challenge");
  };

  const selectSpeedyLevel = (levelNumber) => {
    if (levelNumber > speedyProgress.unlockedLevel) return;

    const level = speedyLevels.find(l => l.number === levelNumber);
    if (!level) return;

    setCurrentWorld("speedy");
    setCurrentLevel(levelNumber);
    setOperation("+");
    setDifficulty(level.difficulty);
    setGameState("setup");
    go("challenge");
  };

  const startGame = () => {
    setScore(0);
    setLives(STARTING_LIVES);
    setTimeLeft(GAME_TIME);
    setCorrectAnswers(0);
    setQuestionsAnswered(0);
    setRaceProgress(0);
    setAnswered(false);
    setLastAnswerCorrect(null);
    setEarnedCoins(0);
    setResultProcessed(false);

    setQuestion(
      currentWorld === "speedy"
        ? makeSpeedyQuestion(difficulty)
        : makeQuestion(operation,difficulty)
    );

    setGameState("playing");
    go("challenge");
  };

const answerQuestion = (choice) => {
  if (answered || gameState !== "playing" || !question) return;

  setAnswered(true);

  const isCorrect = choice === question.answer;
  const nextQuestionCount = questionsAnswered + 1;

  setLastAnswerCorrect(isCorrect);
  setQuestionsAnswered(nextQuestionCount);

  if (isCorrect) {
    const points = difficulty === "beginner" ? 10 : difficulty === "intermediate" ? 15 : 20;
    setScore(prev => prev + points);
    setCorrectAnswers(prev => prev + 1);
    if (isCorrect) {
  const points = difficulty === "beginner" ? 10 : difficulty === "intermediate" ? 15 : 20;
  setScore(prev => prev + points);
  setCorrectAnswers(prev => prev + 1);

  if (currentWorld === "speedy") {
    setRaceProgress(prev => Math.min(100, prev + (100 / TOTAL_QUESTIONS)));
  }
}
  } else {
    setLives(prev => Math.max(0, prev - 1));
  }

  const willLoseLastLife = !isCorrect && lives <= 1;
  const completedQuestions = nextQuestionCount >= TOTAL_QUESTIONS;

  if (willLoseLastLife || completedQuestions) {
    setTimeout(() => setGameState("result"), 550);
    return;
  }

  setTimeout(() => {
setQuestion(
  currentWorld === "speedy"
    ? makeSpeedyQuestion(difficulty)
    : makeQuestion(operation, difficulty)
);
    if (isPerQuestionTimer) {
      setTimeLeft(GAME_TIME);
    }

    setAnswered(false);
    setLastAnswerCorrect(null);
  }, 550);
};


useEffect(() => {
  if (page !== "challenge" || gameState !== "playing" || answered) return;

  if (timeLeft <= 0) {
    if (!isPerQuestionTimer) {
      setGameState("result");
      return;
    }

    setAnswered(true);
    setLastAnswerCorrect(false);
    setLives(prev => Math.max(0, prev - 1));
    setQuestionsAnswered(prev => prev + 1);

    if (lives <= 1 || questionsAnswered + 1 >= TOTAL_QUESTIONS) {
      setTimeout(() => setGameState("result"), 550);
      return;
    }

    setTimeout(() => {
      setQuestion(
  currentWorld === "speedy"
    ? makeSpeedyQuestion(difficulty)
    : makeQuestion(operation, difficulty)
);
      setTimeLeft(GAME_TIME);
      setAnswered(false);
      setLastAnswerCorrect(null);
    }, 550);

    return;
  }

  const timer = setTimeout(() => {
    setTimeLeft(prev => prev - 1);
  }, 1000);

  return () => clearTimeout(timer);

}, [
  page,
  gameState,
  answered,
  timeLeft,
  isPerQuestionTimer,
  lives,
  questionsAnswered,
  operation,
  difficulty
]);

  useEffect(() => {
    if (gameState !== "result" || resultProcessed) return;

    const completed = questionsAnswered >= TOTAL_QUESTIONS && lives > 0;
    const bonus = correctAnswers * 5 + (completed ? 20 : 0) + (stars === 3 ? 10 : 0);

    setEarnedCoins(bonus);
    setCoins(prev => prev + bonus);

    if (currentLevel) {
      const updateProgress = (prev) => {
        const oldBest = prev.bestStars[currentLevel] || 0;
        const newBest = Math.max(oldBest, stars);
        const unlockNext = stars >= 2 && currentLevel < 5;

        return {
          unlockedLevel: unlockNext
            ? Math.max(prev.unlockedLevel, currentLevel + 1)
            : prev.unlockedLevel,
          bestStars: {
            ...prev.bestStars,
            [currentLevel]: newBest
          }
        };
      };

      if (currentWorld === "speedy") {
        setSpeedyProgress(updateProgress);
      } else {
        setProgress(updateProgress);
      }
    }

    setResultProcessed(true);
  }, [
    gameState,
    resultProcessed,
    questionsAnswered,
    lives,
    correctAnswers,
    stars,
    currentLevel,
    currentWorld
  ]);

  const enterGuest = () => {
    const name = nickname.trim() || "Math Explorer";
    localStorage.setItem("mathrush-nickname",name);
    localStorage.setItem("mathrush-mode","guest");
    setNickname(name);
    setShowAccess(false);
    go("dashboard");
  };

  const openGame = (name) => {
    if (name === "Math Challenge") {
      setCurrentLevel(null);
      setGameState("setup");
      go("challenge");
    } else {
      setNotice(isBM ? "Permainan ini akan datang tidak lama lagi!" : "This game is coming soon!");
    }
  };


const buyCharacter = (item) => {
  if (ownedCharacters.includes(item.id)) {
    setSelectedCharacter(item.id);
    setNotice(isBM ? `${item.name} dipilih!` : `${item.name} selected!`);
    return;
  }

  if (coins < item.price) {
    setNotice(isBM ? "Coins awak tidak mencukupi!" : "You do not have enough coins!");
    return;
  }

  setCoins(prev => prev - item.price);
  setOwnedCharacters(prev => [...prev, item.id]);
  setSelectedCharacter(item.id);

  setNotice(
    isBM
      ? `🎉 CHARACTER UNLOCKED! ${item.name} kini milik awak!`
      : `🎉 CHARACTER UNLOCKED! ${item.name} is now yours!`
  );
};

  const renderCharacterCards = () => (
    <div className="character-grid large">
      {characters.map(c => {
        const owned = ownedCharacters.includes(c.id);
        const selected = selectedCharacter === c.id;

        return (
          <button
            key={c.id}
            className={"character-card " + (selected ? "character-selected" : "")}
            onClick={() => owned ? setSelectedCharacter(c.id) : go("shop")}
          >
            <span className="character-emoji" style={{background:c.color}}>{c.emoji}</span>
            <b>{c.name}</b>
            <small>{c.role}</small>
            {selected && <span className="selected-chip"><CheckCircle2 size={12}/> Selected</span>}
            {!owned && <span className="selected-chip"><Lock size={12}/> {c.price} coins</span>}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => go("home")}>
          <span className="brand-mark">✦</span>
          <span>MATH <b>RUSH</b><small>ADVENTURE ACADEMY</small></span>
        </button>

        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <button className={page === "home" ? "nav-link active" : "nav-link"} onClick={() => go("home")}>{isBM ? "Utama" : "Home"}</button>
          <button className={page === "games" ? "nav-link active" : "nav-link"} onClick={() => go("games")}>{isBM ? "Permainan" : "Games"}</button>
          <button className={page === "worlds" ? "nav-link active" : "nav-link"} onClick={() => go("worlds")}>{isBM ? "Peta Dunia" : "World Map"}</button>
          <button className={page === "dashboard" ? "nav-link active" : "nav-link"} onClick={() => go("dashboard")}>Dashboard</button>
          <button className={page === "shop" ? "nav-link active" : "nav-link"} onClick={() => go("shop")}>{isBM ? "Kedai" : "Shop"}</button>
        </nav>

        <div className="top-actions">
          <span className="guest-pill"><Coins size={14}/> {coins}</span>
          <button className="icon-btn" onClick={() => setLanguage(isBM ? "EN" : "BM")}><Globe2 size={17}/>{language}</button>
          <button className="icon-btn sound-btn" onClick={() => setSoundOn(!soundOn)}>{soundOn ? <Volume2 size={18}/> : <VolumeX size={18}/>}</button>
          <button className="primary small" onClick={() => setShowAccess(true)}>{isBM ? "Mula bermain" : "Play now"} <ArrowRight size={16}/></button>
          <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X/> : <Menu/>}</button>
        </div>
      </header>

      {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}

      <main>
        {page === "home" && (
          <div className="home-page">
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><Sparkles size={15}/> THE WORLD OF NUMERIA</div>
                <h1>{isBM ? "Sedikit matematik." : "A little maths."}<br/><span>{isBM ? "Pengembaraan hebat." : "A big adventure."}</span></h1>
                <p>{isBM ? "Teroka dunia ajaib, pilih karakter dan jadikan matematik satu pengembaraan!" : "Explore magical worlds, meet your character and make every maths challenge an adventure."}</p>
                <div className="hero-buttons">
                  <button className="primary" onClick={() => setShowAccess(true)}>{isBM ? "Mulakan pengembaraan" : "Start adventure"} <ArrowRight size={18}/></button>
                  <button className="secondary" onClick={() => go("games")}><Compass size={17}/>{isBM ? "Lihat permainan" : "Explore games"}</button>
                </div>
                <div className="hero-proof"><span>🧠 Learn</span><i/><span>🎮 Play</span><i/><span>🏆 Achieve</span></div>
              </div>
              <div className="hero-art">
                <div className="sun-orbit"></div><div className="cloud cloud-one"></div><div className="cloud cloud-two"></div>
                <div className="floating-star star-one">✦</div><div className="floating-star star-two">✧</div>
                <div className="island island-back"><span>🏰</span></div>
                <div className="island island-front"><span>🌳</span><span>🏡</span><span>🌈</span></div>
                <div className="hero-mascot">{character.emoji}<span className="mascot-spark">✦</span></div>
                <div className="hero-caption"><b>Welcome to Numeria!</b><small>Think Fast, Answer Smart!</small></div>
              </div>
            </section>

            <section className="stats-strip">
              <div><span className="stat-icon">🌟</span><b>6</b><small>Adventure worlds</small></div>
              <div><span className="stat-icon">🎮</span><b>6</b><small>Mini games</small></div>
              <div><span className="stat-icon">🐉</span><b>6</b><small>Friendly characters</small></div>
              <div><span className="stat-icon">📚</span><b>3</b><small>Learning levels</small></div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div><div className="eyebrow">MEET YOUR TEAM</div><h2>{isBM ? "Pilih teman pengembaraan" : "Choose your companion"}</h2></div>
                <button className="text-link" onClick={() => go("shop")}>Character Shop <ArrowRight size={16}/></button>
              </div>
              {renderCharacterCards()}
            </section>
          </div>
        )}

        {page === "games" && (
          <div className="content-page">
            <div className="page-heading"><div className="eyebrow">PLAY & LEARN</div><h1>{isBM ? "Pilih permainan" : "Pick your next challenge"}</h1><p>{isBM ? "Pilih permainan dan mula belajar sambil bermain." : "Choose a game and start learning through play."}</p></div>
            <div className="game-grid">
              {games.map(g => <GameCard key={g.name} game={g} onClick={() => openGame(g.name)}/>)}
            </div>
          </div>
        )}

        {page === "dashboard" && (
          <div className="content-page">
            <div className="page-heading"><div className="eyebrow">PLAYER SPACE</div><h1>{isBM ? "Pengembaraan awak" : "Your adventure"}</h1><p>Welcome back, {nickname}!</p></div>
            <div className="dashboard-profile">
              <div className="profile-avatar" style={{background:character.color}}>{character.emoji}</div>
              <div className="profile-info"><span>EXPLORER PROFILE</span><h2>{nickname}</h2><small>{character.name} · {character.role}</small></div>
              <span className="guest-pill">GUEST MODE</span>
            </div>

<div className="dashboard-stats">
  <div><Coins/><b>{coins}</b><small>Coins</small></div>
  <div><Award/><b>{Object.values(progress.bestStars).reduce((a,b) => a+b,0)}</b><small>Total stars</small></div>
  <div><Trophy/><b>{progress.unlockedLevel}/5</b><small>Levels unlocked</small></div>
</div>

<div className="dashboard-explore-buttons">
  <button
    className="primary"
    onClick={() => {
      setCurrentWorld("green");
      go("worlds");
    }}
  >
    <Gamepad2 size={18}/> Explore Green Valley
  </button>

  <button
    className="primary"
    onClick={() => {
      setCurrentWorld("speedy");
      go("worlds");
    }}
  >
    <Gamepad2 size={18}/> Explore Speedy City
  </button>
</div>
</div>
)}

{page === "characters" && (
  <div className="content-page">
    <div className="page-heading">
      <div className="eyebrow">YOUR COMPANION</div>
      <h1>Choose your character</h1>
    </div>
    {renderCharacterCards()}
  </div>
)}



        {page === "shop" && (
          <div className="content-page character-shop-page">
            <div className="page-heading">
              <div className="eyebrow"><ShoppingBag size={15}/> CHARACTER SHOP</div>
              <h1>{isBM ? "Kedai Karakter" : "Character Shop"}</h1>
              <p>
                {isBM
                  ? "Gunakan coins untuk mendapatkan teman pengembaraan baharu!"
                  : "Use your coins to unlock new adventure companions!"}
              </p>
              <h2>🪙 {coins} Coins</h2>
            </div>

            <div className="character-grid large">
              {characters.map(c => {
                const owned = ownedCharacters.includes(c.id);
                const selected = selectedCharacter === c.id;

                return (
                  <div
                    className={`character-card ${selected ? "selected-character" : ""}`}
                    key={c.id}
                  >
                    <span
                      className="character-emoji"
                      style={{background:c.color}}
                    >
                      {c.emoji}
                    </span>

                    <b>{c.name}</b>
                    <small>{c.role}</small>

                    <span className={`character-status ${owned ? "owned" : "locked"}`}>
                      {owned
                        ? "✓ OWNED"
                        : c.price === 0
                          ? "FREE"
                          : `${c.price} COINS`}
                    </span>

                    <button
                      className={owned ? "secondary" : "primary"}
                      style={{marginTop:10}}
                      onClick={() => buyCharacter(c)}
                    >
                      {owned
                        ? selected ? "Selected ✓" : "Select"
                        : `🪙 ${c.price} · Buy`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {page === "challenge" && (
          <div className="content-page challenge-page">
            <button className="text-link challenge-back" onClick={() => currentLevel ? go("worlds") : go("games")}><Home size={16}/> {isBM ? "Kembali" : "Back"}</button>

            {gameState === "setup" && (
              <div className="challenge-panel">
                <div className="challenge-mascot">{character.emoji}</div>
                <div className="eyebrow">🧠 MATH RUSH MINI GAME</div>
                <h1>{currentLevelInfo ? currentLevelInfo.name : (isBM ? "Cabaran Matematik" : "Math Challenge")}</h1>
                <p>{isBM ? "Sediakan diri untuk cabaran matematik!" : "Get ready for your maths challenge!"}</p>

                {currentLevelInfo ? (
                  <div className="challenge-rules">
                    <span>{currentLevelInfo.emoji} {currentLevelInfo.operation}</span>
                    <span>🌱 {currentLevelInfo.difficulty}</span>
                  </div>
                ) : (
                  <>
                    <h3>{isBM ? "Pilih operasi" : "Choose operation"}</h3>
                    <div className="operation-options">
                      {[
                        {value:"+",label:"Addition",bm:"Tambah",emoji:"➕"},
                        {value:"-",label:"Subtraction",bm:"Tolak",emoji:"➖"},
                        {value:"×",label:"Multiplication",bm:"Darab",emoji:"✖️"},
                        {value:"÷",label:"Division",bm:"Bahagi",emoji:"➗"}
                      ].map(item => (
                        <button key={item.value} className={operation === item.value ? "option-card chosen" : "option-card"} onClick={() => setOperation(item.value)}>
                          <span>{item.emoji}</span><b>{isBM ? item.bm : item.label}</b>
                        </button>
                      ))}
                    </div>
                    <h3>{isBM ? "Pilih tahap" : "Choose difficulty"}</h3>
                    <div className="level-options">
                      <button className={difficulty === "beginner" ? "level-card chosen" : "level-card"} onClick={() => setDifficulty("beginner")}><span>🌱</span><b>Beginner</b><small>Age 5–7</small></button>
                      <button className={difficulty === "intermediate" ? "level-card chosen" : "level-card"} onClick={() => setDifficulty("intermediate")}><span>🚀</span><b>Intermediate</b><small>Age 8–10</small></button>
                      <button className={difficulty === "advanced" ? "level-card chosen" : "level-card"} onClick={() => setDifficulty("advanced")}><span>🪐</span><b>Advanced</b><small>Age 11–12</small></button>
                    </div>
                  </>
                )}

                <div className="challenge-rules">
                  <span>📝 {TOTAL_QUESTIONS} questions</span>
                  <span>⏱️ {GAME_TIME} seconds</span>
                  <span>❤️ {STARTING_LIVES} lives</span>
                </div>
                <button className="primary challenge-start" onClick={startGame}>{isBM ? "Mula cabaran" : "Start challenge"} <ArrowRight size={18}/></button>
              </div>
            )}

            {gameState === "playing" && question && (
              <div className="challenge-panel play-panel">
                <div className="play-topline">
                  <span><Clock size={18}/> {timeLeft}s</span>
                  <span><Heart size={18}/> {lives} {isBM ? "nyawa" : "lives"}</span>
                  <span><Star size={18}/> {score}</span>
                </div>
                {currentWorld === "speedy" && (
  <div className="race-track">
    <div className="race-track-label">
      🏁 {isBM ? "PERLUMBAAN" : "RACE"}
    </div>

    <div className="race-road">
      <div
        className="race-car"
        style={{ left: `${raceProgress}%` }}
      >
        🏎️
      </div>
      <span className="race-start">START</span>
      <span className="race-finish">🏁</span>
    </div>

    <p className="race-progress-text">
      {Math.round(raceProgress)}%
    </p>
    {raceProgress >= 100 && (
  <div className="race-finish-message">
    🏆 {isBM ? "PERLUMBAAN DIMENANGI!" : "RACE WON!"}
  </div>
)}
  </div>
)}
                <div className="timer-track"><div className="timer-fill" style={{width:`${(timeLeft/GAME_TIME)*100}%`}}/></div>
                <div className="eyebrow">{isBM ? "SOALAN MATEMATIK" : "MATH QUESTION"}</div>
                <p>{isBM ? `Soalan ${questionsAnswered+1} daripada ${TOTAL_QUESTIONS}` : `Question ${questionsAnswered+1} of ${TOTAL_QUESTIONS}`}</p>
                <h1 className="question-text">{question.text} = ?</h1>
                <p>{isBM ? "Pilih jawapan yang betul!" : "Choose the correct answer!"}</p>
                <div className="answer-grid">
                  {question.choices.map((choice,index) => (
                    <button key={index} disabled={answered} className="answer-option" onClick={() => answerQuestion(choice)}>{choice}</button>
                  ))}
                </div>
                <div className="play-feedback">
                  {answered
                    ? lastAnswerCorrect
                      ? (isBM ? "Betul! Bagus! ⭐" : "Correct! Well done! ⭐")
                      : (isBM ? `Belum tepat. Jawapan: ${question.answer}` : `Not quite. Answer: ${question.answer}`)
                    : (isBM ? "Teruskan, awak boleh buat!" : "Keep going, you can do it!")}
                </div>
              </div>
            )}

            {gameState === "result" && (
              <div className="challenge-panel result-panel">
                <div className="result-trophy">{stars === 0 ? "💪" : "🏆"}</div>
                <div className="eyebrow">CHALLENGE COMPLETE</div>
<h1>
  {questionsAnswered >= TOTAL_QUESTIONS
    ? (isBM ? "Tahniah! Level selesai!" : "Victory!")
    : (isBM ? "Permainan tamat!" : "Game Over!")}
</h1>                <p>{questionsAnswered >= TOTAL_QUESTIONS ? "Level completed!" : "Great effort! Keep practising!"}</p>
                <div className="result-score">{score}<small>POINTS</small></div>
                <div className="result-stars">
                  {[1,2,3].map(n => <Star key={n} fill={n <= stars ? "#ffbf38" : "none"} color={n <= stars ? "#ffbf38" : "#cbd2df"} size={35}/>)}
                </div>
                <div className="result-stats">
                  <div><b>{correctAnswers}</b><small>Correct answers</small></div>
                  <div><b>{questionsAnswered-correctAnswers}</b><small>Mistakes</small></div>
                  <div><b>{GAME_TIME-timeLeft}s</b><small>Time used</small></div>
                </div>
                <div className="challenge-rules">
                  <span>🪙 +{earnedCoins} Coins</span>
                  <span>📝 {questionsAnswered}/{TOTAL_QUESTIONS}</span>
                </div>
                {currentLevel && stars >= 2 && currentLevel < 5 && (
                  <p>🎉 Next level unlocked!</p>
                )}
                {currentLevel && stars < 2 && (
                  <p>🔒 Get at least 2 stars to unlock the next level.</p>
                )}
                <button className="primary challenge-start" onClick={startGame}><RotateCcw size={18}/> {isBM ? "Main lagi" : "Play again"}</button>
                {currentLevel && currentLevel < 5 && progress.unlockedLevel > currentLevel && (
                  <button className="secondary" onClick={() => selectLevel(currentLevel+1)}>Next Level <ArrowRight size={16}/></button>
                )}
                <button className="secondary" onClick={() => currentLevel ? go("worlds") : go("games")}>{isBM ? "Kembali" : "Back"}</button>
              </div>
            )}
          </div>
        )}

{page === "worlds" && (
  <div className="content-page world-map-page">
    <div className="page-heading">
      <div className="eyebrow">🗺️ EXPLORE NUMERIA</div>
      <h1>{isBM ? "Peta Pengembaraan" : "Adventure World Map"}</h1>
      <p>{isBM ? "Teroka dunia dan lengkapkan misi untuk membuka kawasan baharu!" : "Explore new worlds and complete missions to unlock new areas!"}</p>
    </div>

    {/* WORLD 1 - GREEN VALLEY */}
    <div className={`level-map green-valley-map ${currentWorld === "green" ? "world-selected" : ""}`}>
      {currentWorld === "green" && (
  <div className="world-selected-badge">✓ SELECTED</div>
)}
      <div className="map-world-title">
        <h2>🌱 Green Valley</h2>
        <p>{isBM ? "Mulakan pengembaraan matematik!" : "Start your math adventure!"}</p>
      </div>

      
<div className="level-path">
  <svg className="level-route" viewBox="0 0 500 330" preserveAspectRatio="none">
    <path
      d="M135 20 C260 35 365 45 365 92.5 S260 155 135 165 S260 230 365 237.5 S260 300 135 310"
      fill="none"
      stroke="#fff5c5"
      strokeWidth="9"
      strokeDasharray="13 12"
      strokeLinecap="round"
    />
  </svg>

  {worldLevels.map(level => {
    const unlocked = level.number <= progress.unlockedLevel;
    const best = progress.bestStars[level.number] || 0;
    const points = [
      { x: 135, y: 20 },
      { x: 365, y: 92.5 },
      { x: 135, y: 165 },
      { x: 365, y: 237.5 },
      { x: 135, y: 310 }
    ];
    const point = points[level.number - 1];

    return (
      <button
        key={level.number}
        className={`level-node ${level.number === 1 ? "level-one" : ""} ${!unlocked ? "locked" : ""}`}
        style={{
          left: `${point.x / 5}%`,
          top: `${point.y / 330 * 100}%`
        }}
        disabled={!unlocked}
        onClick={() => selectLevel(level.number)}
        title={level.name}
      >
        <span>{unlocked ? (best ? "⭐" : level.emoji) : "🔒"}</span>
        <b>{level.number}</b>
        {best > 0 && <small>{best}★</small>}
      </button>
    );
  })}

  <div className="map-finish">🏰</div>
</div>

      <p style={{textAlign:"center",fontWeight:800}}>
        Unlocked: {progress.unlockedLevel}/5
      </p>
    </div>

    {/* WORLD 2 - SPEEDY CITY */}
<div className={`level-map speedy-city-map ${currentWorld === "speedy" ? "world-selected" : ""}`}>
  {currentWorld === "speedy" && (
    <div className="world-selected-badge">✓ SELECTED</div>
  )}
      <div className="map-world-title">
        <h2>🏎️ Speedy City</h2>
        <p>{isBM ? "Pecut ke garisan penamat dengan kepantasan matematik!" : "Race to the finish with your math skills!"}</p>
      </div>

      
<div className="level-path">
  <svg className="level-route" viewBox="0 0 500 330" preserveAspectRatio="none">
    <path
      d="M135 20 C260 35 365 45 365 92.5 S260 155 135 165 S260 230 365 237.5 S260 300 135 310"
      fill="none"
      stroke="#34495e"
      strokeWidth="9"
      strokeDasharray="13 12"
      strokeLinecap="round"
    />
  </svg>

  {speedyLevels.map(level => {
    const unlocked = level.number <= speedyProgress.unlockedLevel;
    const best = speedyProgress.bestStars[level.number] || 0;
    const points = [
      { x: 135, y: 20 },
      { x: 365, y: 92.5 },
      { x: 135, y: 165 },
      { x: 365, y: 237.5 },
      { x: 135, y: 310 }
    ];
    const point = points[level.number - 1];

    return (
      <button
        key={level.number}
        className={`level-node ${level.number === 1 ? "level-one" : ""} ${!unlocked ? "locked" : ""}`}
        style={{
          left: `${point.x / 5}%`,
          top: `${point.y / 330 * 100}%`
        }}
        disabled={!unlocked}
        onClick={() => selectSpeedyLevel(level.number)}
        title={level.name}
      >
        <span>{unlocked ? (best ? "⭐" : level.emoji) : "🔒"}</span>
        <b>{level.number}</b>
        {best > 0 && <small>{best}★</small>}
      </button>
    );
  })}

  <div className="map-finish">🏁</div>
</div>

      <p style={{textAlign:"center",fontWeight:800}}>
        Unlocked: {speedyProgress.unlockedLevel}/5
      </p>
    </div>
  </div>
)}
        {page === "rewards" && (
          <div className="content-page">
            <div className="page-heading"><h1>Rewards</h1><p>Complete challenges to earn stars and coins.</p></div>
            <div className="dashboard-stats">
              <div><Coins/><b>{coins}</b><small>Coins</small></div>
              <div><Star/><b>{Object.values(progress.bestStars).reduce((a,b) => a+b,0)}</b><small>Stars</small></div>
              <div><Trophy/><b>{progress.unlockedLevel}/5</b><small>Levels unlocked</small></div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="footer-brand">✦ MATH RUSH</div>
        <p>Think Fast, Answer Smart!</p>
        <small>Made for curious minds · Ages 5–12</small>
      </footer>

      {showAccess && (
        <div className="modal-backdrop" onClick={() => setShowAccess(false)}>
          <div className="access-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowAccess(false)}><X/></button>
            <div className="modal-mascot">{character.emoji}</div>
            <div className="eyebrow">WELCOME, EXPLORER!</div>
            <h2>{isBM ? "Bagaimana awak mahu bermain?" : "How would you like to play?"}</h2>
            <div className="access-choice"><div className="access-icon">🎮</div><div><b>Play as guest</b><p>Use a nickname to start your adventure.</p></div></div>
            <label className="field-label">{isBM ? "Nama panggilan" : "Your nickname"}</label>
            <input className="nickname-input" value={nickname} maxLength={18} onChange={e => setNickname(e.target.value)} placeholder="e.g. Star Explorer"/>
            <button className="primary full" onClick={enterGuest}>{isBM ? "Teruskan sebagai tetamu" : "Continue as guest"} <ArrowRight size={17}/></button>
            <button className="cancel-link" onClick={() => setShowAccess(false)}>{isBM ? "Batal" : "Cancel"}</button>
          </div>
        </div>
      )}

      <div className="phase-ribbon"><Sparkles size={13}/> PHASE 2 · MATH CHALLENGE</div>
    </div>
  );
}

function GameCard({game,onClick}) {
  return (
    <button className="game-card" onClick={onClick}>
      <span className="game-art" style={{background:game.color}}>{game.emoji}</span>
      <span className="game-copy">
        <small>{game.tag}</small><b>{game.name}</b><p>{game.description}</p>
        <span className="game-open">Play game <ArrowRight size={15}/></span>
      </span>
    </button>
  );
}

export default App;
