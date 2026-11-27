import React, { useEffect } from 'react';
import { ActionSheet } from './ActionSheet';
import { CenterDialog } from './CenterDialog';
import { useDialogQueue } from '../../utils/dialog';

/**
 * Single root host that renders queued CenterDialog / ActionSheet requests one
 * at a time so concurrent alerts or confirms never stack or freeze on mobile.
 */
export function AppDialogHost() {
  const active = useDialogQueue(s => s.active);
  const dismissActive = useDialogQueue(s => s.dismissActive);
  const setHostMounted = useDialogQueue(s => s.setHostMounted);

  useEffect(() => {
    setHostMounted(true);
    return () => setHostMounted(false);
  }, [setHostMounted]);

  if (!active) return null;

  if (active.kind === 'sheet') {
    return (
      <ActionSheet
        visible
        title={active.title}
        message={active.message}
        cancelLabel={active.cancelLabel}
        onClose={dismissActive}
        options={active.options.map(opt => ({
          label: opt.label,
          icon: opt.icon,
          destructive: opt.variant === 'destructive',
          onPress: () => opt.onPress?.(),
        }))}
      />
    );
  }

  const cancelBtn = active.buttons.find(b => b.variant === 'cancel');
  const primaryBtn =
    active.buttons.find(b => b.variant !== 'cancel') || active.buttons[0];

  return (
    <CenterDialog
      visible
      title={active.title}
      description={active.message}
      tone={active.tone}
      cancelable={active.cancelable}
      onClose={() => {
        cancelBtn?.onPress?.();
        dismissActive();
      }}
      secondaryAction={
        cancelBtn
          ? {
              label: cancelBtn.label,
              onPress: () => {
                dismissActive();
                cancelBtn.onPress?.();
              },
            }
          : undefined
      }
      primaryAction={
        primaryBtn
          ? {
              label: primaryBtn.label,
              variant:
                primaryBtn.variant === 'destructive'
                  ? 'destructive'
                  : 'primary',
              onPress: () => {
                dismissActive();
                primaryBtn.onPress?.();
              },
            }
          : undefined
      }
    />
  );
}

export default AppDialogHost;
