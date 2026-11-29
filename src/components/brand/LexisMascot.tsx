import React from 'react';
import Image from 'next/image';
import { LexisExpression } from '@/types/lexcode';

interface LexisMascotProps {
  expression?: LexisExpression;
  className?: string;
  /** Cárgala de inmediato cuando aparece arriba de la página (landing, login). */
  priority?: boolean;
}

/** Ilustraciones oficiales de Lexis (public/mascota, PNG 600×700 sin fondo). */
const POSES: Record<LexisExpression, { file: string; label: string }> = {
  happy: { file: 'satisfecha', label: 'satisfecha' },
  neutral: { file: 'neutral', label: 'neutral' },
  sad: { file: 'preocupada', label: 'preocupada' },
  angry: { file: 'advertencia', label: 'en advertencia' },
  book_bulb: { file: 'aprendiendo', label: 'aprendiendo con libro y foco' },
  wave: { file: 'saludando', label: 'saludando' },
  celebrate: { file: 'celebracion', label: 'celebrando' },
  thinking: { file: 'pensativa', label: 'pensativa' },
  explaining: { file: 'explicando', label: 'explicando' },
  focused: { file: 'concentrada', label: 'concentrada' },
  surprised: { file: 'sorprendida', label: 'sorprendida' },
  doubtful: { file: 'dudosa', label: 'dudosa' },
  graduate: { file: 'graduacion', label: 'graduándose con diploma' },
  trophy: { file: 'trofeo', label: 'celebrando con trofeo' },
};

export const LexisMascot: React.FC<LexisMascotProps> = ({
  expression = 'happy',
  className = 'w-36 h-44',
  priority = false,
}) => {
  const pose = POSES[expression] ?? POSES.happy;

  return (
    <Image
      src={`/mascota/lexis-${pose.file}.png`}
      alt={`Lexis ${pose.label}`}
      width={600}
      height={700}
      priority={priority}
      draggable={false}
      className={`${className} object-contain select-none`}
    />
  );
};
