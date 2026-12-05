export const waitForFiniteAnimations = (page) => {
  // Why: a card that enters with an animation is measured at a fraction of its final style, so the finite animations end first; the infinite loops of the art never end and are left running.
  return page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect.getComputedTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => {})),
    ),
  );
};
