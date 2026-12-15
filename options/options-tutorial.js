document.addEventListener('DOMContentLoaded', () => {
  showTutorial('settings', [
    {
      icon: '⚙️',
      title: 'your settings darkroom',
      body: 'configure how snaps work — image limits, deep capture, AI summarization, and export behavior. changes save when you hit the button at the bottom.'
    },
    {
      icon: '🔑',
      title: 'all free, no limits',
      body: 'everything\'s unlocked — unlimited snaps, auto-shutter, session burst, AI summaries, full research exports. there\'s a tip jar if you want to chip in, but it\'s totally optional.'
    },
    {
      icon: '💾',
      title: 'your data, your call',
      body: 'everything lives in your browser. export a backup anytime, or wipe the roll clean if you want a fresh start. we don\'t touch your data.'
    }
  ]);
});
