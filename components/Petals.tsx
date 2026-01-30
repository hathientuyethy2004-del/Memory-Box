
import React from 'react';
import { motion } from 'framer-motion';

const Petals: React.FC = () => {
  const petals = Array.from({ length: 30 }); // Slightly more petals for light theme
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {petals.map((_, i) => {
        const size = Math.random() * 18 + 6;
        const duration = Math.random() * 12 + 12;
        const delay = Math.random() * 15;
        const startX = Math.random() * 100;
        
        return (
          <motion.div
            key={i}
            className="absolute"
            initial={{ 
              top: -30, 
              left: `${startX}%`, 
              opacity: 0, 
              rotate: 0,
              scale: Math.random() * 0.6 + 0.4
            }}
            animate={{ 
              top: '110%', 
              left: `${startX + (Math.random() * 30 - 15)}%`,
              opacity: [0, 0.8, 0.8, 0],
              rotate: 1080,
            }}
            transition={{
              duration: duration,
              repeat: Infinity,
              delay: delay,
              ease: "linear"
            }}
            style={{
              width: size,
              height: size,
              background: i % 3 === 0 ? '#fda4af' : (i % 3 === 1 ? '#fecdd3' : '#fb7185'), // Varies of pink
              borderRadius: i % 2 === 0 ? '100% 0% 100% 0%' : '50% 50% 0 50%',
              filter: 'blur(0.5px)',
              boxShadow: i % 4 === 0 ? '0 0 10px rgba(251,113,133,0.2)' : 'none'
            }}
          />
        );
      })}
    </div>
  );
};

export default Petals;
