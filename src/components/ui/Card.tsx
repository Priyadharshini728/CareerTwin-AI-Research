import React from 'react';
import styles from './ui.module.css';

export type CardVariant = 'default' | 'elevated' | 'glass';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
  as?: 'div' | 'article' | 'section';
}

const VARIANT_MAP: Record<CardVariant, string> = {
  default: '',
  elevated: styles.cardElevated,
  glass: styles.cardGlass,
};

const PADDING_MAP: Record<CardPadding, string> = {
  none: styles.padNone,
  sm: styles.padSm,
  md: styles.padMd,
  lg: styles.padLg,
};

export function Card({
  variant = 'default',
  padding = 'md',
  interactive = false,
  as = 'div',
  className,
  children,
  ...rest
}: CardProps) {
  const Component = as;
  const classes = [
    styles.card,
    VARIANT_MAP[variant],
    PADDING_MAP[padding],
    interactive ? styles.cardInteractive : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
