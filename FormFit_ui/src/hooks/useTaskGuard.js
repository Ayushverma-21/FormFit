import { useEffect, useRef } from 'react';

// Reject stale asynchronous results after reset, file replacement or unmount.
export default function useTaskGuard() {
  const sequence = useRef(0);
  useEffect(() => () => { sequence.current++; }, []);
  return {
    start: () => ++sequence.current,
    current: token => token === sequence.current,
    cancel: () => { sequence.current++; },
  };
}
