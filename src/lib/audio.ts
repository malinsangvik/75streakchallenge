
"use client";

/**
 * Enkel lyd-verktøy for å spille av en søt "pop"-lyd ved klikk.
 * Bruker AudioContext for å generere lyd uten eksterne filer.
 */
export const playCuteClick = () => {
  if (typeof window === "undefined") return;
  
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const context = new AudioContextClass();
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = "sine";
    // En kort, stigende frekvens for en "søt" lyd
    osc.frequency.setValueAtTime(600, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, context.currentTime + 0.1);

    gain.gain.setValueAtTime(0.1, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(context.destination);

    osc.start();
    osc.stop(context.currentTime + 0.1);
  } catch (e) {
    console.warn("Kunne ikke spille av lyd", e);
  }
};
