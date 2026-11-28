'use client';

import { motion } from 'motion/react';
import { Button } from '../common/Button';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import { Blobs } from '../theme/Blobs';
import { spring } from '../theme/motion';
import { TextField, type TextFieldProps } from '../common/TextField';
import s from './rider.module.css';

export type RiderLoginProps = {
  logo: BrandLogoProps;
  title: string;
  description: string;
  usernameField: TextFieldProps;
  secretField: TextFieldProps;
  submitLabel: string;
  isBusy: boolean;
  onSubmit: () => void;
  errorMessage?: string;
};

export function RiderLogin(p: RiderLoginProps) {
  return (
    <div className={s.loginWrap}>
      <Blobs />
      <motion.form
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring.bouncy}
        className={s.loginCard}
        aria-labelledby="rider-login-title"
        onSubmit={(e) => {
          e.preventDefault();
          p.onSubmit();
        }}
      >
        <BrandLogo {...p.logo} className={s.loginLogo} isDecorative isPriority />
        <h1 id="rider-login-title" className={s.loginTitle}>{p.title}</h1>
        <p className={s.muted}>{p.description}</p>
        <TextField {...p.usernameField} />
        <TextField {...p.secretField} />
        {p.errorMessage ? <div className={s.error} role="alert">⚠ {p.errorMessage}</div> : null}
        <Button label={p.submitLabel} type="submit" variant="primary" isLoading={p.isBusy} isFullWidth />
      </motion.form>
    </div>
  );
}
