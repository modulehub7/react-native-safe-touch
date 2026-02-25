/**
 * Unit tests for debounce state.
 * Uses jest.resetModules() + fake timers so each test gets predictable behavior.
 */
describe('debounceState', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.resetModules();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('shouldBlockPress', () => {
    it('allows first press (does not block)', () => {
      const { shouldBlockPress, setDebounce } = require('../src/debounceState');
      setDebounce(500);
      jest.setSystemTime(1000);

      expect(shouldBlockPress()).toBe(false);
    });

    it('blocks second press within debounce window', () => {
      const { shouldBlockPress, setDebounce } = require('../src/debounceState');
      setDebounce(500);
      jest.setSystemTime(1000);

      expect(shouldBlockPress()).toBe(false); // first allowed
      expect(shouldBlockPress()).toBe(true);  // second blocked (same time)
      jest.advanceTimersByTime(100);
      expect(shouldBlockPress()).toBe(true);  // still within 500ms
    });

    it('allows press after debounce window has passed', () => {
      const { shouldBlockPress, setDebounce } = require('../src/debounceState');
      setDebounce(500);
      jest.setSystemTime(1000);

      expect(shouldBlockPress()).toBe(false);
      jest.advanceTimersByTime(500);
      expect(shouldBlockPress()).toBe(false); // allowed after 500ms
    });
  });

  describe('setDebounce', () => {
    it('uses default when given NaN', () => {
      const { setDebounce, getDebounce } = require('../src/debounceState');
      setDebounce(NaN);
      expect(getDebounce()).toBe(500);
    });

    it('uses default when given negative number', () => {
      const { setDebounce, getDebounce } = require('../src/debounceState');
      setDebounce(-100);
      expect(getDebounce()).toBe(500);
    });

    it('accepts valid positive debounce', () => {
      const { setDebounce, getDebounce } = require('../src/debounceState');
      setDebounce(600);
      expect(getDebounce()).toBe(600);
    });

    it('caps at 60 seconds', () => {
      const { setDebounce, getDebounce } = require('../src/debounceState');
      setDebounce(100_000);
      expect(getDebounce()).toBe(60_000);
    });
  });
});
