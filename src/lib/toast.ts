import { createContext, useContext } from 'react';

export type ToastTone = 'ok' | 'info' | 'error';
export const ToastCtx = createContext<(text: string, tone?: ToastTone) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
