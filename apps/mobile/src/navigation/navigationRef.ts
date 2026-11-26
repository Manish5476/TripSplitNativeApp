import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef<any>();

let pendingActions: Array<() => void> = [];

export function flushPendingNavigations() {
  if (!navigationRef.isReady() || pendingActions.length === 0) {
    return;
  }
  const queue = pendingActions;
  pendingActions = [];
  for (const action of queue) {
    action();
  }
}

export function navigate(name: string, params?: any) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
    return;
  }
  pendingActions.push(() => {
    if (navigationRef.isReady()) {
      navigationRef.navigate(name, params);
    }
  });
}

export function reset(
  routes: Array<{ name: string; params?: any }>,
  index = 0,
) {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index,
      routes,
    });
    return;
  }
  pendingActions = [
    () => {
      if (navigationRef.isReady()) {
        navigationRef.reset({
          index,
          routes,
        });
      }
    },
  ];
}

export function goBack() {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.goBack();
  }
}
