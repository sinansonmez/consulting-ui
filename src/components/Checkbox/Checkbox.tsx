import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Brand, CheckboxStyle, ControlSize, Surface } from '../../theme/enums';
import { useResolvedTheme } from '../../theme/BrandProvider';
import { useControllableState } from '../../hooks/useControllableState';
import { CheckGlyph } from '../../icons/Glyphs';
import styles from './Checkbox.module.css';

export interface CheckboxProps {
  label: ReactNode;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: ControlSize;
  style?: CheckboxStyle;
  brand?: Brand;
  surface?: Surface;
  id?: string;
  name?: string;
}

export function Checkbox({
  label,
  description,
  checked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  disabled = false,
  size = ControlSize.Md,
  style = CheckboxStyle.Standard,
  brand,
  surface,
  id,
  name,
}: CheckboxProps) {
  const theme = useResolvedTheme(brand, surface);
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-desc`;
  const inputRef = useRef<HTMLInputElement>(null);

  const [isChecked, setIsChecked] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked,
    onChange,
  });

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const activeState = indeterminate || isChecked;

  return (
    <label
      htmlFor={inputId}
      className={`${styles.root} ${styles[`style_${style}`]} ${styles[`size_${size}`]} ${activeState ? styles.checked : ''} ${disabled ? styles.disabled : ''}`}
      data-brand={theme.brand}
      data-surface={theme.surface}
      data-style={style}
      data-checked={isChecked ? 'true' : 'false'}
    >
      <span className={styles.controlWrap}>
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="checkbox"
          className={styles.nativeInput}
          checked={isChecked}
          disabled={disabled}
          aria-describedby={description ? descriptionId : undefined}
          onChange={(event) => setIsChecked(event.target.checked)}
        />
        <span className={styles.box} aria-hidden="true">
          {indeterminate ? (
            <span className={styles.indeterminateMark} />
          ) : isChecked ? (
            <CheckGlyph size={size === ControlSize.Sm ? 11 : 13} />
          ) : null}
        </span>
      </span>
      <span className={styles.copy}>
        <span className={styles.label}>{label}</span>
        {description && (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
