import type { CSSProperties, Ref } from 'react';
import type { TextElementProps, TsColor, TsTypeface } from '../@core';
import { TextElement, } from '../@core';
import styles from './style.module.css';


// Types ————————————————————————————————————————————————————————————————————————————————
type TextRole = 
  | 'hero-lg' | 'hero'
  | 'section-xl' | 'section-lg' | 'section'
  | 'title-lg' | 'title'
  | 'heading-lg' | 'heading' | 'heading-sm'
  | 'body' | 'body-strong'
  | 'caption' | 'caption-strong'
  | 'mouseprint'
  | 'micro';

export type TextVariant = {
  role?: TextRole;
  typeface?: TsTypeface;
  color?: TsColor;
};

export type TextProps = TextElementProps & {
  variant?: TextVariant;
  lines?: number;
  ref?: Ref<HTMLParagraphElement>;
};


// Utils ————————————————————————————————————————————————————————————————————————————————
export const resolveVariants = (variant: TextVariant | undefined): string => {
  return [
    styles.text,
    variant?.role ? styles[`text--role-${variant.role}`] : styles['text--role-body'],
    variant?.typeface && styles[`text--typeface-${variant.typeface}`],
    variant?.color && styles[`text--color-${variant.color}`],
  ].filter(Boolean).join(' ');
};

export const resolveClampStyle = (lines?: number): CSSProperties => {
  if (!lines) return {};
  return {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: lines,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };
};


// Core —————————————————————————————————————————————————————————————————————————————————
export const Text = ({
  children, id, lines, theme, style, variant, testID, a11y, ref,
  onLayout,
}: TextProps) => {

  const clampStyles = resolveClampStyle(lines);
  const styleObj = Object.assign(clampStyles, style);

  return (
    <TextElement
      classes={ resolveVariants(variant) }
      theme={ theme }
      style={ styleObj }
      id={ id }
      testID={ testID }
      a11y={ a11y }
      ref={ ref }
      onLayout={ onLayout }
    >
      { children }
    </TextElement>
  );
}
