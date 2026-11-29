import React from 'react';
import { LexisExpression } from '@/types/lexcode';
import { LEXIS_POSES } from './lexisPoses';

interface LexisMascotProps {
  expression?: LexisExpression;
  className?: string;
  /**
   * Movimiento: 'once' (por defecto) interpreta la pose una vez al aparecer o al
   * cambiar de expresión; 'loop' la repite (solo en bienvenida y onboarding);
   * false la deja quieta.
   */
  animated?: boolean | 'once' | 'loop';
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
  animated = 'once',
}) => {
  const pose = LEXIS_POSES[expression] ? expression : 'happy';

  return (
    <svg
      key={pose}
      viewBox="0 0 600 700"
      fill="none"
      role="img"
      aria-label={`Lexis ${LABELS[pose]}`}
      className={`lexis-mascot ${
        animated ? `lx-anim lx-pose-${pose} ${animated === 'loop' ? '' : 'lx-once'}` : ''
      } select-none ${className}`}
      dangerouslySetInnerHTML={{ __html: LEXIS_POSES[pose] }}
    />
  );
};
