
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { GIFTS, INTRO_LINES } from './constants.ts';
import { AppStage } from './types.ts';
import TypingText from './components/TypingText.tsx';
import GiftBox from './components/GiftBox.tsx';
import GiftDisplay from './components/GiftDisplay.tsx';
import Petals from './components/Petals.tsx';

const TimeBridge: React.FC = () => {
  const [times, setTimes] = useState({ vn: '--:--', jp: '--:--' });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimes({
        vn: now.toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }),
        jp: now.toLocaleTimeString('vi-VN', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' })
      });
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-6 right-6 z-[60] flex gap-4 text-[10px] md:text-xs font-serif text-pink-800/60"
    >
      <div className="flex flex-col items-end">
        <span className="font-bold uppercase tracking-widest">Việt Nam</span>
        <span>{times.vn}</span>
      </div>
      <div className="w-px h-8 bg-pink-200/50" />
      <div className="flex flex-col items-start">
        <span className="font-bold uppercase tracking-widest">Nhật Bản</span>
        <span>{times.jp}</span>
      </div>
    </motion.div>
  );
};

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('intro');
  const [currentGiftIndex, setCurrentGiftIndex] = useState(0);
  const [clicks, setClicks] = useState<{id: number, x: number, y: number}[]>([]);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (stage === 'intro') {
      const timer = setTimeout(() => {
        setStage('ready');
      }, 7500);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  useEffect(() => {
    if (audioRef.current) {
      if (stage === 'ready') audioRef.current.volume = 0.05;
      else if (stage === 'gift') audioRef.current.volume = 0.3;
    }
  }, [stage]);

  const handleOpenBox = () => {
    if (stage === 'ready') {
      if (audioRef.current) audioRef.current.play().catch(e => console.log("Audio play failed, waiting for user interact."));
      if (sfxRef.current) sfxRef.current.play().catch(() => {});
      setStage('opening');
      setTimeout(() => setStage('gift'), 1200);
    }
  };

  const handleNextGift = () => {
    if (currentGiftIndex < GIFTS.length - 1) {
      setStage('opening');
      if (sfxRef.current) sfxRef.current.play().catch(() => {});
      setTimeout(() => {
        setCurrentGiftIndex(prev => prev + 1);
        setStage('gift');
      }, 1000);
    } else {
      setStage('closing');
    }
  };

  const handleScreenClick = (e: React.MouseEvent) => {
    const newClick = { id: Date.now(), x: e.clientX, y: e.clientY };
    setClicks(prev => [...prev, newClick]);
    setTimeout(() => setClicks(prev => prev.filter(c => c.id !== newClick.id)), 1000);
    
    // Resume audio if it was blocked
    if (audioRef.current && audioRef.current.paused && stage !== 'intro') {
      audioRef.current.play().catch(() => {});
    }
  };

  const triggerConfetti = () => {
    const duration = 5 * 1000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#f472b6', '#fb7185', '#fbbf24'] });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#f472b6', '#fb7185', '#fbbf24'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  return (
    <div 
      className="relative h-screen w-full flex flex-col items-center justify-center bg-[#fff5f7] overflow-hidden cursor-crosshair"
      onClick={handleScreenClick}
    >
      <TimeBridge />
      <Petals />
      
      <AnimatePresence>
        {clicks.map(click => (
          <motion.div
            key={click.id}
            initial={{ opacity: 1, scale: 0.5, y: click.y, x: click.x }}
            animate={{ opacity: 0, scale: 1.5, y: click.y - 100 }}
            className="fixed pointer-events-none z-[70] text-2xl"
          >
            {['🌸', '❤️', '✨', '💖'][Math.floor(Math.random() * 4)]}
          </motion.div>
        ))}
      </AnimatePresence>
      
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(255,245,247,0.4)_100%)] pointer-events-none z-10" />
      
      <audio ref={audioRef} loop src="https://www.chosic.com/wp-content/uploads/2021/04/Happy-Birthday-Piano.mp3" />
      <audio ref={sfxRef} src="https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3" />

      <AnimatePresence mode="wait">
        {stage === 'intro' && (
          <motion.div key="intro" exit={{ opacity: 0 }} className="text-center space-y-8 px-6 max-w-xl z-20">
            {INTRO_LINES.map((line, idx) => (
              <div key={idx} className="h-12 md:h-14 flex items-center justify-center">
                <TypingText text={line} delay={idx * 1600} />
              </div>
            ))}
          </motion.div>
        )}

        {(stage === 'ready' || stage === 'opening') && (
          <motion.div key="box-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }} className="relative flex flex-col items-center z-20">
            <GiftBox isOpen={stage === 'opening'} onClick={handleOpenBox} isHeartbeat={stage === 'ready'} />
            {stage === 'ready' && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }} className="mt-16 flex flex-col items-center gap-4">
                <div className="text-pink-600/60 font-serif italic text-lg animate-bounce">Chạm để mở ký ức...</div>
                <button onClick={handleOpenBox} className="px-10 py-3 border-2 border-pink-400 rounded-full text-pink-700 font-bold hover:bg-pink-50 transition-all shadow-md z-30">BẮT ĐẦU 🎁</button>
              </motion.div>
            )}
          </motion.div>
        )}

        {stage === 'gift' && (
          <motion.div key={currentGiftIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex items-center justify-center p-4 z-20">
            <GiftDisplay 
              gift={GIFTS[currentGiftIndex]} 
              onNext={handleNextGift} 
              isLast={currentGiftIndex === GIFTS.length - 1}
              onWishComplete={triggerConfetti}
            />
          </motion.div>
        )}

        {stage === 'closing' && (
          <motion.div key="closing" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center flex flex-col items-center gap-8 z-20 px-6">
            <motion.h1 animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-4xl md:text-7xl font-serif text-pink-600">Yêu chị nhất!</motion.h1>
            
            <div className="relative group cursor-pointer" onClick={() => setIsLetterOpen(!isLetterOpen)}>
              <AnimatePresence>
                {!isLetterOpen ? (
                  <motion.div key="envelope" initial={{ y: 0 }} exit={{ y: -50, opacity: 0 }} className="w-64 h-44 bg-rose-100 rounded-lg shadow-2xl border-2 border-rose-200 flex items-center justify-center relative">
                    <div className="absolute top-0 left-0 w-full h-full border-t-[88px] border-t-rose-200 border-x-[128px] border-x-transparent z-10" />
                    <div className="w-12 h-12 bg-rose-600 rounded-full flex items-center justify-center text-white text-xl shadow-lg z-20 animate-pulse">❤️</div>
                    <p className="absolute bottom-4 font-serif text-rose-800 text-sm">Gửi chị Vân Anh</p>
                  </motion.div>
                ) : (
                  <motion.div key="letter" initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-72 md:w-96 p-8 bg-white shadow-2xl rounded-sm border border-pink-50 font-handwriting text-2xl text-slate-700 leading-relaxed text-left relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-pink-100" />
                    "Chị đừng lo nhé, dù xa nhà nhưng Bé Ba và gia đình luôn ở bên chị. Cố gắng hết năm nay rồi về bao em đi trà sữa nha. Chúc chị 23 tuổi rực rỡ và giàu sang!"
                    <div className="text-right mt-6 text-pink-600 font-bold">— Bé Ba ❤️</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button onClick={() => { setStage('ready'); setCurrentGiftIndex(0); setIsLetterOpen(false); }} className="px-8 py-3 bg-pink-500 text-white rounded-full font-bold shadow-lg hover:bg-pink-600 transition-all z-30">Gói lại kỷ niệm 💝</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
