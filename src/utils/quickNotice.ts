/**
 * "Quick" success notices: toasts for routine actions whose result is already visible on screen
 * (tick a task, save a goal, edit a goal or task, change a card's look, create a goal).
 * The user can turn them off in Settings. Errors and important notices (delete, account, login)
 * always show and never go through this check.
 */
const STORAGE_KEY = 'quickNotices';

export const quickNoticesEnabled = () => localStorage.getItem(STORAGE_KEY) !== 'off';

export const setQuickNoticesEnabled = (enabled: boolean) => {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
};
