"use client";
import { startTransition, type FormEvent } from "react";

/**
 * React clears a form after its action runs, which would wipe a half-filled
 * call if the server sends back an error. This submits without the reset.
 */
export function keepValuesOnSubmit(action: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
}
