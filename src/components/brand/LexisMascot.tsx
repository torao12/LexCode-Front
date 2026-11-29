import React from 'react';
import { LexisExpression } from '@/types/lexcode';
import { LEXIS_POSES } from './lexisPoses';

interface LexisMascotProps {
  expression?: LexisExpression;
  className?: string;
  /** Desactiva el movimiento (por ejemplo, en avatares muy pequeños). */
  animated?: boolean;
}

const LABELS: Record<LexisExpression, string> = {
  happy: 'satisfecha',
  neutral: 'neutral',
  sad: 'preocupada',
  angry: 'en advertencia',
  book_bulb: 'aprendiendo con libro y foco',
  wave: 'saludando',
  celebrate: 'celebrando',
  thinking: 'pensativa',
  explaining: 'explicando',
  focused: 'concentrada',
  surprised: 'sorprendida',
  doubtful: 'dudosa',
  graduate: 'graduándose con diploma',
  trophy: 'celebrando con trofeo',
};

/**
 * Lexis con las ilustraciones oficiales (SVG de Figma). Cabeza, ojos, brazos y
 * antena se animan por separado según la expresión; las animaciones viven en
 * globals.css (.lexis-mascot) y se apagan con prefers-reduced-motion.
 */
export const LexisMascot: React.FC<LexisMascotProps> = ({
  expression = 'happy',
  className = 'w-36 h-44',
  animated = true,
}) => {
  const pose = LEXIS_POSES[expression] ? expression : 'happy';

  return (
    <svg
      viewBox="0 0 600 700"
      fill="none"
      role="img"
      aria-label={`Lexis ${LABELS[pose]}`}
      className={`lexis-mascot ${animated ? `lx-anim lx-pose-${pose}` : ''} select-none ${className}`}
      dangerouslySetInnerHTML={{ __html: LEXIS_POSES[pose] }}
    />
  );
};
