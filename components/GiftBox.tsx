
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GiftBoxProps {
  isOpen: boolean;
  isHeartbeat: boolean;
  onClick: () => void;
}

const GiftBox: React.FC<GiftBoxProps> = ({ isOpen, isHeartbeat, onClick }) => {
  return (
    <div className="relative cursor-pointer" onClick={onClick} style={{ perspective: '1200px' }}>
      {/* Box Glow - Softer and more colorful for light theme */}
      <motion.div
        animate={isHeartbeat ? {
          scale: [1, 1.4, 1],
          opacity: [0.15, 0.35, 0.15],
        } : { scale: 1, opacity: 0 }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute inset-0 bg-pink-400 blur-[90px] rounded-full -z-10"
      />

      {/* Inner Light Flare when opening */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.8, 0], scale: [0, 5, 8] }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute inset-0 bg-white blur-3xl rounded-full z-40 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <motion.div
        animate={isHeartbeat ? {
          y: [0, -15, 0],
          rotate: [0, -2, 2, 0]
        } : {}}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-64 h-64 md:w-80 md:h-80"
      >
        {/* Lid - Adjusted colors for light theme */}
        <motion.div
          animate={isOpen ? {
            y: -180,
            rotateX: -80,
            opacity: 0,
            transition: { duration: 0.9, ease: "circOut" }
          } : { y: 0 }}
          className="absolute top-0 left-0 w-full h-[35%] bg-gradient-to-b from-rose-500 to-rose-600 rounded-t-2xl shadow-[0_-8px_20px_rgba(225,29,72,0.2)] z-30 flex items-center justify-center border-b border-rose-700/30"
        >
          <div className="absolute -top-8 w-16 h-16 flex items-center justify-center">
             <div className="absolute w-full h-5 bg-yellow-400 rounded-full rotate-45 shadow-md" />
             <div className="absolute w-full h-5 bg-yellow-400 rounded-full -rotate-45 shadow-md" />
             <div className="w-8 h-8 bg-yellow-300 rounded-full shadow-inner border-2 border-yellow-500 z-10" />
          </div>
          <div className="w-full h-10 bg-yellow-400/90 shadow-sm" />
        </motion.div>

        {/* Box Body */}
        <div className="absolute top-[34%] left-0 w-full h-[66%] bg-gradient-to-br from-rose-600 to-rose-800 rounded-b-2xl shadow-[0_15px_40px_rgba(225,29,72,0.25)] z-20 overflow-hidden border-t border-white/20">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-full bg-yellow-400 shadow-lg flex items-center justify-center">
             <div className="w-0.5 h-full bg-yellow-600/20" />
          </div>
          <div className="absolute inset-y-0 left-0 w-6 bg-black/5" />
          <div className="absolute inset-y-0 right-0 w-6 bg-black/5" />
        </div>

        {/* Shadow under the box - Adjusted for light theme */}
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-[90%] h-6 bg-pink-900/10 blur-xl rounded-full" />
      </motion.div>
    </div>
  );
};

export default GiftBox;
