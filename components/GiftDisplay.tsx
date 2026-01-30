
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GiftData } from '../types.ts';

interface GiftDisplayProps {
  gift: GiftData;
  onNext: () => void;
  isLast: boolean;
  onWishComplete?: () => void;
}

const GiftDisplay: React.FC<GiftDisplayProps> = ({ gift, onNext, isLast, onWishComplete }) => {
  const [showNext, setShowNext] = useState(false);
  const [balance, setBalance] = useState(0);
  const [isCandleOut, setIsCandleOut] = useState(false);
  const coinSfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setShowNext(false);
    // Nếu không phải màn hình thổi nến, tự hiện nút Next sau thời gian đọc
    const delay = gift.animationType === 'wish' ? 9999999 : 5000 + (gift.lines.length * 600);
    const timer = setTimeout(() => setShowNext(true), delay);
    return () => clearTimeout(timer);
  }, [gift]);

  // Microphone detection for blowing candle
  useEffect(() => {
    if (gift.animationType === 'wish' && !isCandleOut) {
      let audioContext: AudioContext;
      let analyser: AnalyserNode;
      let microphone: MediaStreamAudioSourceNode;
      let stream: MediaStream;

      const initMic = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          analyser = audioContext.createAnalyser();
          microphone = audioContext.createMediaStreamSource(stream);
          microphone.connect(analyser);
          analyser.fftSize = 256;
          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);

          const checkBlow = () => {
            if (isCandleOut) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
            const average = sum / bufferLength;

            // Nhạy hơn một chút (ngưỡng 50)
            if (average > 50) { 
              handleWishDone();
              stream.getTracks().forEach(track => track.stop());
              audioContext.close();
            } else {
              requestAnimationFrame(checkBlow);
            }
          };
          checkBlow();
        } catch (err) {
          console.warn("Mic access denied or not supported.");
        }
      };
      initMic();
      return () => { if (stream) stream.getTracks().forEach(track => track.stop()); };
    }
  }, [gift, isCandleOut]);

  const handleWishDone = () => {
    setIsCandleOut(true);
    setShowNext(true);
    onWishComplete?.();
  };

  const handleCoinClick = () => {
    setBalance(prev => prev + 1250000);
    if (coinSfxRef.current) {
        coinSfxRef.current.currentTime = 0;
        coinSfxRef.current.play().catch(() => {});
    }
  };

  return (
    <div className="flex flex-col items-center justify-center text-center max-w-2xl w-full">
      <audio ref={coinSfxRef} src="https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3" />
      
      <motion.div 
        initial={{ rotate: -1, scale: 0.95, opacity: 0 }} 
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        className="bg-white p-4 md:p-6 pb-12 md:pb-16 shadow-2xl mb-8 md:mb-10 relative"
      >
        <div className="h-52 md:h-72 w-64 md:w-96 bg-slate-50 flex items-center justify-center relative overflow-hidden rounded-sm">
          <AnimationFactory 
            type={gift.animationType} 
            balance={balance} 
            onCoinClick={handleCoinClick}
            isCandleOut={isCandleOut}
          />
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-pink-200 font-handwriting text-xl opacity-80">Memory #{gift.id}</div>
      </motion.div>

      <div className="space-y-4 md:space-y-5 mb-10 px-4">
        {gift.lines.map((line, idx) => (
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 1.5 }}
            className={line === '---' ? 'h-px w-16 bg-pink-100 mx-auto my-4' : 'text-slate-700 text-lg md:text-2xl font-serif italic'}
          >
            {line === '---' ? '' : line}
          </motion.p>
        ))}
        
        {gift.animationType === 'wish' && !isCandleOut && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 mt-4">
            <p className="text-rose-500 font-bold animate-pulse">Thổi vào Microphone để tắt nến nhé! 🕯️</p>
            <button 
              onClick={handleWishDone}
              className="text-[10px] text-pink-300 underline underline-offset-4 hover:text-pink-500 transition-colors"
            >
              (Bấm vào đây nếu không thổi được)
            </button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showNext && (
          <motion.button
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={onNext}
            className="px-10 py-3 bg-rose-600 text-white rounded-full font-bold shadow-xl z-30"
          >
            {isLast ? "Xem lời kết ❤️" : "Ký ức tiếp theo →"}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

const AnimationFactory: React.FC<{ type: any, balance?: number, onCoinClick?: () => void, isCandleOut?: boolean }> = ({ type, balance, onCoinClick, isCandleOut }) => {
  switch (type) {
    case 'birth':
      return (
        <div className="flex flex-col items-center">
          <div className="text-pink-300 text-xs tracking-widest mb-4 font-serif">KỶ NGUYÊN MỚI</div>
          <div className="text-7xl font-serif text-rose-800">30.01</div>
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }} className="text-5xl mt-6">🌸</motion.div>
        </div>
      );
    case 'travel':
      return (
        <div className="relative w-full h-full flex items-center justify-center p-8">
          <svg viewBox="0 0 200 100" className="w-full stroke-pink-200 fill-none stroke-2">
            <motion.path d="M 20 80 Q 100 0 180 20" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 3 }} />
          </svg>
          <motion.div animate={{ x: [-80, 80], y: [30, -30] }} transition={{ duration: 5, repeat: Infinity }} className="absolute text-5xl">✈️</motion.div>
        </div>
      );
    case 'comfort':
      return <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity }} className="text-[10rem]">🧸</motion.div>;
    case 'dreams':
      return (
        <div className="flex flex-col items-center gap-4">
          <div className="text-yellow-600 font-bold text-sm md:text-xl bg-yellow-50 px-4 py-1 rounded-full border border-yellow-200 shadow-sm">
            Số dư: {balance?.toLocaleString()} VNĐ
          </div>
          <div className="flex gap-4">
            {[...Array(3)].map((_, i) => (
              <motion.button 
                key={i} 
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 1.5, rotate: 10 }} 
                onClick={onCoinClick} 
                className="text-5xl cursor-pointer outline-none"
              >
                💰
              </motion.button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 italic">Click vào tiền để nhanh giàu!</p>
        </div>
      );
    case 'wish':
      return (
        <div className="relative flex flex-col items-center">
          <div className="text-8xl relative">
            🎂
            {!isCandleOut && (
              <motion.div 
                animate={{ opacity: [1, 0.5, 1], scale: [1, 1.2, 1], y: [0, -2, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="absolute -top-4 left-1/2 -translate-x-1/2 text-3xl"
              >
                🔥
              </motion.div>
            )}
          </div>
          {isCandleOut && (
            <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="mt-4 text-rose-600 font-bold font-handwriting text-2xl">Nến tắt rồi! Tuổi 23 rực rỡ nhé!</motion.div>
          )}
        </div>
      );
    default: return null;
  }
};

export default GiftDisplay;
