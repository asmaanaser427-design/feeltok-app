// Tells components whether the phone's "reduce motion" setting is on, so they can skip animations.
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// Returns true when the user has asked for less motion.
export function useReduceMotion() {
  const [isReduceMotionOn, setIsReduceMotionOn] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setIsReduceMotionOn)
      .catch(() => setIsReduceMotionOn(false));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduceMotionOn);
    return () => subscription?.remove?.();
  }, []);

  return isReduceMotionOn;
}
