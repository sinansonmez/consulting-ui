import type { ReactNode } from 'react';
import { Brand, PageMastheadStyle, Surface } from '../../theme/enums';
import { useResolvedTheme } from '../../theme/BrandProvider';
import styles from './PageMasthead.module.css';

export interface PageMastheadProps {
  title: string;
  eyebrow?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  style?: PageMastheadStyle;
  brand?: Brand;
  surface?: Surface;
}

export function PageMasthead({
  title,
  eyebrow,
  subtitle,
  actions,
  style = PageMastheadStyle.Editorial,
  brand,
  surface,
}: PageMastheadProps) {
  const theme = useResolvedTheme(brand, surface);

  return (
    <header
      className={`${styles.root} ${styles[`style_${style}`]}`}
      data-brand={theme.brand}
      data-surface={theme.surface}
      data-style={style}
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  );
}
