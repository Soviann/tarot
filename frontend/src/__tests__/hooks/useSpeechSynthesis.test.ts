import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSpeechSynthesis } from "../../hooks/useSpeechSynthesis";

interface MockUtterance {
  lang: string;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onstart: (() => void) | null;
  text: string;
  voice: SpeechSynthesisVoice | null;
}

describe("useSpeechSynthesis", () => {
  let utterances: MockUtterance[];
  let cancelMock: ReturnType<typeof vi.fn>;
  let speakMock: ReturnType<typeof vi.fn>;
  let getVoicesMock: ReturnType<typeof vi.fn>;
  let listeners: Record<string, (() => void)[]>;

  beforeEach(() => {
    utterances = [];
    listeners = {};
    cancelMock = vi.fn();
    speakMock = vi.fn();
    getVoicesMock = vi.fn().mockReturnValue([]);

    vi.stubGlobal("SpeechSynthesisUtterance", class {
      lang = "";
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      onstart: (() => void) | null = null;
      text: string;
      voice: SpeechSynthesisVoice | null = null;

      constructor(text: string) {
        this.text = text;
        utterances.push(this);
      }
    });

    vi.stubGlobal("speechSynthesis", {
      addEventListener: vi.fn((event: string, cb: () => void) => {
        listeners[event] ??= [];
        listeners[event].push(cb);
      }),
      cancel: cancelMock,
      getVoices: getVoicesMock,
      removeEventListener: vi.fn(),
      speak: speakMock,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("speaks text in French and resets isSpeaking on end or stop (nominal)", () => {
    const frVoice = { lang: "fr-FR", name: "Thomas" } as SpeechSynthesisVoice;
    getVoicesMock.mockReturnValue([{ lang: "en-US", name: "Alex" } as SpeechSynthesisVoice, frVoice]);

    const { result } = renderHook(() => useSpeechSynthesis());

    expect(result.current.isSupported).toBe(true);
    expect(result.current.isSpeaking).toBe(false);

    act(() => {
      result.current.speak("Alice est en tête.");
    });

    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);
    expect(utterances[0].lang).toBe("fr-FR");
    expect(utterances[0].voice).toBe(frVoice);
    expect(result.current.isSpeaking).toBe(true);

    act(() => {
      utterances[0].onend?.();
    });

    expect(result.current.isSpeaking).toBe(false);

    act(() => {
      result.current.speak("Deuxième lecture");
    });
    expect(result.current.isSpeaking).toBe(true);

    act(() => {
      result.current.stop();
    });
    expect(cancelMock).toHaveBeenCalledTimes(3);
    expect(result.current.isSpeaking).toBe(false);
  });

  it("ignores empty text and updates voice on voiceschanged (boundary)", () => {
    const { result } = renderHook(() => useSpeechSynthesis());

    act(() => {
      result.current.speak("   ");
    });
    expect(speakMock).not.toHaveBeenCalled();

    const frCaVoice = { lang: "fr-CA", name: "Amélie" } as SpeechSynthesisVoice;
    getVoicesMock.mockReturnValue([frCaVoice]);
    act(() => {
      listeners.voiceschanged?.forEach((cb) => cb());
    });

    act(() => {
      result.current.speak("Bonjour");
    });
    expect(utterances[0].voice).toBe(frCaVoice);
  });

  it("handles unsupported browser, speech error, and unmount cleanup (error / boundary)", () => {
    const { result, unmount } = renderHook(() => useSpeechSynthesis());

    act(() => {
      result.current.speak("Test erreur");
    });
    expect(result.current.isSpeaking).toBe(true);

    act(() => {
      utterances[0].onerror?.();
    });
    expect(result.current.isSpeaking).toBe(false);

    // Interruption race: stale onerror/onend from previous utterance must not reset new utterance
    act(() => {
      result.current.speak("Première lecture");
      result.current.speak("Deuxième lecture");
    });
    expect(result.current.isSpeaking).toBe(true);
    act(() => {
      utterances[1].onerror?.();
      utterances[1].onend?.();
    });
    expect(result.current.isSpeaking).toBe(true);

    cancelMock.mockClear();
    unmount();
    expect(cancelMock).toHaveBeenCalledTimes(1);

    // Unsupported browser
    vi.unstubAllGlobals();
    // @ts-expect-error simulating missing speechSynthesis in jsdom
    delete window.speechSynthesis;

    const unsupported = renderHook(() => useSpeechSynthesis());
    expect(unsupported.result.current.isSupported).toBe(false);
    act(() => {
      unsupported.result.current.speak("Rien");
      unsupported.result.current.stop();
    });
    expect(unsupported.result.current.isSpeaking).toBe(false);
  });
});
