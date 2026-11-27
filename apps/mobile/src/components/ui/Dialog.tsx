import React from 'react';
import { type ModalProps } from 'react-native';
import { CenterDialog, type CenterDialogAction } from './CenterDialog';

export interface DialogProps extends ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  primaryAction?: CenterDialogAction;
  secondaryAction?: {
    label: string;
    onPress: () => void;
  };
}

/**
 * Compatibility facade preserving existing Dialog imports while delegating
 * rendering directly to canonical CenterDialog.
 */
export function Dialog({
  visible,
  onClose,
  title,
  description,
  children,
  primaryAction,
  secondaryAction,
}: DialogProps) {
  return (
    <CenterDialog
      visible={visible}
      onClose={onClose}
      title={title}
      description={description}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
    >
      {children}
    </CenterDialog>
  );
}

export default Dialog;
