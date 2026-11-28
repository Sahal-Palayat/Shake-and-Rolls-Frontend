'use client';

import { motion } from 'motion/react';
import { Button } from '../common/Button';
import { Notice } from '../common/Notice';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import { TextField } from '../common/TextField';
import { spring } from '../theme/motion';
import { Blobs } from '../theme/Blobs';
import s from './staff.module.css';

export type LoginFormProps = {
  logo: BrandLogoProps;
  title: string;
  subtitle: string;
  username: string;
  secret: string;
  onUsernameChange: (v: string) => void;
  onSecretChange: (v: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitLabel: string;
  errorMessage?: string;
  onDismissError?: () => void;
};

export function LoginForm(p: LoginFormProps) {
  return (
    <main className={s.loginPage}>
      <Blobs />
      <motion.form
        className={s.loginCard}
        onSubmit={(e) => { e.preventDefault(); p.onSubmit(); }}
        noValidate
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring.bouncy}
      >
        <BrandLogo {...p.logo} className={s.loginLogo} isDecorative isPriority />
        <h1 className={s.loginTitle}>{p.title}</h1>
        <p className={s.loginSub}>{p.subtitle}</p>
        {p.errorMessage ? <Notice kind="error" text={p.errorMessage} onDismiss={p.onDismissError} /> : null}
        <TextField id="username" label="Username" value={p.username} onChange={p.onUsernameChange} autoComplete="username" isRequired />
        <TextField id="secret" label="Password or PIN" type="password" value={p.secret} onChange={p.onSecretChange} autoComplete="current-password" isRequired />
        <Button label={p.submitLabel} type="submit" variant="primary" isLoading={p.isSubmitting} isFullWidth />
      </motion.form>
    </main>
  );
}
