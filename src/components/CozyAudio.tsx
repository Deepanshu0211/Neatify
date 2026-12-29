import { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Music } from "lucide-react";

/* ── Sound Theme Definitions ──────────────────────────────── */
export type SoundTheme =
  | "off"
  | "rain"
  | "fireplace"
  | "coffeeshop"
  | "forest"
  | "ocean"
  | "lofi"
  | "library";

interface ThemeMeta {
  name: string;
  icon: string;
  description: string;
}

export const soundThemes: Record<SoundTheme, ThemeMeta> = {
  off: { name: "Silent", icon: "🔇", description: "No ambient sound" },
  rain: { name: "Rainy Day", icon: "🌧️", description: "Gentle rain on the window" },
  fireplace: { name: "Fireplace", icon: "🔥", description: "Crackling warm fire" },
  coffeeshop: { name: "Coffee Shop", icon: "☕", description: "Quiet café murmur" },
  forest: { name: "Forest", icon: "🌲", description: "Birds and rustling leaves" },
  ocean: { name: "Ocean", icon: "🌊", description: "Distant waves on shore" },
  lofi: { name: "Lo-fi Chill", icon: "🎵", description: "Soft mellow beats" },
  library: { name: "Library", icon: "📚", description: "Hushed quiet, pages turning" },
};

/* ── Procedural Audio Generators ──────────────────────────── */
class AmbientGenerator {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private nodes: AudioNode[] = [];
  private intervals: ReturnType<typeof setInterval>[] = [];
  private theme: SoundTheme = "off";

  constructor() {
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.15;
    this.masterGain.connect(this.ctx.destination);
  }

  setVolume(vol: number) {
    this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
  }

