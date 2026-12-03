import type { ReactNode } from 'react';
import { Brand, SectionHeaderStyle, Surface } from '../../theme/enums';
import { useResolvedTheme } from '../../theme/BrandProvider';
import styles from './SectionHeader.module.css';

export interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  style?: SectionHeaderStyle;
  brand?: Brand;
  surface?: Surface;
}

export function SectionHeader({
  title,
  eyebrow,
  subtitle,
  actions,
  style = SectionHeaderStyle.Ruled,
  brand,
  surface,
}: SectionHeaderProps) {
  const theme = useResolvedTheme(brand, surface);

  return (
    <div
      className={`${styles.root} ${styles[`style_${style}`]}`}
      data-brand={theme.brand}
      data-surface={theme.surface}
      data-style={style}
    >
      <div className={styles.copy}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
