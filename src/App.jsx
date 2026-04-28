import { useCallback, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';

const Layout = styled.main`
  width: 100vw;
  height: 100vh;
  display: grid;
  place-items: center;
  background: transparent !important;
  user-select: none;
  -webkit-user-select: none;
  -webkit-app-region: drag;
`;

const KeyGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(3, minmax(145px, 1fr));
  gap: 14px;
  padding: 12px;
  pointer-events: auto;
  background: transparent !important;
`;

const Backlight = styled.span`
  position: absolute;
  inset: -14px;
  border-radius: 28px;
  background:
    radial-gradient(circle at 22% 18%, rgba(255, 128, 0, 0.5), transparent 52%),
    radial-gradient(circle at 75% 75%, rgba(255, 45, 138, 0.35), transparent 54%),
    radial-gradient(circle at 50% 100%, rgba(0, 174, 255, 0.32), transparent 45%);
  filter: blur(10px);
  opacity: ${(props) => (props.$active ? 0.75 : 0.35)};
  transform: translateY(${(props) => (props.$active ? '6px' : '0px')});
  transition: opacity 0.18s ease, transform 0.18s ease;
  z-index: 0;
`;

const KeycapShell = styled(motion.button)`
  position: relative;
  width: 146px;
  height: 146px;
  border: none;
  border-radius: 22px;
  padding: 0;
  cursor: pointer;
  background: transparent;
  outline: none;
  isolation: isolate;
  -webkit-app-region: no-drag;
`;

const KeycapTop = styled(motion.span)`
  position: absolute;
  inset: 0;
  border-radius: 22px;
  display: grid;
  place-items: center;
  font-family: 'IBM Plex Mono', 'SF Mono', Menlo, Consolas, monospace;
  font-size: 29px;
  font-weight: 700;
  letter-spacing: -1px;
  color: ${(props) => (props.$accent ? '#ffffff' : '#17171a')};
  background: ${(props) =>
    props.$accent
      ? 'linear-gradient(160deg, #ffb14f 0%, #ff7a1a 44%, #ff4e00 100%)'
      : 'linear-gradient(160deg, #ffffff 0%, #f1efec 46%, #dfddd9 100%)'};
  box-shadow:
    inset 0 2px 2px rgba(255, 255, 255, 0.8),
    inset 0 -15px 24px rgba(0, 0, 0, 0.16),
    inset 0 24px 24px rgba(255, 255, 255, 0.5),
    ${(props) =>
      props.$accent
        ? '0 20px 28px rgba(195, 74, 0, 0.4)'
        : '0 20px 30px rgba(40, 40, 40, 0.25)'};
`;

const Dish = styled.span`
  position: absolute;
  inset: 12px;
  border-radius: 17px;
  box-shadow:
    inset 0 14px 20px rgba(255, 255, 255, 0.62),
    inset 0 -12px 14px rgba(0, 0, 0, 0.12),
    inset 0 0 0 1px rgba(255, 255, 255, 0.48);
`;

const Legend = styled.span`
  position: relative;
  z-index: 1;
  transform: translateY(-1px);
`;

const keys = [
  { id: "don't", label: "don't", accent: true },
  { id: 'give', label: 'give' },
  { id: 'up', label: 'up' },
  { id: 'return', label: '↵', accent: true },
  { id: 'do', label: 'do' },
  { id: 'it', label: 'it' },
];

function Keycap({ label, accent = false, onPressSound }) {
  const [pressed, setPressed] = useState(false);

  const motionState = useMemo(
    () => ({
      y: pressed ? 16 : 0,
      scale: pressed ? 0.985 : 1,
    }),
    [pressed],
  );

  const handlePointerDown = () => {
    setPressed(true);
    onPressSound();
  };

  return (
    <KeycapShell
      type="button"
      aria-label={`${label} key`}
      onPointerDown={handlePointerDown}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      transition={{ type: 'spring', stiffness: 540, damping: 24, mass: 0.48 }}
      animate={motionState}
    >
      <Backlight $active={pressed} />
      <KeycapTop
        $accent={accent}
        animate={{
          boxShadow: pressed
            ? accent
              ? 'inset 0 1px 1px rgba(255,255,255,0.58), inset 0 -10px 18px rgba(0,0,0,0.21), inset 0 12px 14px rgba(255,255,255,0.32), 0 7px 12px rgba(130,38,0,0.5)'
              : 'inset 0 1px 1px rgba(255,255,255,0.72), inset 0 -10px 17px rgba(0,0,0,0.2), inset 0 10px 12px rgba(255,255,255,0.38), 0 7px 12px rgba(28,28,28,0.4)'
            : undefined,
        }}
      >
        <Dish />
        <Legend>{label}</Legend>
      </KeycapTop>
    </KeycapShell>
  );
}

function App() {
  const audioPoolRef = useRef(null);

  const playClickSound = useCallback(() => {
    if (!audioPoolRef.current) {
      audioPoolRef.current = Array.from({ length: 6 }, () => {
        const audio = new Audio('./click.mp3');
        audio.preload = 'auto';
        audio.volume = 0.75;
        return audio;
      });
    }

    const availableAudio =
      audioPoolRef.current.find((audio) => audio.paused) ?? audioPoolRef.current[0];

    availableAudio.currentTime = 0;
    availableAudio.play().catch(() => {
      // Ignore autoplay-related errors before user gesture is recognized.
    });
  }, []);

  return (
    <Layout>
      <KeyGrid>
        {keys.map((item) => (
          <Keycap
            key={item.id}
            label={item.label}
            accent={item.accent}
            onPressSound={playClickSound}
          />
        ))}
      </KeyGrid>
    </Layout>
  );
}

export default App;