  stop() {
    this.nodes.forEach((n) => {
      try {
        if ("stop" in n && typeof (n as OscillatorNode).stop === "function") {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch { /* ignore */ }
    });
    this.intervals.forEach(clearInterval);
    this.nodes = [];
    this.intervals = [];
    this.theme = "off";
  }

  resume() {
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  play(theme: SoundTheme) {
    this.stop();
    this.resume();
    this.theme = theme;
    switch (theme) {
      case "rain": this.playRain(); break;
      case "fireplace": this.playFireplace(); break;
      case "coffeeshop": this.playCoffeeShop(); break;
      case "forest": this.playForest(); break;
      case "ocean": this.playOcean(); break;
      case "lofi": this.playLofi(); break;
      case "library": this.playLibrary(); break;
    }
  }

  private createNoise(): AudioBufferSourceNode {
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    this.nodes.push(source);
    return source;
  }

  private playRain() {
    // Brown noise filtered for rain-like sound
    const noise = this.createNoise();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 800;
    filter.Q.value = 0.7;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.5;
    noise.connect(filter).connect(gain).connect(this.masterGain);
    noise.start();
    this.nodes.push(filter, gain);

    // Occasional drip sounds
    const interval = setInterval(() => {
      if (this.theme !== "rain") return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.value = 800 + Math.random() * 1200;
      osc.type = "sine";
      const now = this.ctx.currentTime;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.02, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    }, 400 + Math.random() * 600);
    this.intervals.push(interval);
  }

  private playFireplace() {
    // Crackle base
    const noise = this.createNoise();
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 350;
    bp.Q.value = 2;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.3;
    noise.connect(bp).connect(gain).connect(this.masterGain);
    noise.start();
    this.nodes.push(bp, gain);

    // Random pops
    const interval = setInterval(() => {
      if (this.theme !== "fireplace") return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.value = 100 + Math.random() * 300;
      osc.type = "sawtooth";
      const now = this.ctx.currentTime;
      g.gain.setValueAtTime(0.04, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.1);
    }, 200 + Math.random() * 800);
    this.intervals.push(interval);
  }

  private playCoffeeShop() {
    // Low murmur noise
    const noise = this.createNoise();
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 400;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.15;
    noise.connect(lp).connect(gain).connect(this.masterGain);
    noise.start();
    this.nodes.push(lp, gain);

    // Occasional cup clink
    const interval = setInterval(() => {
      if (this.theme !== "coffeeshop") return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.value = 2000 + Math.random() * 2000;
      osc.type = "sine";
      const now = this.ctx.currentTime;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.015, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      osc.connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }, 3000 + Math.random() * 5000);
    this.intervals.push(interval);
  }

  private playForest() {
    // Rustling leaves (filtered noise)
    const noise = this.createNoise();
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2000;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.08;
    noise.connect(hp).connect(gain).connect(this.masterGain);
    noise.start();
    this.nodes.push(hp, gain);

    // Bird chirps
    const interval = setInterval(() => {
      if (this.theme !== "forest") return;
      const now = this.ctx.currentTime;
      [0, 0.15, 0.3].forEach((delay) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const freq = 2400 + Math.random() * 1600;
        osc.frequency.setValueAtTime(freq, now + delay);
        osc.frequency.linearRampToValueAtTime(freq * (0.8 + Math.random() * 0.4), now + delay + 0.12);
        osc.type = "sine";
        g.gain.setValueAtTime(0, now + delay);
        g.gain.linearRampToValueAtTime(0.012, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.12);
        osc.connect(g).connect(this.masterGain);
        osc.start(now + delay);
        osc.stop(now + delay + 0.12);
      });
    }, 4000 + Math.random() * 6000);
    this.intervals.push(interval);
  }

  private playOcean() {
    // Wave base
    const noise = this.createNoise();
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 600;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.4;
    noise.connect(lp).connect(gain).connect(this.masterGain);
    noise.start();
    this.nodes.push(lp, gain);

    // Rhythmic wave swell
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfo.type = "sine";
    lfoGain.gain.value = 300;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start();
    this.nodes.push(lfo, lfoGain);
  }

  private playLofi() {
    // Warm pad drone
    const baseFreq = 220;
    [1, 1.25, 1.5].forEach((ratio, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.value = baseFreq * ratio;
      osc.type = "triangle";
      g.gain.value = 0.02 - i * 0.005;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 500;
      osc.connect(filter).connect(g).connect(this.masterGain);
      osc.start();
      this.nodes.push(osc, g, filter);
    });

    // Soft vinyl crackle
    const noise = this.createNoise();
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3000;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.02;
    noise.connect(hp).connect(gain).connect(this.masterGain);
    noise.start();
    this.nodes.push(hp, gain);
  }

  private playLibrary() {
    // Near silence with very soft hum
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.frequency.value = 60;
    osc.type = "sine";
    g.gain.value = 0.008;
    osc.connect(g).connect(this.masterGain);
    osc.start();
    this.nodes.push(osc, g);

    // Very occasional page turn
    const interval = setInterval(() => {
      if (this.theme !== "library") return;
      const noise = this.createNoise();
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 4000;
      bp.Q.value = 1;
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.015, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      noise.connect(bp).connect(gain).connect(this.masterGain);
      noise.start(now);
      noise.stop(now + 0.3);
    }, 8000 + Math.random() * 12000);
    this.intervals.push(interval);
  }

  // UI sound effects
  playSfx(kind: "click" | "hover" | "open" | "close" | "success" | "water" | "lamp") {
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    const configs: Record<string, { freq: number; type: OscillatorType; dur: number; vol: number }> = {
      click: { freq: 660, type: "square", dur: 0.06, vol: 0.03 },
      hover: { freq: 880, type: "sine", dur: 0.04, vol: 0.015 },
      open: { freq: 440, type: "triangle", dur: 0.12, vol: 0.04 },
      close: { freq: 330, type: "triangle", dur: 0.1, vol: 0.03 },
      success: { freq: 880, type: "sine", dur: 0.2, vol: 0.04 },
      water: { freq: 1200, type: "sine", dur: 0.25, vol: 0.02 },
      lamp: { freq: 520, type: "square", dur: 0.08, vol: 0.025 },
    };
    const c = configs[kind] || configs.click;
    osc.frequency.value = c.freq;
    osc.type = c.type;
    g.gain.setValueAtTime(c.vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + c.dur);
    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + c.dur);

    if (kind === "success") {
      // Play a second note for success
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.frequency.value = 1100;
      osc2.type = "sine";
      g2.gain.setValueAtTime(0, now + 0.1);
      g2.gain.linearRampToValueAtTime(0.035, now + 0.12);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc2.connect(g2).connect(this.masterGain);
      osc2.start(now + 0.1);
      osc2.stop(now + 0.3);
    }
  }
}

/* ── Singleton ────────────────────────────────────────────── */
let generator: AmbientGenerator | null = null;

export function getAudioEngine(): AmbientGenerator {
  if (!generator) generator = new AmbientGenerator();
  return generator;
}

/* ── Hook ─────────────────────────────────────────────────── */
export function useCozyAudio() {
  const engineRef = useRef<AmbientGenerator | null>(null);

  useEffect(() => {
    engineRef.current = getAudioEngine();
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const play = useCallback((theme: SoundTheme) => {
    engineRef.current?.play(theme);
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.stop();
  }, []);

  const setVolume = useCallback((vol: number) => {
    engineRef.current?.setVolume(vol);
  }, []);

  const sfx = useCallback((kind: "click" | "hover" | "open" | "close" | "success" | "water" | "lamp") => {
    engineRef.current?.playSfx(kind);
  }, []);

  return { play, stop, setVolume, sfx };
}

/* ── Sound Widget (compact) ───────────────────────────────── */
export function SoundWidget({
  theme,
  volume,
  onThemeChange,
  onVolumeChange,
}: {
  theme: SoundTheme;
  volume: number;
  onThemeChange: (t: SoundTheme) => void;
  onVolumeChange: (v: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="sound-widget">
      <button
        className="sound-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-label={expanded ? "Close sound menu" : "Open sound menu"}
        title="Ambient sounds"
      >
        {theme === "off" ? <VolumeX size={16} /> : <Volume2 size={16} />}
        <span className="sound-theme-name">{soundThemes[theme].icon}</span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="sound-panel"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div className="sound-panel-header">
              <Music size={14} />
              <span>Cozy Sounds</span>
            </div>

            <div className="sound-themes-grid">
              {(Object.keys(soundThemes) as SoundTheme[]).map((key) => (
                <button
                  key={key}
                  className={`sound-theme-btn ${theme === key ? "active" : ""}`}
                  onClick={() => onThemeChange(key)}
                  title={soundThemes[key].description}
                >
                  <span className="sound-theme-icon">{soundThemes[key].icon}</span>
                  <span className="sound-theme-label">{soundThemes[key].name}</span>
                </button>
              ))}
            </div>

            {theme !== "off" && (
              <div className="sound-volume">
                <VolumeX size={12} />
                <input
                  type="range"
                  min="0"
                  max="0.4"
                  step="0.01"
                  value={volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  aria-label="Volume"
                />
                <Volume2 size={12} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
