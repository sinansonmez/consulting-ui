import { useId, type ReactNode } from 'react';
import { Brand, ControlSize, Surface, SwitchStyle } from '../../theme/enums';
import { useResolvedTheme } from '../../theme/BrandProvider';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Switch.module.css';

export interface SwitchProps {
  label?: ReactNode;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: ControlSize;
  style?: SwitchStyle;
  brand?: Brand;
  surface?: Surface;
  id?: string;
  ariaLabel?: string;
}

export function Switch({
  label,
  description,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  size = ControlSize.Md,
  style = SwitchStyle.Standard,
  brand,
  surface,
  id,
  ariaLabel,
}: SwitchProps) {
  const theme = useResolvedTheme(brand, surface);
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const descriptionId = `${switchId}-desc`;

  const [isChecked, setIsChecked] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked,
    onChange,
  });

  const toggle = () => {
    if (disabled) return;
    setIsChecked(!isChecked);
  };

  return (
    <div
      className={`${styles.root} ${styles[`style_${style}`]} ${styles[`size_${size}`]} ${isChecked ? styles.checked : ''} ${disabled ? styles.disabled : ''}`}
      data-brand={theme.brand}
      data-surface={theme.surface}
      data-style={style}
      data-checked={isChecked ? 'true' : 'false'}
    >
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-label={ariaLabel}
        aria-labelledby={!ariaLabel && label ? labelId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        className={styles.track}
        onClick={toggle}
      >
        <span className={styles.thumb} aria-hidden="true" />
      </button>
      {(label || description) && (
        <span className={styles.copy}>
          {label && (
            <label id={labelId} htmlFor={switchId} className={styles.label}>
              {label}
            </label>
          )}
          {description && (
            <span id={descriptionId} className={styles.description}>
              {description}
            </span>
          )}
        </span>
      )}
    </div>
  );
}
