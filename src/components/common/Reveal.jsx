import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Reusable scroll-reveal component using Framer Motion
 * 
 * - initial: opacity 0, translateY 28px
 * - whileInView: opacity 1, translateY 0
 * - duration: 0.8s, ease: [0.22, 1, 0.36, 1]
 * - viewport: { once: true, amount: 0.15 }
 * - Respects prefers-reduced-motion
 */
export const Reveal = ({
  children,
  delay = 0,
  duration = 0.8,
  y = 28,
  className = '',
  as = 'div',
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    const Component = as;
    return (
      <Component className={`overflow-x-clip ${className}`.trim()} {...props}>
        {children}
      </Component>
    );
  }

  const MotionComponent = motion[as] || motion.div;

  return (
    <MotionComponent
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1]
      }}
      className={`overflow-x-clip ${className}`.trim()}
      {...props}
    >
      {children}
    </MotionComponent>
  );
};

/**
 * Reusable Image Reveal Component
 * - Soft fade-in + slow scale from 1.1 to 1 over 1.2s
 * - Wrapped in an overflow-hidden rounded container
 */
export const RevealImage = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  delay = 0,
  onError,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div className={`overflow-hidden rounded-lg ${containerClassName}`}>
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover ${className}`}
          onError={onError}
          {...props}
        />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-lg relative ${containerClassName}`}>
      <motion.img
        src={src}
        alt={alt}
        initial={{ opacity: 0, scale: 1.1 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: 1.2,
          delay,
          ease: [0.22, 1, 0.36, 1]
        }}
        className={`w-full h-full object-cover ${className}`}
        onError={onError}
        {...props}
      />
    </div>
  );
};

export default Reveal;
